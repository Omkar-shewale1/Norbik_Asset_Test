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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var LoginAttemptsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoginAttemptsService = exports.OTP_MAX_WRONG_ATTEMPTS = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = __importDefault(require("ioredis"));
const security_logger_1 = require("../common/logging/security-logger");
const FAIL_WINDOW_SECONDS = 15 * 60;
const COOLDOWN_SECONDS = 30;
const LOCK_SECONDS = 15 * 60;
const COOLDOWN_THRESHOLD = 5;
const LOCK_THRESHOLD = 10;
exports.OTP_MAX_WRONG_ATTEMPTS = 5;
const OTP_WINDOW_SECONDS = 10 * 60;
let LoginAttemptsService = LoginAttemptsService_1 = class LoginAttemptsService {
    constructor() {
        this.logger = new common_1.Logger(LoginAttemptsService_1.name);
        this.redis = null;
        this.redisHealthy = false;
        this.memoryStore = new Map();
        if (process.env.REDIS_HOST) {
            try {
                this.redis = new ioredis_1.default({
                    host: process.env.REDIS_HOST,
                    port: Number(process.env.REDIS_PORT ?? 6379),
                    password: process.env.REDIS_PASSWORD || undefined,
                    lazyConnect: true,
                    maxRetriesPerRequest: 1,
                });
                this.redis.on('ready', () => { this.redisHealthy = true; });
                this.redis.on('error', () => { this.redisHealthy = false; });
                this.redis.connect().catch(() => { this.redisHealthy = false; });
            }
            catch {
                this.redis = null;
            }
        }
    }
    async onModuleDestroy() {
        if (this.redis)
            await this.redis.quit().catch(() => { });
    }
    normalize(identifier) {
        return (identifier ?? '').trim().toLowerCase();
    }
    memGet(key) {
        const entry = this.memoryStore.get(key);
        if (!entry)
            return null;
        const ttl = Math.ceil((entry.expiresAt - Date.now()) / 1000);
        if (ttl <= 0) {
            this.memoryStore.delete(key);
            return null;
        }
        return { count: entry.count, ttl };
    }
    async assertNotLocked(identifier) {
        const id = this.normalize(identifier);
        if (!id)
            return;
        if (this.redis && this.redisHealthy) {
            try {
                const lockTtl = await this.redis.ttl(`auth:login:lock:${id}`);
                if (lockTtl > 0) {
                    throw new common_1.HttpException({ statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS, message: `Account temporarily locked due to too many failed attempts. Try again in ${lockTtl} seconds.` }, common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                const cooldownTtl = await this.redis.ttl(`auth:login:cooldown:${id}`);
                if (cooldownTtl > 0) {
                    throw new common_1.HttpException({ statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS, message: `Too many attempts, try again in ${cooldownTtl} seconds.` }, common_1.HttpStatus.TOO_MANY_REQUESTS);
                }
                return;
            }
            catch (e) {
                if (e instanceof common_1.HttpException)
                    throw e;
                this.logger.warn('Redis check failed in Billing LoginAttemptsService; using memory fallback');
            }
        }
        const lock = this.memGet(`lock:${id}`);
        if (lock) {
            throw new common_1.HttpException({ statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS, message: `Account temporarily locked due to too many failed attempts. Try again in ${lock.ttl} seconds.` }, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
        const cd = this.memGet(`cd:${id}`);
        if (cd) {
            throw new common_1.HttpException({ statusCode: common_1.HttpStatus.TOO_MANY_REQUESTS, message: `Too many attempts, try again in ${cd.ttl} seconds.` }, common_1.HttpStatus.TOO_MANY_REQUESTS);
        }
    }
    async recordFailure(identifier) {
        const id = this.normalize(identifier);
        if (!id)
            return 0;
        if (this.redis && this.redisHealthy) {
            try {
                const fk = `auth:login:fail:${id}`;
                const count = await this.redis.incr(fk);
                if (count === 1 || (await this.redis.ttl(fk)) === -1) {
                    await this.redis.expire(fk, FAIL_WINDOW_SECONDS);
                }
                if (count >= LOCK_THRESHOLD) {
                    await this.redis.set(`auth:login:lock:${id}`, '1', 'EX', LOCK_SECONDS);
                    security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_ACCOUNT_LOCKED', 'warn', {
                        identifier: (0, security_logger_1.redactEmail)(id),
                        attempts: count,
                        status: 429,
                    });
                }
                else if (count >= COOLDOWN_THRESHOLD) {
                    await this.redis.set(`auth:login:cooldown:${id}`, '1', 'EX', COOLDOWN_SECONDS);
                    security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_LOGIN_FAILED', 'warn', {
                        identifier: (0, security_logger_1.redactEmail)(id),
                        attempts: count,
                        reason: 'cooldown_triggered',
                    });
                }
                else {
                    security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_LOGIN_FAILED', 'info', {
                        identifier: (0, security_logger_1.redactEmail)(id),
                        attempts: count,
                    });
                }
                return count;
            }
            catch {
                this.logger.warn('Redis write failed in Billing LoginAttemptsService; using memory fallback');
            }
        }
        const fk = `fail:${id}`;
        const cur = this.memGet(fk)?.count ?? 0;
        const next = cur + 1;
        this.memoryStore.set(fk, { count: next, expiresAt: Date.now() + FAIL_WINDOW_SECONDS * 1000 });
        if (next >= LOCK_THRESHOLD) {
            this.memoryStore.set(`lock:${id}`, { count: 1, expiresAt: Date.now() + LOCK_SECONDS * 1000 });
            security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_ACCOUNT_LOCKED', 'warn', {
                identifier: (0, security_logger_1.redactEmail)(id),
                attempts: next,
                status: 429,
            });
        }
        else if (next >= COOLDOWN_THRESHOLD) {
            this.memoryStore.set(`cd:${id}`, { count: 1, expiresAt: Date.now() + COOLDOWN_SECONDS * 1000 });
            security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_LOGIN_FAILED', 'warn', {
                identifier: (0, security_logger_1.redactEmail)(id),
                attempts: next,
                reason: 'cooldown_triggered',
            });
        }
        else {
            security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_LOGIN_FAILED', 'info', {
                identifier: (0, security_logger_1.redactEmail)(id),
                attempts: next,
            });
        }
        return next;
    }
    async recordOtpFailure(userId) {
        const id = String(userId ?? '').trim();
        if (!id)
            return 0;
        if (this.redis && this.redisHealthy) {
            try {
                const key = `auth:otp:fail:${id}`;
                const count = await this.redis.incr(key);
                if (count === 1 || (await this.redis.ttl(key)) === -1) {
                    await this.redis.expire(key, OTP_WINDOW_SECONDS);
                }
                security_logger_1.SecurityLogger.log('billing-backend', count >= exports.OTP_MAX_WRONG_ATTEMPTS ? 'AUTH_OTP_LOCKED' : 'AUTH_OTP_FAILED', 'warn', { userId: id, attempts: count });
                return count;
            }
            catch {
                this.logger.warn('Redis write failed while counting OTP failures; using memory fallback');
            }
        }
        const mk = `otp:${id}`;
        const next = (this.memGet(mk)?.count ?? 0) + 1;
        this.memoryStore.set(mk, { count: next, expiresAt: Date.now() + OTP_WINDOW_SECONDS * 1000 });
        security_logger_1.SecurityLogger.log('billing-backend', next >= exports.OTP_MAX_WRONG_ATTEMPTS ? 'AUTH_OTP_LOCKED' : 'AUTH_OTP_FAILED', 'warn', { userId: id, attempts: next });
        return next;
    }
    async clearOtpFailures(userId) {
        const id = String(userId ?? '').trim();
        if (!id)
            return;
        this.memoryStore.delete(`otp:${id}`);
        if (this.redis && this.redisHealthy) {
            await this.redis.del(`auth:otp:fail:${id}`).catch(() => { });
        }
    }
    async clear(identifier) {
        const id = this.normalize(identifier);
        if (!id)
            return;
        this.memoryStore.delete(`fail:${id}`);
        this.memoryStore.delete(`cd:${id}`);
        this.memoryStore.delete(`lock:${id}`);
        if (this.redis && this.redisHealthy) {
            await this.redis.del(`auth:login:fail:${id}`, `auth:login:cooldown:${id}`, `auth:login:lock:${id}`).catch(() => { });
        }
    }
};
exports.LoginAttemptsService = LoginAttemptsService;
exports.LoginAttemptsService = LoginAttemptsService = LoginAttemptsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LoginAttemptsService);
