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
exports.AnyPermissionGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const policy_builder_service_1 = require("../organizational-profile/policy-builder.service");
const special_permission_1 = require("../common/session/special-permission");
const any_permission_1 = require("./any-permission");
const SCHEMA_RE = /^org_[A-Za-z0-9_]+$/;
const ATTR_KEY_RE = /^[a-z_]+$/;
const norm = (v) => String(v ?? '').trim().toLowerCase();
let AnyPermissionGuard = class AnyPermissionGuard {
    constructor(reflector, policyBuilderService, dataSource) {
        this.reflector = reflector;
        this.policyBuilderService = policyBuilderService;
        this.dataSource = dataSource;
    }
    async canActivate(context) {
        const rules = this.reflector.getAllAndOverride(any_permission_1.REQUIRED_ANY_PERMISSION, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!rules || rules.length === 0)
            return true;
        const request = context.switchToHttp().getRequest();
        const auth = request.authContext;
        if (!auth)
            throw new common_1.UnauthorizedException();
        const schema = auth.organizationSchema;
        const roleId = auth.roleId;
        if (!SCHEMA_RE.test(schema || '') || roleId === null || roleId === undefined || !Number.isFinite(Number(roleId))) {
            throw new common_1.ForbiddenException('You do not have permission');
        }
        try {
            let policies;
            for (const rule of rules) {
                if (rule.kind === 'special') {
                    if (await this.hasSpecial(schema, Number(roleId), rule.submodule, rule.attrKey))
                        return true;
                }
                else {
                    policies ??= (await this.policyBuilderService.getPoliciesByRole(String(roleId), schema));
                    if (this.hasAction(policies, rule))
                        return true;
                }
            }
        }
        catch {
            throw new common_1.ForbiddenException('You do not have permission');
        }
        throw new common_1.ForbiddenException('You do not have permission');
    }
    hasAction(policies, rule) {
        const module = policies?.modules?.find((m) => norm(m.name) === norm(rule.module));
        return !!module?.submodules?.some((s) => (!rule.submodule || norm(s.name) === norm(rule.submodule)) &&
            s.actions?.some((a) => norm(a.code) === norm(rule.action) && a.isAllowed === true));
    }
    async hasSpecial(schema, roleId, submodule, attrKey) {
        if (roleId === special_permission_1.SUPER_ADMIN_ROLE_ID)
            return true;
        if (!ATTR_KEY_RE.test(attrKey))
            return false;
        const rows = await this.dataSource.query(`SELECT EXISTS (
         SELECT 1
           FROM "${schema}".policy_attributes pa
           JOIN "${schema}".special_permissions_master spm ON spm.id = pa.special_permission_master_id
           JOIN "${schema}".submodules s ON s.id = spm.submodule_id
          WHERE pa.role_id = $1
            AND lower(s.submodule_name) = lower($2)
            AND spm.attr_key = $3
       ) AS ok`, [roleId, submodule, attrKey]);
        return rows?.[0]?.ok === true;
    }
};
exports.AnyPermissionGuard = AnyPermissionGuard;
exports.AnyPermissionGuard = AnyPermissionGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [core_1.Reflector,
        policy_builder_service_1.PolicyBuilderService,
        typeorm_2.DataSource])
], AnyPermissionGuard);
