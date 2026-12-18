"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.revokeSockets = revokeSockets;
const axios_1 = __importDefault(require("axios"));
let warnedNotConfigured = false;
function revokeSockets(target) {
    try {
        const base = (process.env.BILLING_API_URL ?? '').trim().replace(/\/+$/, '');
        const key = (process.env.BILLING_INTERNAL_API_KEY ?? '').trim();
        if (!base || !key) {
            if (!warnedNotConfigured) {
                warnedNotConfigured = true;
                console.warn('[socket-revoke] BILLING_API_URL / BILLING_INTERNAL_API_KEY not set; sockets end at their time limit only.');
            }
            return;
        }
        const sessionId = target.sessionId ? String(target.sessionId) : undefined;
        const uid = Number(target.systemUserId);
        const systemUserId = Number.isInteger(uid) && uid > 0 ? uid : undefined;
        if (!sessionId && !systemUserId)
            return;
        const body = {};
        if (sessionId)
            body.sessionId = sessionId;
        if (systemUserId)
            body.systemUserId = systemUserId;
        if (systemUserId && target.exceptSessionId) {
            body.exceptSessionId = String(target.exceptSessionId);
        }
        void axios_1.default
            .post(`${base}/internal/socket/disconnect`, body, {
            headers: { 'X-API-KEY': key },
            timeout: 3000,
        })
            .catch((err) => {
            console.warn('[socket-revoke] request failed:', err?.message ?? err);
        });
    }
    catch (err) {
        console.warn('[socket-revoke] skipped:', err?.message ?? err);
    }
}
