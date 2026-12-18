"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const public_decorator_1 = require("./public.decorator");
const jwt_1 = require("@nestjs/jwt");
const user_repository_1 = require("../user/user.repository");
const cookie_1 = require("cookie");
const bcrypt = __importStar(require("bcrypt"));
const crypto_utils_1 = require("../common/encryption_decryption/crypto-utils");
const security_logger_1 = require("../common/logging/security-logger");
const sessions_entity_1 = require("../organizational-profile/public_schema_entity/sessions.entity");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const register_user_login_entity_1 = require("../organization_register/entities/register-user-login.entity");
const public_billing_portal_user_entity_1 = require("../organization_register/entities/public_billing_portal_user.entity");
const session_binding_1 = require("../common/session/session-binding");
const token_issuer_1 = require("../common/session/token-issuer");
const session_lifetime_1 = require("../common/session/session-lifetime");
const refresh_hashes_1 = require("../common/session/refresh-hashes");
const SESSION_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let JwtAuthGuard = class JwtAuthGuard {
    constructor(reflector, jwtService, userRepository, sessionRepository, registerUserLogin, billinguserRepo) {
        this.reflector = reflector;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.registerUserLogin = registerUserLogin;
        this.billinguserRepo = billinguserRepo;
    }
    async canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic)
            return true;
        const reqAny = context.switchToHttp().getRequest();
        if (reqAny?.__jwtAuthPassed)
            return true;
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        console.log('s');
        const cookies = (0, cookie_1.parse)(request.headers.cookie || '');
        const accessToken = cookies.jwtToken;
        const refreshToken = cookies.jwt_refresh_token;
        const accessSecret = Buffer.from(process.env.JWT_ACCESS_SECRET_KEY.padEnd(32, '0'));
        const x_user_id = cookies.system_user_id;
        const sessionId = cookies.session_id;
        if (!sessionId)
            throw new common_1.UnauthorizedException('Session ID missing');
        if (!x_user_id) {
            throw new common_1.UnauthorizedException('User ID cookie is missing.');
        }
        let numericUserId;
        try {
            numericUserId = Number((0, crypto_utils_1.decrypt)(x_user_id.toString()));
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid user ID');
        }
        console.log("numericUserId", numericUserId);
        if (isNaN(numericUserId)) {
            throw new common_1.UnauthorizedException('Invalid user ID');
        }
        if (!SESSION_ID_RE.test(sessionId)) {
            throw new common_1.UnauthorizedException('Session is inactive or blocked.');
        }
        const session = await this.sessionRepository.findOne({ where: { session_id: sessionId, user_id: numericUserId } });
        if (!session || !session.is_active || session.is_blocked) {
            throw new common_1.UnauthorizedException('Session is inactive or blocked.');
        }
        if ((0, session_lifetime_1.isSessionPastAbsoluteMax)(session.login_at, false)) {
            await this.revokeSession(sessionId);
            console.warn('[Security] session absolute lifetime exceeded', {
                user_id: numericUserId,
                session_id: sessionId,
            });
            throw new common_1.UnauthorizedException('Your session has expired. Please sign in again.');
        }
        console.log('session user_id', session.user_id);
        const user = await this.billinguserRepo.findOne({
            where: { user_id: numericUserId }
        });
        if (!user || !user.is_active) {
            throw new common_1.UnauthorizedException('User is inactive.');
        }
        if (!accessToken) {
            throw new common_1.UnauthorizedException('Access token not found. Please log in.');
        }
        const maxInactiveMinutes = 30;
        if (new Date().getTime() - new Date(session.last_seen).getTime() > maxInactiveMinutes * 60000) {
            console.log(`User ${session.user_id} inactive for > ${maxInactiveMinutes} mins.`);
        }
        await this.sessionRepository.update(sessionId, { last_seen: new Date() });
        const claims = await (0, session_binding_1.readAccessClaims)(accessToken, { allowExpired: true });
        if (!claims) {
            throw new common_1.UnauthorizedException('Invalid access token. Please log in again.');
        }
        if (claims.userId !== numericUserId || (claims.app && claims.app !== session_binding_1.APP_ID)) {
            throw new common_1.UnauthorizedException('Invalid access token. Please log in again.');
        }
        const binding = (0, session_binding_1.checkCookieBinding)(cookies, claims);
        if (binding.ok === false) {
            if ((0, session_binding_1.isBindingEnforced)()) {
                throw new common_1.UnauthorizedException('Invalid access token. Please log in again.');
            }
            console.warn(`[SessionBinding] (log only) ${request.method} ${request.originalUrl || request.url}: ${binding.reason}`, { user_id: numericUserId, session_id: sessionId });
        }
        if (!claims.expired) {
            request.user = this.jwtService.decode(accessToken);
            this.setAuthContext(request, claims.userId, claims.orgId, claims.organizationSchema);
            if (reqAny)
                reqAny.__jwtAuthPassed = true;
            return true;
        }
        if (!refreshToken) {
            throw new common_1.UnauthorizedException('Refresh token is missing. Please log in again.');
        }
        try {
            const refresh = await (0, session_binding_1.readRefreshClaims)(refreshToken);
            if (refresh.status !== 'ok') {
                throw new common_1.UnauthorizedException('Invalid refresh token. Please log in again.');
            }
            const refreshClaims = refresh.claims;
            if (refreshClaims.userId !== numericUserId ||
                (refreshClaims.app && refreshClaims.app !== session_binding_1.APP_ID) ||
                (refreshClaims.sid !== undefined && refreshClaims.sid !== sessionId)) {
                throw new common_1.UnauthorizedException('Invalid refresh token. Please log in again.');
            }
            const presented = (0, refresh_hashes_1.hashRefreshToken)(refreshToken);
            const verdict = refreshClaims.sid === sessionId
                ? (0, session_lifetime_1.classifyRefresh)((0, refresh_hashes_1.parseRefreshHashes)(session.refresh_token), presented, Date.now())
                : 'legacy';
            if (verdict === 'reuse') {
                await this.revokeSession(sessionId);
                security_logger_1.SecurityLogger.log('billing-backend', 'AUTH_REFRESH_REUSE', 'critical', {
                    userId: numericUserId,
                    ip: request.ip,
                    route: request.originalUrl || request.url,
                    method: request.method,
                    status: 401,
                    reason: 'refresh token reuse detected',
                });
                throw new common_1.UnauthorizedException('Invalid refresh token. Please log in again.');
            }
            if (verdict === 'grace') {
                request.user = this.jwtService.decode(refreshToken);
                this.setAuthContext(request, numericUserId, refreshClaims.orgId, refreshClaims.organizationSchema);
                return true;
            }
            const user = await this.userRepository.findOne({
                where: { user_id: numericUserId, verified: true },
                relations: ['organization'],
            });
            if (!user) {
                throw new common_1.UnauthorizedException('Invalid refresh token. Please log in again.');
            }
            const isMatch = await bcrypt.compare(refreshToken, user.refreshToken);
            console.log(isMatch);
            if (!isMatch) {
                throw new common_1.UnauthorizedException('Invalid refresh token. Please log in again.');
            }
            const tokenAgeSeconds = Math.floor(Date.now() / 1000) - (refreshClaims.iat ?? 0);
            if (tokenAgeSeconds < 30) {
                request.user = this.jwtService.decode(refreshToken);
                this.setAuthContext(request, numericUserId, refreshClaims.orgId, refreshClaims.organizationSchema);
                return true;
            }
            const tokens = await this.generateTokens(user, sessionId);
            const nextHashes = (0, refresh_hashes_1.serialiseRefreshHashes)({
                current: (0, refresh_hashes_1.hashRefreshToken)(tokens.refreshToken),
                previous: presented,
                rotatedAt: Date.now(),
            });
            if (verdict === 'current') {
                const cas = await this.sessionRepository
                    .createQueryBuilder()
                    .update(sessions_entity_1.Session)
                    .set({ refresh_token: nextHashes })
                    .where('session_id = :sid AND refresh_token = :old', {
                    sid: sessionId,
                    old: session.refresh_token,
                })
                    .execute();
                if (!cas.affected) {
                    request.user = this.jwtService.decode(refreshToken);
                    this.setAuthContext(request, numericUserId, refreshClaims.orgId, refreshClaims.organizationSchema);
                    return true;
                }
            }
            else {
                await this.sessionRepository.update(sessionId, { refresh_token: nextHashes });
            }
            response.clearCookie('jwtToken', {
                httpOnly: true,
            });
            response.clearCookie('jwt_refresh_token', {
                httpOnly: true,
            });
            response.cookie('jwtToken', tokens.accessToken, {
                httpOnly: true,
            });
            response.cookie('jwt_refresh_token', tokens.refreshToken, {
                httpOnly: true,
            });
            const newDecoded = this.jwtService.verify(tokens.accessToken, { secret: accessSecret });
            request.user = newDecoded;
            this.setAuthContext(request, numericUserId, user.organization?.organization_id, user.organization?.organization_schema_name);
            await this.sessionRepository.update(sessionId, { last_seen: new Date() });
            return true;
        }
        catch (refreshError) {
            console.log(refreshError);
            throw new common_1.UnauthorizedException('Invalid refresh token. Please log in again.');
        }
    }
    setAuthContext(request, userId, orgId, organizationSchema) {
        const n = Number(orgId);
        request.authContext = {
            userId,
            orgId: orgId !== undefined && orgId !== null && Number.isInteger(n) && n > 0
                ? n
                : undefined,
            organizationSchema: organizationSchema ? String(organizationSchema) : undefined,
        };
    }
    async revokeSession(sessionId) {
        await this.sessionRepository.update(sessionId, {
            is_active: false,
            logout_at: new Date(),
            refresh_token: null,
        });
    }
    async generateTokens(user, sessionId) {
        console.log('in the generated token funtion');
        console.log(user?.user_id);
        const { accessToken, refreshToken } = await (0, token_issuer_1.issueTokens)(user, { sessionId });
        const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
        await this.userRepository.update(user.user_id, { refreshToken: hashedRefreshToken });
        return { accessToken, refreshToken };
    }
};
exports.JwtAuthGuard = JwtAuthGuard;
exports.JwtAuthGuard = JwtAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_1.InjectRepository)(user_repository_1.UserRepository)),
    __param(3, (0, typeorm_1.InjectRepository)(sessions_entity_1.Session)),
    __param(4, (0, typeorm_1.InjectRepository)(register_user_login_entity_1.RegisterUserLogin)),
    __param(5, (0, typeorm_1.InjectRepository)(public_billing_portal_user_entity_1.BillingPortalUser)),
    __metadata("design:paramtypes", [core_1.Reflector,
        jwt_1.JwtService,
        user_repository_1.UserRepository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], JwtAuthGuard);
