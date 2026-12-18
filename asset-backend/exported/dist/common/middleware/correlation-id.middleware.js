"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.correlationIdMiddleware = correlationIdMiddleware;
const crypto_1 = require("crypto");
const request_context_service_1 = require("../context/request-context.service");
const SAFE_CORRELATION_ID_RE = /^[A-Za-z0-9._-]{1,64}$/;
function correlationIdMiddleware() {
    return (req, res, next) => {
        const incoming = req.headers['x-request-id'] || req.headers['x-correlation-id'];
        const raw = (Array.isArray(incoming) ? incoming[0] : incoming)?.trim() ?? '';
        const id = SAFE_CORRELATION_ID_RE.test(raw) ? raw : (0, crypto_1.randomUUID)();
        req.correlationId = id;
        res.setHeader('X-Correlation-Id', id);
        if ((0, request_context_service_1.hasRequestContext)()) {
            (0, request_context_service_1.setRequestContextValue)('correlationId', id);
            return next();
        }
        return (0, request_context_service_1.runWithRequestContext)(() => {
            (0, request_context_service_1.setRequestContextValue)('correlationId', id);
            next();
        });
    };
}
