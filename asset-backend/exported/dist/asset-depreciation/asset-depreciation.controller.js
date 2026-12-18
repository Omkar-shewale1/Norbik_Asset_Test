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
exports.AssetDepreciationController = void 0;
const common_1 = require("@nestjs/common");
const asset_depreciation_service_1 = require("./asset-depreciation.service");
const depreciation_serial_dto_1 = require("./dto/depreciation-serial.dto");
const list_view_dto_1 = require("../common/listviewDTO/list-view.dto");
const api_key_guard_1 = require("../auth/api-key.guard");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const crypto_utils_1 = require("../common/encryption_decryption/crypto-utils");
const safe_error_message_1 = require("../common/errors/safe-error-message");
let AssetDepreciationController = class AssetDepreciationController {
    constructor(service) {
        this.service = service;
    }
    async getAllSerials(dto, req) {
        try {
            const system_user_id = req.cookies.system_user_id;
            const decrypted_system_user_id = (0, crypto_utils_1.decrypt)(system_user_id.toString());
            const encryptedSchema = req.cookies['x-organization-schema'];
            const schemaName = (0, crypto_utils_1.decrypt)(encryptedSchema.toString());
            const schema = `org_${schemaName}`;
            const userId = await this.service.getUserByPublicID(Number(decrypted_system_user_id));
            const branchIds = JSON.parse(req.cookies?.branch_access || '[]').map(Number);
            const payload = {
                pagination: dto.pagination,
                limit: dto.pagination?.limit ?? 10,
                cursor: dto.cursor ?? null,
                direction: dto.direction,
                page: dto.page,
                jumpToLast: dto.jumpToLast,
                isLastPageMode: dto.isLastPageMode,
                search: dto.search?.map((s) => s.values?.join(' ')).join(' ') || '',
                sortField: dto.sort?.[0]?.column,
                sortOrder: dto.sort?.[0]?.order?.toUpperCase() ||
                    'ASC',
                filters: dto.filters?.reduce((acc, f) => {
                    acc[f.column] = f.values || [];
                    return acc;
                }, {}) || {},
            };
            return await this.service.getAllSerials(payload, userId, branchIds, schema);
        }
        catch (error) {
            console.error('Error in depreciation getAllSerials controller:', error);
            return {
                success: false,
                message: 'An error occurred while fetching depreciation serials',
                error: (0, safe_error_message_1.safeErrorMessage)(error),
            };
        }
    }
    async getSerialById(body, req) {
        const decrypted_system_user_id = (0, crypto_utils_1.decrypt)(req.cookies.system_user_id.toString());
        const schemaName = (0, crypto_utils_1.decrypt)(req.cookies['x-organization-schema'].toString());
        const schema = `org_${schemaName}`;
        const userId = await this.service.getUserByPublicID(Number(decrypted_system_user_id));
        const branchIds = JSON.parse(req.cookies?.branch_access || '[]').map(Number);
        return this.service.getSerialById(body.asset_stocks_unique_id, branchIds, userId, schema);
    }
    async getBlockAssets(dto, req) {
        const system_user_id = req.cookies.system_user_id;
        const decrypted_system_user_id = (0, crypto_utils_1.decrypt)(system_user_id.toString());
        const encryptedSchema = req.cookies['x-organization-schema'];
        const schemaName = (0, crypto_utils_1.decrypt)(encryptedSchema.toString());
        const schema = `org_${schemaName}`;
        const userId = await this.service.getUserByPublicID(Number(decrypted_system_user_id));
        const branchIds = JSON.parse(req.cookies?.branch_access || '[]').map(Number);
        const filtersMap = dto.filters?.reduce((acc, f) => {
            acc[f.column] = f.values || [];
            return acc;
        }, {}) || {};
        const today = new Date();
        const year = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
        const defaultFy = `${year}-${String(year + 1).slice(-2)}`;
        const fy = filtersMap['fy_label']?.[0] ?? defaultFy;
        const actType = (filtersMap['actType']?.[0] ?? dto.actType ?? 'it');
        const blockIds = filtersMap['block_id_it']?.map(Number) ?? [];
        const expandBlockIds = Array.isArray(dto.expandBlockIds) ? dto.expandBlockIds : [];
        const search = dto.search?.map(s => s.values?.join(' ')).join(' ') || '';
        return this.service.getBlockAssets(fy, blockIds, expandBlockIds, actType, search, userId, branchIds, schema);
    }
    async exportDepreciationExcel(res, dto, req) {
        const system_user_id = req.cookies.system_user_id;
        const decrypted_system_user_id = (0, crypto_utils_1.decrypt)(system_user_id.toString());
        const encryptedSchema = req.cookies['x-organization-schema'];
        const schemaName = (0, crypto_utils_1.decrypt)(encryptedSchema.toString());
        const schema = `org_${schemaName}`;
        const userId = await this.service.getUserByPublicID(Number(decrypted_system_user_id));
        const branchIds = JSON.parse(req.cookies?.branch_access || '[]').map(Number);
        const buffer = await this.service.exportDepreciationExcel(dto, userId, branchIds, schema);
        const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename=depreciation-${dateStamp}.xlsx`,
        });
        res.end(buffer);
    }
    async exportBlockReport(res, dto, req) {
        const system_user_id = req.cookies.system_user_id;
        const decrypted_system_user_id = (0, crypto_utils_1.decrypt)(system_user_id.toString());
        const encryptedSchema = req.cookies['x-organization-schema'];
        const schemaName = (0, crypto_utils_1.decrypt)(encryptedSchema.toString());
        const schema = `org_${schemaName}`;
        const userId = await this.service.getUserByPublicID(Number(decrypted_system_user_id));
        const branchIds = JSON.parse(req.cookies?.branch_access || '[]').map(Number);
        const filtersMap = dto.filters?.reduce((acc, f) => {
            acc[f.column] = f.values || [];
            return acc;
        }, {}) || {};
        const today = new Date();
        const year = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
        const defaultFy = `${year}-${String(year + 1).slice(-2)}`;
        const fy = filtersMap['fy_label']?.[0] ?? defaultFy;
        const actType = (filtersMap['actType']?.[0] ?? dto.actType ?? 'it');
        const blockIds = filtersMap['block_id_it']?.map(Number) ?? [];
        const search = dto.search?.map(s => s.values?.join(' ')).join(' ') || '';
        const buffer = await this.service.exportBlockReportExcel(fy, blockIds, actType, search, userId, branchIds, schema);
        const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        res.set({
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename=wdv-block-report-${dateStamp}.xlsx`,
        });
        res.end(buffer);
    }
};
exports.AssetDepreciationController = AssetDepreciationController;
__decorate([
    (0, common_1.Post)('serials'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [list_view_dto_1.ListViewDto, Object]),
    __metadata("design:returntype", Promise)
], AssetDepreciationController.prototype, "getAllSerials", null);
__decorate([
    (0, common_1.Post)('single-depreciation'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [depreciation_serial_dto_1.GetSerialDto, Object]),
    __metadata("design:returntype", Promise)
], AssetDepreciationController.prototype, "getSerialById", null);
__decorate([
    (0, common_1.Post)('block-report2'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [depreciation_serial_dto_1.BlockExpandRequestDto, Object]),
    __metadata("design:returntype", Promise)
], AssetDepreciationController.prototype, "getBlockAssets", null);
__decorate([
    (0, common_1.Post)('export-depreciation-excel'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, depreciation_serial_dto_1.DepreciationExportDto, Object]),
    __metadata("design:returntype", Promise)
], AssetDepreciationController.prototype, "exportDepreciationExcel", null);
__decorate([
    (0, common_1.Post)('export-block-report-excel'),
    (0, common_1.UseGuards)(api_key_guard_1.ApiKeyGuard, jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, depreciation_serial_dto_1.BlockExpandRequestDto, Object]),
    __metadata("design:returntype", Promise)
], AssetDepreciationController.prototype, "exportBlockReport", null);
exports.AssetDepreciationController = AssetDepreciationController = __decorate([
    (0, common_1.Controller)('asset-depreciation'),
    __metadata("design:paramtypes", [asset_depreciation_service_1.AssetDepreciationService])
], AssetDepreciationController);
