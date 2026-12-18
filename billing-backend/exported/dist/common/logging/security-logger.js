"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityLogger = void 0;
exports.resetWebhookCooldownsForTest = resetWebhookCooldownsForTest;
exports.redactEmail = redactEmail;
exports.sanitizeLogDetails = sanitizeLogDetails;
const SENSITIVE_KEY_RE = /(password|otp|token|secret|cookie|authorization|jwt|session_?id)/i;
const IMMEDIATE_ALERT_EVENTS = new Set([
    'AUTH_REFRESH_REUSE',
    'INVALID_INTERNAL_API_KEY',
]);
const WEBHOOK_COOLDOWN_MS = 60_000;
const MAX_COOLDOWN_ENTRIES = 1000;
const webhookCooldowns = new Map();
function resetWebhookCooldownsForTest() {
    webhookCooldowns.clear();
}
function redactEmail(email) {
    const trimmed = (email ?? '').trim();
    const at = trimmed.indexOf('@');
    if (at <= 0)
        return '***';
    return `${trimmed[0]}***${trimmed.slice(at)}`;
}
function sanitizeLogDetails(details = {}) {
    const out = {};
    for (const [k, v] of Object.entries(details)) {
        if (v === undefined)
            continue;
        if (SENSITIVE_KEY_RE.test(k)) {
            out[k] = '[REDACTED]';
        }
        else if (k === 'route' && typeof v === 'string') {
            out[k] = v.split('?')[0];
        }
        else {
            out[k] = v;
        }
    }
    return out;
}
function shouldSendWebhook(event, ip) {
    const now = Date.now();
    const key = `${event}:${typeof ip === 'string' && ip ? ip : 'unknown'}`;
    const last = webhookCooldowns.get(key) ?? 0;
    if (now - last < WEBHOOK_COOLDOWN_MS) {
        return false;
    }
    if (webhookCooldowns.size >= MAX_COOLDOWN_ENTRIES) {
        webhookCooldowns.clear();
    }
    webhookCooldowns.set(key, now);
    return true;
}
function dispatchWebhookAlert(event, payload) {
    const url = (process.env.SECURITY_ALERT_WEBHOOK_URL ?? '').trim();
    if (!url || (!url.startsWith('https://') && !url.startsWith('http://')))
        return;
    if (typeof fetch !== 'function')
        return;
    if (!shouldSendWebhook(event, payload.ip))
        return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    void fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
    })
        .catch(() => undefined)
        .finally(() => clearTimeout(timer));
}
class SecurityLogger {
    static log(service, event, severity, details = {}) {
        const entry = {
            ts: new Date().toISOString(),
            level: severity,
            service,
            event,
            ...sanitizeLogDetails(details),
        };
        const line = JSON.stringify(entry);
        if (severity === 'info') {
            console.log(line);
        }
        else {
            console.warn(line);
        }
        if (IMMEDIATE_ALERT_EVENTS.has(event)) {
            dispatchWebhookAlert(event, entry);
        }
        return entry;
    }
}
exports.SecurityLogger = SecurityLogger;
