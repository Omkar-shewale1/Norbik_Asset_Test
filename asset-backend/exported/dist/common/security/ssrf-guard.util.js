"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertSafeOutboundTarget = assertSafeOutboundTarget;
const common_1 = require("@nestjs/common");
const BLOCKED_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '0.0.0.0']);
function isBlockedIpOrHost(host) {
    const h = host.trim().toLowerCase().replace(/^\[|\]$/g, '');
    if (!h)
        return true;
    if (BLOCKED_HOSTS.has(h) || h.endsWith('.localhost'))
        return true;
    if (/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h))
        return true;
    if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(h))
        return true;
    if (h.startsWith('fe80:'))
        return true;
    return false;
}
function assertSafeOutboundTarget(target) {
    const raw = (target ?? '').trim();
    if (!raw) {
        throw new common_1.BadRequestException('Target host or URL is required');
    }
    let host = raw;
    if (/^https?:\/\//i.test(raw)) {
        try {
            host = new URL(raw).hostname;
        }
        catch {
            throw new common_1.BadRequestException('Invalid target URL');
        }
    }
    else if (raw.includes(':') && !raw.includes('::')) {
        host = raw.split(':')[0];
    }
    if (isBlockedIpOrHost(host)) {
        throw new common_1.BadRequestException('Target host is not allowed (loopback and metadata addresses are blocked)');
    }
}
