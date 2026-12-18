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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingAdminGuard = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const security_logger_1 = require("../common/logging/security-logger");
const SAFE_SCHEMA_RE = /^[a-z0-9_]+$/i;
const ADMIN_ROLES = new Set(['admin', 'super admin']);
let BillingAdminGuard = class BillingAdminGuard {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const userId = Number(req?.authContext?.userId);
        const rawSchema = String(req?.authContext?.organizationSchema || '').trim();
        if (!Number.isInteger(userId) || userId <= 0 || !SAFE_SCHEMA_RE.test(rawSchema)) {
            security_logger_1.SecurityLogger.log('billing-backend', 'ACCESS_DENIED_403', 'warn', {
                userId: req?.authContext?.userId,
                ip: req?.ip,
                route: req?.originalUrl || req?.url,
                method: req?.method,
                status: 403,
                reason: 'missing_billing_admin_context',
            });
            throw new common_1.ForbiddenException('Admin access required');
        }
        const schema = rawSchema.startsWith('org_') ? rawSchema : `org_${rawSchema}`;
        const rows = await this.dataSource.query(`SELECT r.role_name
         FROM "${schema}".users u
         INNER JOIN "${schema}".organization_roles r ON r.role_id = u.role_id
        WHERE u.register_user_login_id = $1
          AND u.is_active = 1
          AND COALESCE(u.is_deleted, 0) = 0
        LIMIT 1`, [userId]);
        const roleName = String(rows?.[0]?.role_name || '').trim();
        if (!ADMIN_ROLES.has(roleName.toLowerCase())) {
            security_logger_1.SecurityLogger.log('billing-backend', 'ACCESS_DENIED_403', 'warn', {
                userId,
                ip: req?.ip,
                route: req?.originalUrl || req?.url,
                method: req?.method,
                status: 403,
                reason: `role_${roleName || 'none'}_not_billing_admin`,
            });
            throw new common_1.ForbiddenException('Admin access required');
        }
        return true;
    }
};
exports.BillingAdminGuard = BillingAdminGuard;
exports.BillingAdminGuard = BillingAdminGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], BillingAdminGuard);
