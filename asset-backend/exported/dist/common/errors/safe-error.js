"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEAK_SIGNS = exports.GENERIC_4XX = exports.GENERIC_500 = void 0;
exports.scrubMessage = scrubMessage;
exports.looksLeaky = looksLeaky;
exports.clientMessage = clientMessage;
exports.clientStatus = clientStatus;
exports.logError = logError;
exports.safeErrorMessage = safeErrorMessage;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const request_context_service_1 = require("../context/request-context.service");
exports.GENERIC_500 = 'Internal server error';
exports.GENERIC_4XX = 'Request could not be processed';
exports.LEAK_SIGNS = new RegExp([
    'QueryFailedError',
    'EntityNotFound(Error)?',
    'relation ".+" does not exist',
    'column ".+" (of relation|does not exist)',
    'syntax error at or near',
    'duplicate key value',
    'violates (foreign key|unique|not-null|check|exclusion) constraint',
    'invalid input syntax for',
    'out of range for type',
    'value too long for type',
    'permission denied for',
    'deadlock detected',
    'current transaction is aborted',
    'Connection terminated',
    'timeout exceeded when trying to connect',
    'ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EHOSTUNREACH',
    '\\bSELECT\\b[\\s\\S]+\\bFROM\\b',
    '\\bINSERT INTO\\b',
    '\\bUPDATE\\b\\s+"?[\\w.]+"?\\s+SET\\b',
    '\\bDELETE FROM\\b',
    '\\borg_[a-z0-9_]+\\.',
    '\\bat .+\\.(ts|js):\\d+',
    '\\/src\\/|\\\\src\\\\|node_modules',
    'Cannot read propert(y|ies) of (undefined|null)',
    'is not a function',
    'is not defined',
].join('|'));
function scrubMessage(text, fallback = exports.GENERIC_500) {
    const s = Array.isArray(text) ? text.join(', ') : String(text ?? '');
    return s && !exports.LEAK_SIGNS.test(s) ? s : fallback;
}
function looksLeaky(value) {
    if (value === null || value === undefined)
        return false;
    if (typeof value === 'string')
        return exports.LEAK_SIGNS.test(value);
    if (Array.isArray(value))
        return value.some((v) => looksLeaky(v));
    if (typeof value === 'object') {
        const o = value;
        if ('driverError' in o || 'query' in o || 'parameters' in o || 'stack' in o || 'sql' in o) {
            return true;
        }
        try {
            return exports.LEAK_SIGNS.test(JSON.stringify(o));
        }
        catch {
            return true;
        }
    }
    return false;
}
function isInfrastructureError(error) {
    if (error instanceof typeorm_1.TypeORMError)
        return true;
    if (typeof error !== 'object' || error === null)
        return false;
    const o = error;
    if ('driverError' in o || ('query' in o && 'parameters' in o))
        return true;
    if ('syscall' in o || 'errno' in o || o.isAxiosError === true)
        return true;
    return typeof o.code === 'string' && /^E[A-Z0-9_]+$/.test(o.code);
}
function readableMessage(error, fallback) {
    if (error instanceof common_1.HttpException) {
        if (error.getStatus() >= 500)
            return fallback;
        const r = error.getResponse();
        const msg = typeof r === 'string' ? r : r?.message;
        return scrubMessage(msg, fallback);
    }
    if (isInfrastructureError(error))
        return fallback;
    if (error instanceof Error)
        return scrubMessage(error.message, fallback);
    return fallback;
}
function clientMessage(error, fallback = exports.GENERIC_500) {
    return readableMessage(error, fallback);
}
function clientStatus(error) {
    if (error instanceof common_1.HttpException)
        return error.getStatus();
    const status = Number(error?.status);
    return Number.isInteger(status) && status >= 100 && status <= 599 ? status : 500;
}
function logError(logger, error, correlationId, where) {
    const prefix = correlationId ? `[${correlationId}] ` : '';
    const loc = where ? `${where}: ` : '';
    const msg = error?.message ?? String(error);
    logger.error(`${prefix}${loc}${msg}`, error?.stack);
}
const loggedErrors = new WeakSet();
function safeErrorMessage(error, where = 'Controller') {
    const isObj = typeof error === 'object' && error !== null;
    if (!isObj || !loggedErrors.has(error)) {
        if (isObj)
            loggedErrors.add(error);
        logError(new common_1.Logger(where), error, (0, request_context_service_1.getCorrelationId)(), where);
    }
    return readableMessage(error, clientStatus(error) >= 500 ? exports.GENERIC_500 : exports.GENERIC_4XX);
}
