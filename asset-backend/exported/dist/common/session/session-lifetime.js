"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.REFRESH_GRACE_MS = exports.DEFAULT_SESSION_ABSOLUTE_MAX_REMEMBER = exports.DEFAULT_SESSION_ABSOLUTE_MAX = void 0;
exports.parseDurationMs = parseDurationMs;
exports.sessionMaxAgeMs = sessionMaxAgeMs;
exports.isSessionPastAbsoluteMax = isSessionPastAbsoluteMax;
exports.classifyRefresh = classifyRefresh;
exports.DEFAULT_SESSION_ABSOLUTE_MAX = '12h';
exports.DEFAULT_SESSION_ABSOLUTE_MAX_REMEMBER = '7d';
exports.REFRESH_GRACE_MS = 60_000;
const UNIT_MS = {
    s: 1_000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
};
function parseDurationMs(value) {
    if (typeof value !== 'string')
        return null;
    const match = /^(\d+)\s*([smhd])$/i.exec(value.trim());
    if (!match)
        return null;
    const ms = Number(match[1]) * UNIT_MS[match[2].toLowerCase()];
    return Number.isFinite(ms) && ms > 0 ? ms : null;
}
function sessionMaxAgeMs(rememberMe) {
    const raw = rememberMe
        ? process.env.SESSION_ABSOLUTE_MAX_REMEMBER
        : process.env.SESSION_ABSOLUTE_MAX;
    const fallback = rememberMe
        ? exports.DEFAULT_SESSION_ABSOLUTE_MAX_REMEMBER
        : exports.DEFAULT_SESSION_ABSOLUTE_MAX;
    return parseDurationMs(raw) ?? parseDurationMs(fallback);
}
function isSessionPastAbsoluteMax(loginAt, rememberMe, now = Date.now()) {
    if (loginAt === null || loginAt === undefined || loginAt === '')
        return true;
    const loginMs = loginAt instanceof Date ? loginAt.getTime() : new Date(loginAt).getTime();
    if (!Number.isFinite(loginMs))
        return true;
    return now - loginMs > sessionMaxAgeMs(!!rememberMe);
}
function classifyRefresh(stored, presentedHash, now = Date.now(), graceMs = exports.REFRESH_GRACE_MS) {
    if (!stored || !stored.current)
        return 'legacy';
    if (stored.current === presentedHash)
        return 'current';
    if (!!stored.previous &&
        stored.previous === presentedHash &&
        typeof stored.rotatedAt === 'number' &&
        Number.isFinite(stored.rotatedAt) &&
        now - stored.rotatedAt < graceMs) {
        return 'grace';
    }
    return 'reuse';
}
