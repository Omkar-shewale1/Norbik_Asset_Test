"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuperAdminGuard = void 0;
const common_1 = require("@nestjs/common");
const special_permission_1 = require("../common/session/special-permission");
const security_logger_1 = require("../common/logging/security-logger");
let SuperAdminGuard = class SuperAdminGuard {
    canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const ctx = (0, special_permission_1.requireAuthContext)(req);
        if (Number(ctx.roleId) !== special_permission_1.SUPER_ADMIN_ROLE_ID) {
            security_logger_1.SecurityLogger.log('asset-backend', 'ACCESS_DENIED_403', 'warn', {
                userId: ctx.systemUserId,
                orgId: ctx.organizationId,
                ip: req?.ip,
                route: req?.originalUrl || req?.url,
                method: req?.method,
                status: 403,
                reason: 'super_admin_required',
            });
            throw new common_1.ForbiddenException('You do not have permission');
        }
        return true;
    }
};
exports.SuperAdminGuard = SuperAdminGuard;
exports.SuperAdminGuard = SuperAdminGuard = __decorate([
    (0, common_1.Injectable)()
], SuperAdminGuard);
