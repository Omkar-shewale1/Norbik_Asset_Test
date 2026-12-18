"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashRefreshToken = hashRefreshToken;
exports.parseRefreshHashes = parseRefreshHashes;
exports.serialiseRefreshHashes = serialiseRefreshHashes;
const crypto_1 = require("crypto");
function hashRefreshToken(token) {
    return 'sha256:' + (0, crypto_1.createHash)('sha256').update(token).digest('hex');
}
function parseRefreshHashes(value) {
    if (!value || !value.startsWith('sha256:'))
        return {};
    const [current, previous, rotatedAt] = value.split('|');
    return {
        current,
        previous: previous && previous.startsWith('sha256:') ? previous : undefined,
        rotatedAt: rotatedAt ? Number(rotatedAt) : undefined,
    };
}
function serialiseRefreshHashes(h) {
    if (!h.current)
        return null;
    return [h.current, h.previous ?? '', h.rotatedAt ?? ''].join('|').replace(/\|+$/, '');
}
