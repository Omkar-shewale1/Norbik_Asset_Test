"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorResponseGuardMiddleware = errorResponseGuardMiddleware;
const common_1 = require("@nestjs/common");
const safe_error_1 = require("../errors/safe-error");
const logger = new common_1.Logger('ErrorResponseGuard');
const ERROR_TEXT_FIELDS = ['message', 'error', 'detail', 'errors'];
const INTERNAL_FIELDS_5XX = ['stack', 'sql', 'query', 'parameters', 'driverError'];
const INTERNAL_FIELDS = ['stack', 'sql', 'driverError'];
function preview(v) {
    try {
        const s = typeof v === 'string' ? v : JSON.stringify(v);
        return (s ?? '').slice(0, 1000);
    }
    catch {
        return '[unserialisable]';
    }
}
function errorResponseGuardMiddleware() {
    return (req, res, next) => {
        if (process.env.ERROR_RESPONSE_GUARD === 'false') {
            return next();
        }
        const originalJson = res.json.bind(res);
        res.json = ((body) => {
            if (!body || typeof body !== 'object' || Array.isArray(body)) {
                return originalJson(body);
            }
            const status = res.statusCode;
            const orig = body;
            const handledByFilter = res.locals?.errorHandledByFilter === true;
            const correlationId = req.correlationId;
            const where = `${req.method} ${req.originalUrl}`;
            if (status >= 500) {
                if (!handledByFilter) {
                    logger.error(`[${correlationId ?? 'no-id'}] Sanitized ${status} response on ${where}: ${preview(orig.message ?? orig.error ?? '')}`);
                }
                const sanitized = { ...orig };
                for (const k of INTERNAL_FIELDS_5XX)
                    delete sanitized[k];
                delete sanitized.detail;
                sanitized.message = safe_error_1.GENERIC_500;
                if ('error' in sanitized && sanitized.error !== null && sanitized.error !== undefined) {
                    sanitized.error = safe_error_1.GENERIC_500;
                }
                if (correlationId)
                    sanitized.correlationId = correlationId;
                return originalJson(sanitized);
            }
            const isErrorBody = status >= 400 || orig.status === false || orig.success === false;
            if (isErrorBody && !handledByFilter) {
                const out = { ...orig };
                let changed = false;
                for (const k of INTERNAL_FIELDS) {
                    if (k in out) {
                        delete out[k];
                        changed = true;
                    }
                }
                for (const k of ERROR_TEXT_FIELDS) {
                    if (k in out && (0, safe_error_1.looksLeaky)(out[k])) {
                        out[k] = Array.isArray(out[k]) ? [safe_error_1.GENERIC_4XX] : safe_error_1.GENERIC_4XX;
                        changed = true;
                    }
                }
                if (changed) {
                    logger.warn(`[${correlationId ?? 'no-id'}] Scrubbed leaked error detail (${status}) on ${where}: ${preview(orig)}`);
                    if (correlationId)
                        out.correlationId = correlationId;
                    return originalJson(out);
                }
            }
            return originalJson(body);
        });
        next();
    };
}
