"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapDatabaseException = mapDatabaseException;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const safe_error_1 = require("../errors/safe-error");
const PG_CODE_MAP = {
    '23505': {
        statusCode: common_1.HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'A record with the same value already exists.',
    },
    '23503': {
        statusCode: common_1.HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'This record is linked to other data and cannot be changed.',
    },
    '23502': {
        statusCode: common_1.HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'A required field is missing.',
    },
    '22P02': {
        statusCode: common_1.HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'Invalid input.',
    },
    '22001': {
        statusCode: common_1.HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'A value is too long or out of range.',
    },
    '22003': {
        statusCode: common_1.HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'A value is too long or out of range.',
    },
    '40001': {
        statusCode: common_1.HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'The record was changed by someone else. Please retry.',
    },
    '40P01': {
        statusCode: common_1.HttpStatus.CONFLICT,
        error: 'Conflict',
        message: 'The record was changed by someone else. Please retry.',
    },
};
function mapDatabaseException(exception) {
    if (exception instanceof typeorm_1.EntityNotFoundError) {
        return {
            statusCode: common_1.HttpStatus.NOT_FOUND,
            error: 'Not Found',
            message: 'Record not found.',
            detailForLog: exception.message,
        };
    }
    if (exception instanceof typeorm_1.QueryFailedError) {
        const driverErr = exception
            .driverError;
        const code = String(driverErr?.code ?? '');
        const mapped = PG_CODE_MAP[code];
        const detailForLog = [
            code && `code=${code}`,
            driverErr?.constraint && `constraint=${driverErr.constraint}`,
            driverErr?.table && `table=${driverErr.table}`,
            driverErr?.detail && `detail=${driverErr.detail}`,
            exception.message,
        ]
            .filter(Boolean)
            .join(' | ');
        if (mapped) {
            return { ...mapped, detailForLog };
        }
        return {
            statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            error: 'Internal Server Error',
            message: safe_error_1.GENERIC_500,
            detailForLog,
        };
    }
    return null;
}
