"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GENERIC_ERROR_MESSAGE = void 0;
exports.safeErrorMessage = safeErrorMessage;
const common_1 = require("@nestjs/common");
exports.GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';
const logger = new common_1.Logger('SafeError');
const PG_FRIENDLY = {
    '23505': 'This record already exists.',
    '23503': 'This record is linked to other data and cannot be changed or removed.',
    '23502': 'A required value is missing.',
    '23514': 'A value is not allowed.',
    '22001': 'A value is too long.',
    '22003': 'A number is out of range.',
    '22P02': 'A value has an invalid format.',
    '40P01': 'The system is busy. Please try again.',
    '57014': 'The request took too long. Please try again.',
};
const SENSITIVE = [
    /\b(relation|column|table|schema|constraint|tuple|sequence|trigger)\b[^.]{0,80}\b(does not exist|already exists|violates|of relation)\b/i,
    /\b(duplicate key|violates (unique|foreign key|not-null|check) constraint|null value in column|invalid input syntax|syntax error at or near|operator does not exist|function [\w.]+\(.*\) does not exist|permission denied for|could not serialize|deadlock detected)\b/i,
    /\b(select|insert\s+into|update|delete\s+from)\b[\s\S]{0,200}\b(from|into|set|where|values)\b/i,
    /\borg_[a-z0-9_]+/i,
    /\b(ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|EPIPE)\b/,
    /\b(QueryFailedError|TypeORMError|EntityNotFoundError|EntityMetadataNotFoundError|AxiosError|SequelizeError)\b/,
    /Request failed with status code \d{3}/i,
    /password authentication failed|no pg_hba|connection terminated|Connection is closed|timeout exceeded when trying to connect|too many clients/i,
    /\bat\s+[\w$.<>\[\] ]+\s+\(.*:\d+:\d+\)/,
    /(?:[A-Za-z]:\\|\/)(?:Users|home|usr|var|app|opt|srv|node_modules|src|dist)[\\/]/,
    /\bjwt (malformed|expired)|invalid signature|secretOrPrivateKey/i,
];
const MAX_LENGTH = 300;
function looksSensitive(text) {
    return SENSITIVE.some((re) => re.test(text));
}
function isDriverError(err) {
    if (!err || typeof err !== 'object')
        return false;
    if (err.driverError || err.name === 'QueryFailedError' || err.name === 'EntityNotFoundError')
        return true;
    return typeof err.code === 'string' && /^[0-9A-Z]{5}$/.test(err.code) && ('severity' in err || 'routine' in err || 'detail' in err);
}
function isNetworkOrHttpClientError(err) {
    if (!err || typeof err !== 'object')
        return false;
    if (err.isAxiosError || err.name === 'AxiosError')
        return true;
    return typeof err.code === 'string' && /^(ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|EHOSTUNREACH|EPIPE)/.test(err.code);
}
function textOf(err) {
    if (err instanceof common_1.HttpException) {
        const res = err.getResponse();
        if (typeof res === 'string')
            return res;
        const m = res?.message;
        if (Array.isArray(m))
            return m.filter((x) => typeof x === 'string').join('; ');
        if (typeof m === 'string')
            return m;
        return typeof err.message === 'string' ? err.message : '';
    }
    if (typeof err === 'string')
        return err;
    return typeof err?.message === 'string' ? err.message : '';
}
function safeErrorMessage(error, fallback = exports.GENERIC_ERROR_MESSAGE) {
    const err = error;
    try {
        if (isDriverError(err)) {
            const code = err?.code ?? err?.driverError?.code;
            logger.warn(`Hidden database error (${code ?? 'no code'}): ${textOf(err)}`);
            return (code && PG_FRIENDLY[String(code)]) || fallback;
        }
        if (isNetworkOrHttpClientError(err)) {
            logger.warn(`Hidden network/HTTP client error: ${textOf(err)}`);
            return fallback;
        }
        const text = textOf(err).trim();
        if (!text)
            return fallback;
        if (looksSensitive(text)) {
            logger.warn(`Hidden sensitive error text: ${text.slice(0, 500)}`);
            return fallback;
        }
        return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}...` : text;
    }
    catch {
        return fallback;
    }
}
