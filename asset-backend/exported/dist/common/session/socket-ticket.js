"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SOCKET_TICKET_TTL_SEC = exports.SOCKET_TICKET_AUDIENCE = exports.SOCKET_TICKET_ISSUER = void 0;
exports.signSocketTicket = signSocketTicket;
const jose_1 = require("jose");
exports.SOCKET_TICKET_ISSUER = 'asset';
exports.SOCKET_TICKET_AUDIENCE = 'bell-socket';
exports.SOCKET_TICKET_TTL_SEC = 60;
async function signSocketTicket(identity) {
    const secret = (process.env.SOCKET_TICKET_SECRET ?? '').trim();
    if (secret.length < 32)
        return null;
    return new jose_1.SignJWT({
        uid: identity.systemUserId,
        tid: identity.tenantUserId,
        oid: identity.organizationId,
        sid: identity.sessionId,
    })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuer(exports.SOCKET_TICKET_ISSUER)
        .setAudience(exports.SOCKET_TICKET_AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(`${exports.SOCKET_TICKET_TTL_SEC}s`)
        .sign(new TextEncoder().encode(secret));
}
