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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const policy_builder_service_1 = require("../organizational-profile/policy-builder.service");
const require_permission_decorator_1 = require("./require-permission.decorator");
let PermissionGuard = class PermissionGuard {
    constructor(reflector, policyBuilderService) {
        this.reflector = reflector;
        this.policyBuilderService = policyBuilderService;
    }
    async canActivate(context) {
        const requirement = this.reflector.getAllAndOverride(require_permission_decorator_1.REQUIRED_PERMISSION, [context.getHandler(), context.getClass()]);
        if (!requirement)
            return true;
        const request = context.switchToHttp().getRequest();
        const authContext = request.authContext;
        if (!authContext)
            throw new common_1.UnauthorizedException();
        const schema = authContext.organizationSchema;
        const roleId = authContext.roleId;
        if (!/^org_[A-Za-z0-9_]+$/.test(schema || '') ||
            roleId === null ||
            roleId === undefined ||
            !Number.isFinite(Number(roleId))) {
            throw new common_1.ForbiddenException('You do not have permission');
        }
        try {
            const permissions = (await this.policyBuilderService.getPoliciesByRole(String(roleId), schema));
            const normalize = (value) => String(value ?? '').trim().toLowerCase();
            const module = permissions?.modules?.find((entry) => normalize(entry.name) === normalize(requirement.module));
            const allowed = module?.submodules?.some((submodule) => (!requirement.submodule ||
                normalize(submodule.name) === normalize(requirement.submodule)) &&
                submodule.actions?.some((entry) => normalize(entry.code) === normalize(requirement.action) &&
                    entry.isAllowed === true));
            if (!allowed)
                throw new common_1.ForbiddenException('You do not have permission');
            return true;
        }
        catch (error) {
            if (error instanceof common_1.ForbiddenException)
                throw error;
            throw new common_1.ForbiddenException('You do not have permission');
        }
    }
};
exports.PermissionGuard = PermissionGuard;
exports.PermissionGuard = PermissionGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector,
        policy_builder_service_1.PolicyBuilderService])
], PermissionGuard);
