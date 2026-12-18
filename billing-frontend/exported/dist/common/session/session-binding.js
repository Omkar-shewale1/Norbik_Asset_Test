"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBindingEnforced = exports.APP_ID = void 0;
exports.readAccessClaims = readAccessClaims;
exports.readRefreshClaims = readRefreshClaims;
exports.checkCookieBinding = checkCookieBinding;
const jose_1 = require("jose");
const crypto_utils_1 = require("../encryption_decryption/crypto-utils");
exports.APP_ID = 'billing';
const secretBytes = (envName) => new TextEncoder().encode((process.env[envName] || '').padEnd(32, '0'));
async function decryptPayload(data, secret) {
    const { plaintext } = await (0, jose_1.compactDecrypt)(data, secret);
    return JSON.parse(new TextDecoder().decode(plaintext));
}
function toClaims(inner, payload, expired) {
    const userId = Number(inner?.userId);
    if (!Number.isFinite(userId) || !inner?.organizationSchema)
        return null;
    return {
        userId,
        organizationSchema: String(inner.organizationSchema),
        orgId: inner.orgId !== undefined && inner.orgId !== null ? Number(inner.orgId) : undefined,
        sid: inner.sid ? String(inner.sid) : undefined,
        app: inner.app ? String(inner.app) : undefined,
        iat: payload.iat,
        exp: payload.exp,
        expired,
    };
}
async function readAccessClaims(token, opts = {}) {
    if (!token)
        return null;
    const secret = secretBytes('JWT_ACCESS_SECRET_KEY');
    let payload;
    let expired = false;
    try {
        ({ payload } = await (0, jose_1.jwtVerify)(token, secret, { algorithms: ['HS256'] }));
    }
    catch (err) {
        if (opts.allowExpired && err?.code === 'ERR_JWT_EXPIRED' && err?.payload) {
            payload = err.payload;
            expired = true;
        }
        else {
            return null;
        }
    }
    if (!payload?.data || typeof payload.data !== 'string')
        return null;
    try {
        const inner = await decryptPayload(payload.data, secret);
        return toClaims(inner, payload, expired);
    }
    catch {
        return null;
    }
}
async function readRefreshClaims(token) {
    if (!token)
        return { status: 'invalid' };
    let payload;
    try {
        ({ payload } = await (0, jose_1.jwtVerify)(token, secretBytes('JWT_REFRESH_SECRET_KEY'), {
            algorithms: ['HS256'],
        }));
    }
    catch (err) {
        return { status: err?.code === 'ERR_JWT_EXPIRED' ? 'expired' : 'invalid' };
    }
    if (!payload?.data || typeof payload.data !== 'string')
        return { status: 'invalid' };
    try {
        const inner = await decryptPayload(payload.data, secretBytes('JWT_ACCESS_SECRET_KEY'));
        const claims = toClaims(inner, payload, false);
        return claims ? { status: 'ok', claims } : { status: 'invalid' };
    }
    catch {
        return { status: 'invalid' };
    }
}
const safeDecrypt = (value) => {
    if (!value)
        return null;
    try {
        return (0, crypto_utils_1.decrypt)(String(value));
    }
    catch {
        return null;
    }
};
function checkCookieBinding(cookies, claims, expectedApp = exports.APP_ID) {
    if (!claims)
        return { ok: false, reason: 'Invalid access token' };
    if (claims.app && claims.app !== expectedApp) {
        return { ok: false, reason: 'Token was issued for another application' };
    }
    const userId = safeDecrypt(cookies.system_user_id);
    if (userId === null || Number(userId) !== claims.userId) {
        return { ok: false, reason: 'User cookie does not match the session' };
    }
    const schema = safeDecrypt(cookies['x-organization-schema']);
    if (schema === null || schema !== claims.organizationSchema) {
        return { ok: false, reason: 'Organization cookie does not match the session' };
    }
    if (claims.orgId !== undefined) {
        const orgId = safeDecrypt(cookies.organization_id);
        if (orgId === null || Number(orgId) !== claims.orgId) {
            return { ok: false, reason: 'Organization id cookie does not match the session' };
        }
    }
    if (claims.sid !== undefined && cookies.session_id !== claims.sid) {
        return { ok: false, reason: 'Session cookie does not match the token' };
    }
    return { ok: true, claims };
}
const isBindingEnforced = () => (process.env.SESSION_BINDING_MODE || 'log').trim().toLowerCase() === 'enforce';
exports.isBindingEnforced = isBindingEnforced;
