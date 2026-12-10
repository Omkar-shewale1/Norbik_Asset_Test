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
exports.SetupGuideController = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const api_key_guard_1 = require("../auth/api-key.guard");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const budget_context_1 = require("../it-budget/common/budget-context");
const setup_guide_service_1 = require("./setup-guide.service");
let SetupGuideController = class SetupGuideController {
    constructor(service, dataSource) {
        this.service = service;
        this.dataSource = dataSource;
    }
    ctx(req) {
        return (0, budget_context_1.resolveBudgetContext)(this.dataSource, req);
    }
    async status(req) {
        return this.service.getStatus(await this.ctx(req));
    }
    async skip(req, body) {
        return this.service.skip(await this.ctx(req), body?.step_key);
    }
    async confirm(req, body) {
        return this.service.confirm(await this.ctx(req), body?.step_key);
    }
    async reopen(req, body) {
        return this.service.reopen(await this.ctx(req), body?.step_key);
    }
    async dismissWelcome(req) {
        return this.service.dismissWelcome(await this.ctx(req));
    }
};
exports.SetupGuideController = SetupGuideController;
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SetupGuideController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('skip'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SetupGuideController.prototype, "skip", null);
__decorate([
    (0, common_1.Post)('confirm'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SetupGuideController.prototype, "confirm", null);
__decorate([
    (0, common_1.Post)('reopen'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SetupGuideController.prototype, "reopen", null);
__decorate([
    (0, common_1.Post)('welcome-dismiss'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SetupGuideController.prototype, "dismissWelcome", null);
exports.SetupGuideController = SetupGuideController = __decorate([
    (0, common_1.Controller)('setup-guide'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [setup_guide_service_1.SetupGuideService,
        typeorm_1.DataSource])
], SetupGuideController);
