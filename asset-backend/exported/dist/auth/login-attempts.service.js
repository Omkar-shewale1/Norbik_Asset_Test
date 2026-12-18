"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var LoginAttemptsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginAttemptsService = void 0;
const common_1 = require("@nestjs/common");
const redis_service_1 = require("../common/redis/redis.service");
const security_logger_1 = require("../common/logging/security-logger");
const FAIL_WINDOW_SECONDS = 15 * 60;
const COOLDOWN_SECONDS = 30;
const LOCK_SECONDS = 15 * 60;
const COOLDOWN_THRESHOLD = 5;
const LOCK_THRESHOLD = 10;
let LoginAttemptsService = LoginAttemptsService_1 = class LoginAttemptsService {
    constructor(redis) {
        this.redis = redis;
        this.logger = new common_1.Logger(LoginAttemptsService_1.name);
    }
    normalize(identifier) {
        return (identifier ?? '').trim().toLowerCase();
    }
    failKey(id) {
        return `auth:login:fail:${id}`;
    }
    cooldownKey(id) {
        return `auth:login:cooldown:${id}`;
    }
    lockKey(id) {
        return `auth:login:lock:${id}`;
    }
    async assertNotLocked(identifier) {
        const id = this.normalize(identifier);
        if (!id)
            return;
        const lockTtl = await this.redis.ttl(this.lockKey(id));
        if (lockTtl > 0) {
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS,
                message: `Account temporarily locked due to too many failed attempts. Try again in ${lockTtl} seconds.`,
            }, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        const cooldownTtl = await this.redis.ttl(this.cooldownKey(id));
        if (cooldownTtl > 0) {
            throw new common_1.HttpException({
                statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS,
                message: `Too many attempts, try again in ${cooldownTtl} seconds.`,
            }, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    async recordFailure(identifier) {
        const id = this.normalize(identifier);
        if (!id)
            return 0;
        const count = await this.redis.incrWithExpiry(this.failKey(id), FAIL_WINDOW_SECONDS);
        if (count === 0) {
            this.logger.warn(`Redis unavailable while recording failed login for ${id}; proceeding without lockout`);
            return 0;
        }
        if (count >= LOCK_THRESHOLD) {
            await this.redis.set(this.lockKey(id), 1, LOCK_SECONDS);
            security_logger_1.SecurityLogger.log('asset-backend', 'AUTH_ACCOUNT_LOCKED', 'warn', {
                identifier: (0, security_logger_1.redactEmail)(id),
                attempts: count,
                status: 429,
            });
        }
        else if (count >= COOLDOWN_THRESHOLD) {
            await this.redis.set(this.cooldownKey(id), 1, COOLDOWN_SECONDS);
            security_logger_1.SecurityLogger.log('asset-backend', 'AUTH_LOGIN_FAILED', 'warn', {
                identifier: (0, security_logger_1.redactEmail)(id),
                attempts: count,
                reason: 'cooldown_triggered',
            });
        }
        else {
            security_logger_1.SecurityLogger.log('asset-backend', 'AUTH_LOGIN_FAILED', 'info', {
                identifier: (0, security_logger_1.redactEmail)(id),
                attempts: count,
            });
        }
        return count;
    }
    async clear(identifier) {
        const id = this.normalize(identifier);
        if (!id)
            return;
        await Promise.all([
            this.redis.del(this.failKey(id)),
            this.redis.del(this.cooldownKey(id)),
            this.redis.del(this.lockKey(id)),
        ]);
    }
};
exports.LoginAttemptsService = LoginAttemptsService;
exports.LoginAttemptsService = LoginAttemptsService = LoginAttemptsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], LoginAttemptsService);
