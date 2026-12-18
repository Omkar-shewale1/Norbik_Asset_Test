"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var NotificationGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationGateway = void 0;
const common_1 = require("@nestjs/common");
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const jwt = __importStar(require("jsonwebtoken"));
const jose_1 = require("jose");
function parseCookieHeader(cookieHeader) {
    const cookies = {};
    if (!cookieHeader)
        return cookies;
    for (const part of cookieHeader.split(';')) {
        const idx = part.indexOf('=');
        if (idx <= 0)
            continue;
        const key = part.slice(0, idx).trim();
        const val = part.slice(idx + 1).trim();
        try {
            cookies[key] = decodeURIComponent(val);
        }
        catch {
            cookies[key] = val;
        }
    }
    return cookies;
}
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
let NotificationGateway = NotificationGateway_1 = class NotificationGateway {
    constructor() {
        this.logger = new common_1.Logger(NotificationGateway_1.name);
        this.userSocketMap = new Map();
    }
    async handleConnection(client) {
        try {
            const cookies = parseCookieHeader(client.handshake?.headers?.cookie);
            const token = cookies['asset_access_token'] ||
                cookies['access_token'] ||
                cookies['accessToken'];
            const accessSecret = process.env.JWT_ACCESS_SECRET_KEY;
            if (!token || !accessSecret) {
                this.logger.warn(`Rejected unauthenticated socket ${client.id}`);
                client.disconnect(true);
                return;
            }
            const decoded = jwt.verify(token, accessSecret);
            if (!decoded?.data) {
                this.logger.warn(`Rejected socket ${client.id}: missing payload`);
                client.disconnect(true);
                return;
            }
            const keyBytes = Buffer.from(accessSecret, 'utf8').subarray(0, 32);
            const { plaintext } = await (0, jose_1.compactDecrypt)(decoded.data, keyBytes);
            const payload = JSON.parse(Buffer.from(plaintext).toString('utf8'));
            const userId = Number(payload?.user_id ?? payload?.sub ?? payload?.id);
            const orgId = Number(payload?.organization_id ?? payload?.org_id ?? payload?.orgId ?? 0);
            if (!userId || !orgId) {
                this.logger.warn(`Rejected socket ${client.id}: missing user/org claims`);
                client.disconnect(true);
                return;
            }
            client.data.user = { userId, orgId };
            this.userSocketMap.set(`${orgId}:${userId}`, client.id);
        }
        catch (err) {
            this.logger.warn(`Rejected socket ${client.id}: invalid token`);
            client.disconnect(true);
        }
    }
    handleDisconnect(client) {
        for (const [key, socketId] of this.userSocketMap.entries()) {
            if (socketId === client.id) {
                this.userSocketMap.delete(key);
            }
        }
    }
    registerUser(client) {
        const user = client.data?.user;
        if (!user?.userId || !user?.orgId) {
            client.disconnect(true);
            return;
        }
        this.userSocketMap.set(`${user.orgId}:${user.userId}`, client.id);
    }
    emitToUser(userId, payload, orgId) {
        if (orgId === undefined) {
            this.logger.warn(`emitToUser(${userId}) ignored: no organisation given`);
            return;
        }
        const socketId = this.userSocketMap.get(`${orgId}:${userId}`);
        if (socketId) {
            this.server.to(socketId).emit('bell-notification', payload);
        }
    }
};
exports.NotificationGateway = NotificationGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], NotificationGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('register'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], NotificationGateway.prototype, "registerUser", null);
exports.NotificationGateway = NotificationGateway = NotificationGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: allowedOrigins,
            credentials: true,
        },
    })
], NotificationGateway);
