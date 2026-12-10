"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepreciationViewModule = void 0;
const common_1 = require("@nestjs/common");
const redis_module_1 = require("../common/redis/redis.module");
const asset_depreciation_service_1 = require("./asset-depreciation.service");
const stock_summary_refresh_service_1 = require("../assets-data/stocks/stock-summary-refresh.service");
const typeorm_1 = require("@nestjs/typeorm");
const organizational_user_entity_1 = require("../organizational-profile/entity/organizational-user.entity");
const policy_attribute_entity_1 = require("../organizational-profile/entity/policy-builder/policy-attribute.entity");
const special_permission_master_1 = require("../organizational-profile/entity/policy-builder/special-permission-master");
let DepreciationViewModule = class DepreciationViewModule {
};
exports.DepreciationViewModule = DepreciationViewModule;
exports.DepreciationViewModule = DepreciationViewModule = __decorate([
    (0, common_1.Module)({
        imports: [redis_module_1.RedisModule,
            typeorm_1.TypeOrmModule.forFeature([
                organizational_user_entity_1.User, policy_attribute_entity_1.PolicyAttribute, special_permission_master_1.SpecialPermissionsMaster
            ]),
        ],
        providers: [asset_depreciation_service_1.DepreciationViewService, stock_summary_refresh_service_1.StockSummaryRefreshService],
        exports: [asset_depreciation_service_1.DepreciationViewService, stock_summary_refresh_service_1.StockSummaryRefreshService],
    })
], DepreciationViewModule);
