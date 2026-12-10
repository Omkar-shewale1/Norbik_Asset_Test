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
exports.AgentDistController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const fs_1 = require("fs");
const api_key_guard_1 = require("../../auth/api-key.guard");
const jwt_auth_guard_1 = require("../../auth/jwt-auth.guard");
const request_context_service_1 = require("../../common/context/request-context.service");
const audit_service_1 = require("../audit/audit.service");
const discovery_permission_guard_1 = require("../rbac/discovery-permission.guard");
const discovery_permissions_1 = require("../rbac/discovery-permissions");
const agent_dist_service_1 = require("./agent-dist.service");
let AgentDistController = class AgentDistController {
    constructor(dist, audit, requestContext) {
        this.dist = dist;
        this.audit = audit;
        this.requestContext = requestContext;
    }
    resolveSchema() {
        const schema = this.requestContext.get('schema');
        if (!schema || !/^org_[A-Za-z0-9_]+$/.test(schema)) {
            throw new common_1.BadRequestException('Organization schema could not be resolved for this request');
        }
        return schema;
    }
    async info() {
        const info = await this.dist.info();
        return { status: true, ...info };
    }
    async download(name, res) {
        const f = await this.dist.filePath(name);
        res.setHeader('Content-Type', name.endsWith('.ps1') ? 'text/plain; charset=utf-8' : 'application/octet-stream');
        res.setHeader('Content-Length', String(f.sizeBytes));
        res.setHeader('Content-Disposition', `attachment; filename="${f.name}"`);
        res.setHeader('X-Checksum-Sha256', f.sha256);
        (0, fs_1.createReadStream)(f.path).on('error', () => { if (!res.headersSent)
            res.status(500); res.end(); }).pipe(res);
    }
    async registerPackage(req) {
        const schema = this.resolveSchema();
        const actor = this.audit.actor(req);
        const pkg = await this.audit.wrap(schema, actor, { action: 'package.upload', targetType: 'package', targetLabel: 'Asset Discovery Agent (server build)', params: { source: 'agent-dist' } }, () => this.dist.registerPackage(schema, actor));
        return { status: true, package: pkg, message: `Agent package ${pkg.version} created from the server build — another administrator must approve it on the Packages page before Remote install can use it.` };
    }
};
exports.AgentDistController = AgentDistController;
__decorate([
    (0, common_1.Get)(),
    (0, discovery_permissions_1.RequireDiscovery)(discovery_permissions_1.DiscoverySub.Collector, 'VIEW'),
    (0, swagger_1.ApiOperation)({ summary: 'Which agent build this server distributes (version, files, checksums)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AgentDistController.prototype, "info", null);
__decorate([
    (0, common_1.Get)(':name'),
    (0, discovery_permissions_1.RequireDiscovery)(discovery_permissions_1.DiscoverySub.Collector, 'VIEW'),
    (0, swagger_1.ApiOperation)({ summary: 'Download one agent distribution file' }),
    __param(0, (0, common_1.Param)('name')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AgentDistController.prototype, "download", null);
__decorate([
    (0, common_1.Post)('register-package'),
    (0, discovery_permissions_1.RequireDiscovery)(discovery_permissions_1.DiscoverySub.Packages, 'ADD'),
    (0, swagger_1.ApiOperation)({ summary: "Create an 'agent' package from the server-side EXE for remote push-install (needs approval by another admin)" }),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AgentDistController.prototype, "registerPackage", null);
exports.AgentDistController = AgentDistController = __decorate([
    (0, swagger_1.ApiTags)('Discovery Agent Distribution'),
    (0, common_1.Controller)('discovery/agent-dist'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard, discovery_permission_guard_1.DiscoveryPermissionGuard),
    __metadata("design:paramtypes", [agent_dist_service_1.AgentDistService,
        audit_service_1.AuditService,
        request_context_service_1.RequestContextService])
], AgentDistController);
