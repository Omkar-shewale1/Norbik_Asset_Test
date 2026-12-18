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
var PushNotificationGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushNotificationGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const socket_ticket_1 = require("./socket-ticket");
const userRoom = (organizationId, userId) => `org:${organizationId}:user:${userId}`;
const legacyRoom = (userId) => `user:${userId}`;
const sessionRoom = (sessionId) => `sid:${sessionId}`;
const accountRoom = (systemUserId) => `uid:${systemUserId}`;
const authMode = () => {
    const v = (process.env.SOCKET_AUTH_MODE ?? 'off').trim().toLowerCase();
    return v === 'log' || v === 'enforce' ? v : 'off';
};
const maxLifetimeMs = () => {
    const n = Number(process.env.SOCKET_MAX_LIFETIME_SEC);
    return (Number.isFinite(n) && n > 0 ? n : 900) * 1000;
};
const corsOrigin = (origin, cb) => {
    const allowed = (process.env.SOCKET_CORS_ORIGINS ?? '')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
    if (!allowed.length)
        return cb(null, true);
    return cb(null, !origin || allowed.includes(origin));
};
const queryValue = (v) => {
    const s = Array.isArray(v) ? v[0] : v;
    if (s === undefined || s === null)
        return null;
    const t = String(s).trim();
    return t && t !== 'undefined' && t !== 'null' ? t : null;
};
let PushNotificationGateway = PushNotificationGateway_1 = class PushNotificationGateway {
    static roomFor(userId, organizationId) {
        const org = organizationId !== undefined && organizationId !== null && `${organizationId}` !== ''
            ? String(organizationId)
            : null;
        return org ? `org:${org}:user:${userId}` : `user:${userId}`;
    }
    async handleConnection(client) {
        const mode = authMode();
        const ticket = await (0, socket_ticket_1.verifySocketTicket)(client.handshake.auth?.ticket);
        if (ticket) {
            client.data.ticket = ticket;
            client.join(userRoom(ticket.organizationId, ticket.tenantUserId));
            client.join(sessionRoom(ticket.sessionId));
            client.join(accountRoom(ticket.systemUserId));
            const timer = setTimeout(() => client.disconnect(true), maxLifetimeMs());
            timer.unref?.();
            client.data.lifeTimer = timer;
            console.log('🔌 Socket', client.id, 'joined', userRoom(ticket.organizationId, ticket.tenantUserId), '(ticket)');
            return;
        }
        if (mode === 'enforce') {
            console.warn('🚫 Socket rejected (no valid ticket):', client.id);
            client.disconnect(true);
            return;
        }
        if (mode === 'log') {
            console.warn('⚠️ Socket without valid ticket (would be rejected):', client.id);
        }
        const userId = queryValue(client.handshake.query.userId);
        const organizationId = queryValue(client.handshake.query.organizationId);
        if (!userId) {
            console.warn('🔌 Socket without userId — not subscribed:', client.id);
            return;
        }
        const room = PushNotificationGateway_1.roomFor(userId, organizationId);
        client.join(room);
        console.log('🔌 Socket', client.id, 'joined', room);
    }
    handleDisconnect(client) {
        const timer = client.data?.lifeTimer;
        if (timer)
            clearTimeout(timer);
        console.log('❌ WebSocket Disconnected:', client.id);
    }
    async disconnectSession(sessionId) {
        if (!this.server)
            return 0;
        const sockets = await this.server.in(sessionRoom(sessionId)).fetchSockets();
        for (const s of sockets)
            s.disconnect(true);
        return sockets.length;
    }
    async disconnectAccount(systemUserId, exceptSessionId) {
        if (!this.server)
            return 0;
        const sockets = await this.server.in(accountRoom(systemUserId)).fetchSockets();
        let closed = 0;
        for (const s of sockets) {
            if (exceptSessionId && s.data?.ticket?.sessionId === exceptSessionId)
                continue;
            s.disconnect(true);
            closed += 1;
        }
        return closed;
    }
    emitToUser(userId, payload, organizationId) {
        const org = queryValue(organizationId);
        if (!org && authMode() === 'enforce') {
            console.warn(`🚫 bell-notification for user ${userId} dropped: no organisation given`);
            return;
        }
        const room = PushNotificationGateway_1.roomFor(userId, org);
        const listeners = this.server?.sockets?.adapter?.rooms?.get(room)?.size ?? 0;
        console.log(`🎯 Emitting bell-notification to ${room} (${listeners} socket(s))`);
        this.server.to(room).emit('bell-notification', {
            ...payload,
            organization_id: org ?? null,
        });
    }
};
exports.PushNotificationGateway = PushNotificationGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], PushNotificationGateway.prototype, "server", void 0);
exports.PushNotificationGateway = PushNotificationGateway = PushNotificationGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: corsOrigin,
            credentials: true,
        },
        path: '/socket.io',
        transports: ['polling', 'websocket'],
    })
], PushNotificationGateway);
