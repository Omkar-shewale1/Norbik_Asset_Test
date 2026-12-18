"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const jwt_auth_guard_1 = require("./jwt-auth.guard");
const api_key_guard_1 = require("./api-key.guard");
const billing_admin_guard_1 = require("./billing-admin.guard");
const login_attempts_service_1 = require("./login-attempts.service");
const throttler_1 = require("@nestjs/throttler");
const user_repository_1 = require("../user/user.repository");
const register_user_login_entity_1 = require("../organization_register/entities/register-user-login.entity");
const config_module_1 = require("../config/config.module");
const public_subscription_entity_1 = require("../organization_register/entities/public_subscription.entity");
const mail_module_1 = require("../common/mail/mail.module");
const sessions_entity_1 = require("../organizational-profile/public_schema_entity/sessions.entity");
const organizational_user_entity_1 = require("../organizational-profile/entity/organizational-user.entity");
const org_subscription_entity_1 = require("../subscription_pricing/entity/org_subscription.entity");
const plan_entity_1 = require("../subscription_pricing/entity/plan.entity");
const sms_module_1 = require("../common/sms/sms.module");
const public_billing_portal_user_entity_1 = require("../organization_register/entities/public_billing_portal_user.entity");
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        controllers: [auth_controller_1.AuthController],
        providers: [auth_service_1.AuthService, jwt_auth_guard_1.JwtAuthGuard, billing_admin_guard_1.BillingAdminGuard, login_attempts_service_1.LoginAttemptsService, user_repository_1.UserRepository, api_key_guard_1.ApiKeyGuard, register_user_login_entity_1.RegisterUserLogin, sessions_entity_1.Session, { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard }],
        imports: [
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }]),
            config_module_1.ConfigModule,
            jwt_1.JwtModule.registerAsync({
                imports: [config_module_1.ConfigModule,
                ],
                useFactory: async () => ({
                    secret: process.env.JWT_ACCESS_SECRET_KEY,
                    signOptions: { expiresIn: process.env.JWT_ACCESS_EXPIRATION },
                }),
            }),
            typeorm_1.TypeOrmModule.forFeature([user_repository_1.UserRepository, register_user_login_entity_1.RegisterUserLogin, public_billing_portal_user_entity_1.BillingPortalUser, public_subscription_entity_1.Subscription, sessions_entity_1.Session, organizational_user_entity_1.User, org_subscription_entity_1.OrgSubscription, plan_entity_1.Plan]), mail_module_1.MailModule, sms_module_1.SmsModule
        ],
        exports: [auth_service_1.AuthService, sessions_entity_1.Session, jwt_auth_guard_1.JwtAuthGuard, billing_admin_guard_1.BillingAdminGuard, jwt_1.JwtModule, user_repository_1.UserRepository, typeorm_1.TypeOrmModule],
    })
], AuthModule);
