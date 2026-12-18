"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AllExceptionsFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const request_context_service_1 = require("../context/request-context.service");
const safe_error_1 = require("../errors/safe-error");
const database_exception_mapper_1 = require("./database-exception.mapper");
const STATUS_NAMES = {
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    409: 'Conflict',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
};
let AllExceptionsFilter = AllExceptionsFilter_1 = class AllExceptionsFilter {
    constructor() {
        this.logger = new common_1.Logger(AllExceptionsFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse();
        const req = ctx.getRequest();
        if (res.headersSent)
            return;
        const correlationId = req?.correlationId || (0, request_context_service_1.getCorrelationId)() || (0, crypto_1.randomUUID)();
        if (!res.getHeader('X-Correlation-Id')) {
            res.setHeader('X-Correlation-Id', correlationId);
        }
        const dbMapped = (0, database_exception_mapper_1.mapDatabaseException)(exception);
        if (dbMapped) {
            this.logger.error(`[${correlationId}] DB error on ${req?.method} ${req?.originalUrl}: ${dbMapped.detailForLog}`, exception?.stack);
            return res.status(dbMapped.statusCode).json({
                statusCode: dbMapped.statusCode,
                message: dbMapped.message,
                error: dbMapped.error,
                correlationId,
                success: false,
            });
        }
        if (exception instanceof common_1.HttpException) {
            const status = exception.getStatus();
            const body = exception.getResponse();
            if (status >= 500) {
                this.logger.error(`[${correlationId}] ${req?.method} ${req?.originalUrl} -> ${status}`, exception?.stack);
                return res.status(status).json({
                    statusCode: status,
                    message: safe_error_1.GENERIC_500,
                    error: STATUS_NAMES[status] || 'Internal Server Error',
                    correlationId,
                    success: false,
                });
            }
            if (typeof body === 'string') {
                return res.status(status).json({
                    statusCode: status,
                    message: (0, safe_error_1.scrubMessage)(body, 'Request failed'),
                    error: STATUS_NAMES[status] || 'Error',
                    correlationId,
                    success: false,
                });
            }
            if (body && typeof body === 'object' && !Array.isArray(body)) {
                const obj = { ...body };
                const rawMsg = obj.message;
                let messageStr;
                if (Array.isArray(rawMsg)) {
                    messageStr = rawMsg.map((m) => (0, safe_error_1.scrubMessage)(m, 'Invalid input')).join(', ');
                    if (!obj.errors) {
                        obj.errors = rawMsg;
                    }
                }
                else {
                    const text = String(rawMsg ?? '');
                    if (text && safe_error_1.LEAK_SIGNS.test(text)) {
                        this.logger.warn(`[${correlationId}] Scrubbed 4xx leak on ${req?.method} ${req?.originalUrl}: ${text}`);
                        messageStr = 'Request could not be processed';
                    }
                    else {
                        messageStr = text || STATUS_NAMES[status] || 'Error';
                    }
                }
                const leakyText = (v) => typeof v === 'string' && safe_error_1.LEAK_SIGNS.test(v);
                if (leakyText(obj.detail)) {
                    this.logger.warn(`[${correlationId}] Scrubbed 4xx leak in detail on ${req?.method} ${req?.originalUrl}`);
                    obj.detail = safe_error_1.GENERIC_4XX;
                }
                if ((0, safe_error_1.looksLeaky)(obj.errors)) {
                    this.logger.warn(`[${correlationId}] Scrubbed 4xx leak in errors on ${req?.method} ${req?.originalUrl}`);
                    obj.errors = [];
                }
                return res.status(status).json({
                    ...obj,
                    statusCode: status,
                    message: messageStr,
                    error: typeof obj.error === 'string' && !leakyText(obj.error)
                        ? obj.error
                        : STATUS_NAMES[status] || 'Error',
                    correlationId,
                    success: false,
                });
            }
            return res.status(status).json({
                statusCode: status,
                message: STATUS_NAMES[status] || 'Error',
                correlationId,
                success: false,
            });
        }
        this.logger.error(`[${correlationId}] Unhandled error on ${req?.method} ${req?.originalUrl}: ${exception?.message ?? exception}`, exception?.stack);
        return res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({
            statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            message: safe_error_1.GENERIC_500,
            error: 'Internal Server Error',
            correlationId,
            success: false,
        });
    }
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = AllExceptionsFilter_1 = __decorate([
    (0, common_1.Catch)()
], AllExceptionsFilter);
