"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SOCKET_TICKET_AUDIENCE = exports.SOCKET_TICKET_ISSUER = void 0;
exports.verifySocketTicket = verifySocketTicket;
const jose_1 = require("jose");
exports.SOCKET_TICKET_ISSUER = 'asset';
exports.SOCKET_TICKET_AUDIENCE = 'bell-socket';
const positiveInt = (v) => {
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? n : null;
};
async function verifySocketTicket(token) {
    const secret = (process.env.SOCKET_TICKET_SECRET ?? '').trim();
    if (secret.length < 32 || typeof token !== 'string' || !token)
        return null;
    try {
        const { payload } = await (0, jose_1.jwtVerify)(token, new TextEncoder().encode(secret), {
            algorithms: ['HS256'],
            issuer: exports.SOCKET_TICKET_ISSUER,
            audience: exports.SOCKET_TICKET_AUDIENCE,
            clockTolerance: 5,
        });
        const systemUserId = positiveInt(payload.uid);
        const tenantUserId = positiveInt(payload.tid);
        const organizationId = positiveInt(payload.oid);
        const sessionId = typeof payload.sid === 'string' ? payload.sid : '';
        if (!systemUserId ||
            !tenantUserId ||
            !organizationId ||
            !/^[0-9a-f-]{36}$/i.test(sessionId)) {
            return null;
        }
        return { systemUserId, tenantUserId, organizationId, sessionId };
    }
    catch {
        return null;
    }
}
