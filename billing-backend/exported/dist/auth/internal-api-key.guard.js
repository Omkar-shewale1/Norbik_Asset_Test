"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalApiKeyGuard = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const security_logger_1 = require("../common/logging/security-logger");
let InternalApiKeyGuard = class InternalApiKeyGuard {
    canActivate(context) {
        const expected = (process.env.BILLING_INTERNAL_API_KEY ?? '').trim();
        if (!expected) {
            throw new common_1.UnauthorizedException('Internal API key not configured');
        }
        const request = context.switchToHttp().getRequest();
        const rawHeader = request.headers['x-api-key'];
        const provided = (Array.isArray(rawHeader) ? rawHeader[0] : rawHeader ?? '').trim();
        if (!provided) {
            security_logger_1.SecurityLogger.log('billing-backend', 'INVALID_INTERNAL_API_KEY', 'critical', {
                ip: request.ip,
                route: request.originalUrl || request.url,
                method: request.method,
                status: 401,
                reason: 'missing_header',
            });
            throw new common_1.UnauthorizedException('Invalid internal API key');
        }
        const expectedBuf = Buffer.from(expected, 'utf8');
        const providedBuf = Buffer.from(provided, 'utf8');
        if (expectedBuf.length !== providedBuf.length ||
            !(0, crypto_1.timingSafeEqual)(expectedBuf, providedBuf)) {
            security_logger_1.SecurityLogger.log('billing-backend', 'INVALID_INTERNAL_API_KEY', 'critical', {
                ip: request.ip,
                route: request.originalUrl || request.url,
                method: request.method,
                status: 401,
                reason: 'key_mismatch',
            });
            throw new common_1.UnauthorizedException('Invalid internal API key');
        }
        return true;
    }
};
exports.InternalApiKeyGuard = InternalApiKeyGuard;
exports.InternalApiKeyGuard = InternalApiKeyGuard = __decorate([
    (0, common_1.Injectable)()
], InternalApiKeyGuard);
