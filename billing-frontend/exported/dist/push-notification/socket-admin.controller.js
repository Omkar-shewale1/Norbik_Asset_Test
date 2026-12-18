"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocketAdminController = void 0;
const common_1 = require("@nestjs/common");
const internal_api_key_guard_1 = require("../auth/internal-api-key.guard");
const push_notification_gateway_1 = require("./push-notification.gateway");
const SESSION_ID_RE = /^[0-9a-f-]{36}$/i;
let SocketAdminController = class SocketAdminController {
    constructor(gateway) {
        this.gateway = gateway;
    }
    async disconnect(body) {
        const sessionId = typeof body?.sessionId === 'string' && SESSION_ID_RE.test(body.sessionId)
            ? body.sessionId
            : undefined;
        const uid = Number(body?.systemUserId);
        const systemUserId = Number.isInteger(uid) && uid > 0 ? uid : undefined;
        const exceptSessionId = typeof body?.exceptSessionId === 'string' &&
            SESSION_ID_RE.test(body.exceptSessionId)
            ? body.exceptSessionId
            : undefined;
        if (!sessionId && !systemUserId) {
            throw new common_1.BadRequestException('sessionId or systemUserId is required');
        }
        let disconnected = 0;
        if (sessionId)
            disconnected += await this.gateway.disconnectSession(sessionId);
        if (systemUserId) {
            disconnected += await this.gateway.disconnectAccount(systemUserId, exceptSessionId);
        }
        return { disconnected };
    }
};
exports.SocketAdminController = SocketAdminController;
__decorate([
    (0, common_1.Post)('disconnect'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SocketAdminController.prototype, "disconnect", null);
exports.SocketAdminController = SocketAdminController = __decorate([
    (0, common_1.Controller)('internal/socket'),
    (0, common_1.UseGuards)(internal_api_key_guard_1.InternalApiKeyGuard),
    __metadata("design:paramtypes", [push_notification_gateway_1.PushNotificationGateway])
], SocketAdminController);
