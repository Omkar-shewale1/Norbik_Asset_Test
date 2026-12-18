"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.issueTokens = issueTokens;
const jose_1 = require("jose");
const session_binding_1 = require("./session-binding");
async function issueTokens(user, ctx = {}) {
    const JWT_ACCESS_EXPIRATION = process.env.JWT_ACCESS_EXPIRATION;
    const JWT_REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION;
    const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET_KEY;
    const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET_KEY;
    const accessSecret = new TextEncoder().encode(ACCESS_SECRET.padEnd(32, '0'));
    const refreshSecret = new TextEncoder().encode(REFRESH_SECRET.padEnd(32, '0'));
    const payload = {
        userId: user.user_id,
        organizationSchema: user.organization.organization_schema_name,
        app: session_binding_1.APP_ID,
    };
    const organizationId = user?.organization?.organization_id;
    if (organizationId !== undefined && organizationId !== null) {
        payload.orgId = Number(organizationId);
    }
    if (ctx.sessionId)
        payload.sid = ctx.sessionId;
    const encodedPayload = new TextEncoder().encode(JSON.stringify(payload));
    const encryptedPayload = await new jose_1.CompactEncrypt(encodedPayload)
        .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
        .encrypt(accessSecret);
    const accessToken = await new jose_1.SignJWT({ data: encryptedPayload })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(JWT_ACCESS_EXPIRATION)
        .sign(accessSecret);
    const refreshToken = await new jose_1.SignJWT({ data: encryptedPayload })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(JWT_REFRESH_EXPIRATION)
        .sign(refreshSecret);
    return { accessToken, refreshToken };
}
