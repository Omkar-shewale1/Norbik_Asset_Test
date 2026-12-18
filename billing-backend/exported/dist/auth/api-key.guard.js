"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiKeyGuard = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
let ApiKeyGuard = class ApiKeyGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (this.fromAllowedOrigin(request))
            return true;
        const secret = process.env.JWT_SECRET;
        const apiKey = request.headers['x-api-key'];
        if (secret && typeof apiKey === 'string' && this.safeEqual(apiKey, secret))
            return true;
        throw new common_1.UnauthorizedException('Invalid API Key');
    }
    allowedOrigins() {
        const list = (process.env.CORS_ORIGINS ?? '')
            .split(',')
            .map((o) => o.trim().replace(/\/+$/, ''))
            .filter(Boolean);
        return list.length ? list : ['http://localhost:3005'];
    }
    fromAllowedOrigin(request) {
        const allowed = this.allowedOrigins();
        const origin = request.headers?.origin;
        if (typeof origin === 'string' && origin) {
            return allowed.includes(origin.trim().replace(/\/+$/, ''));
        }
        const referer = request.headers?.referer;
        if (typeof referer === 'string' && referer) {
            try {
                return allowed.includes(new URL(referer).origin);
            }
            catch {
                return false;
            }
        }
        return false;
    }
    safeEqual(a, b) {
        const x = Buffer.from(a);
        const y = Buffer.from(b);
        return x.length === y.length && (0, crypto_1.timingSafeEqual)(x, y);
    }
};
exports.ApiKeyGuard = ApiKeyGuard;
exports.ApiKeyGuard = ApiKeyGuard = __decorate([
    (0, common_1.Injectable)()
], ApiKeyGuard);
