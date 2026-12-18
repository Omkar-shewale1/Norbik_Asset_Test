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
exports.ModuleSubmoduleActionsScript = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
let ModuleSubmoduleActionsScript = class ModuleSubmoduleActionsScript {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async createModuleSubmoduleActionsTable(schemaName) {
        await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS ${schemaName}.module_submodule_actions (
        id BIGSERIAL PRIMARY KEY,
        module_id BIGINT NOT NULL,
        submodule_id BIGINT,
        action_id BIGINT NOT NULL,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now(),

        CONSTRAINT uq_msa UNIQUE (module_id, submodule_id, action_id),

        CONSTRAINT fk_msa_module FOREIGN KEY (module_id)
          REFERENCES ${schemaName}.modules (id)
          ON DELETE CASCADE,

        CONSTRAINT fk_msa_submodule FOREIGN KEY (submodule_id)
          REFERENCES ${schemaName}.submodules (id)
          ON DELETE CASCADE,

        CONSTRAINT fk_msa_action FOREIGN KEY (action_id)
          REFERENCES ${schemaName}.actions (id)
          ON DELETE CASCADE
      );
    `);
        await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_msa_module
      ON ${schemaName}.module_submodule_actions (module_id);
    `);
        await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_msa_submodule
      ON ${schemaName}.module_submodule_actions (submodule_id);
    `);
        await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_msa_action
      ON ${schemaName}.module_submodule_actions (action_id);
    `);
        await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_msa_full_lookup
      ON ${schemaName}.module_submodule_actions (module_id, submodule_id, action_id);
    `);
        await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_msa_module_submodule
      ON ${schemaName}.module_submodule_actions (module_id, submodule_id);
    `);
        await this.dataSource.query(`
      CREATE INDEX IF NOT EXISTS idx_msa_module_level
      ON ${schemaName}.module_submodule_actions (module_id, action_id)
      WHERE submodule_id IS NULL;
    `);
    }
    async insertModuleSubmoduleActions(schemaName) {
        const EXPECTED_MODULE_SUBMODULE_ACTIONS = 182;
        const inserted = await this.dataSource.query(`
  INSERT INTO ${schemaName}.module_submodule_actions
    (module_id, submodule_id, action_id)
  SELECT m.id, sm.id, v.action_id
    FROM (VALUES
    ('DASHBOARD', 'DASHBOARD_MAIN', 2), ('ALL_ASSET', 'ALL_ASSET_MAIN', 1), ('ALL_ASSET', 'ALL_ASSET_MAIN', 2), ('ALL_ASSET', 'ALL_ASSET_MAIN', 3),
    ('ALL_ASSET', 'ALL_ASSET_MAIN', 5), ('ALL_ASSET', 'ALL_ASSET_MAIN', 6), ('ASSET_OPERATION', 'ASSIGN_ASSET', 7), ('ASSET_OPERATION', 'ASSIGN_ASSET', 2),
    ('ASSET_OPERATION', 'STOCK', 2), ('ASSET_OPERATION', 'STOCK', 1), ('ASSET_OPERATION', 'STOCK', 6), ('ASSET_OPERATION', 'LOCATION_TRANSFER', 2),
    ('ASSET_OPERATION', 'LOCATION_TRANSFER', 6), ('ASSET_OPERATION', 'MAINTENANCE', 2), ('ASSET_OPERATION', 'MAINTENANCE', 3), ('ASSET_OPERATION', 'MAINTENANCE', 6),
    ('ASSET_OPERATION', 'SCRAP', 2), ('ASSET_OPERATION', 'SCRAP', 3), ('ASSET_OPERATION', 'SCRAP', 6), ('ASSET_OPERATION', 'SUBSCRIPTION', 1),
    ('ASSET_OPERATION', 'SUBSCRIPTION', 2), ('ASSET_OPERATION', 'SUBSCRIPTION', 6), ('ASSET_OPERATION', 'PERPETUAL', 1), ('ASSET_OPERATION', 'PERPETUAL', 2),
    ('ASSET_OPERATION', 'PERPETUAL', 6), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 1), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 2), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 6),
    ('SINGLE_ASSET_VIEW', 'ASSET_SPECIFICATION', 2), ('SINGLE_ASSET_VIEW', 'ASSET_SPECIFICATION', 3), ('SINGLE_ASSET_VIEW', 'ASSET_BILLING', 2), ('SINGLE_ASSET_VIEW', 'ASSET_BILLING', 3),
    ('SINGLE_ASSET_VIEW', 'SERVICE_ACTIVITY', 2), ('SINGLE_ASSET_VIEW', 'ASSET_WARRANTY', 2), ('SINGLE_ASSET_VIEW', 'ASSET_SOFTWARE', 1), ('SINGLE_ASSET_VIEW', 'ASSET_SOFTWARE', 2),
    ('SINGLE_ASSET_VIEW', 'ASSET_ENDPOINT_MANAGEMENT', 2), ('ORG_SETTING', 'ORG_PROFILE', 2), ('ORG_SETTING', 'ORG_PROFILE', 3), ('ORG_SETTING', 'ORG_BRANCH', 1),
    ('ORG_SETTING', 'ORG_BRANCH', 2), ('ORG_SETTING', 'ORG_BRANCH', 3), ('ORG_SETTING', 'ORG_BRANCH', 4), ('ORG_SETTING', 'ORG_BRANCH', 5),
    ('ORG_SETTING', 'ORG_BRANCH', 8), ('ORG_SETTING', 'ORG_BRANCH', 6), ('ORG_SETTING', 'ORG_DESIGNATION', 1), ('ORG_SETTING', 'ORG_DESIGNATION', 2),
    ('ORG_SETTING', 'ORG_DESIGNATION', 3), ('ORG_SETTING', 'ORG_DESIGNATION', 4), ('ORG_SETTING', 'ORG_DESIGNATION', 8), ('ORG_SETTING', 'ORG_DEPARTMENT', 1),
    ('ORG_SETTING', 'ORG_DEPARTMENT', 2), ('ORG_SETTING', 'ORG_DEPARTMENT', 3), ('ORG_SETTING', 'ORG_DEPARTMENT', 4), ('ORG_SETTING', 'ORG_DEPARTMENT', 8),
    ('ORG_SETTING', 'ORG_SUBSCRIPTION', 2), ('ORG_SETTING', 'ORG_OTHER_SETTING', 2), ('ORG_SETTING', 'ORG_OTHER_SETTING', 3), ('ORG_SETTING', 'ORG_ROLE_PERMISSION', 1),
    ('ORG_SETTING', 'ORG_ROLE_PERMISSION', 2), ('ORG_SETTING', 'ORG_ROLE_PERMISSION', 3), ('ORG_SETTING', 'ORG_ROLE_PERMISSION', 4), ('ORG_SETTING', 'ORG_USER', 1),
    ('ORG_SETTING', 'ORG_USER', 2), ('ORG_SETTING', 'ORG_USER', 3), ('ORG_SETTING', 'ORG_USER', 4), ('ORG_SETTING', 'ORG_USER', 5),
    ('ORG_SETTING', 'ORG_USER', 8), ('ORG_SETTING', 'ORG_USER', 6), ('ORG_SETTING', 'ORG_LOCATION', 1), ('ORG_SETTING', 'ORG_LOCATION', 2),
    ('ORG_SETTING', 'ORG_LOCATION', 3), ('ORG_SETTING', 'ORG_LOCATION', 4), ('ORG_SETTING', 'ORG_LOCATION', 5), ('ORG_SETTING', 'ORG_LOCATION', 8),
    ('ORG_SETTING', 'ORG_LOCATION', 6), ('ORG_SETTING', 'ORG_VENDOR', 1), ('ORG_SETTING', 'ORG_VENDOR', 2), ('ORG_SETTING', 'ORG_VENDOR', 3),
    ('ORG_SETTING', 'ORG_VENDOR', 4), ('ORG_SETTING', 'ORG_VENDOR', 5), ('ORG_SETTING', 'ORG_VENDOR', 8), ('ORG_SETTING', 'ORG_VENDOR', 6),
    ('ORG_SETTING', 'ORG_PROJECT', 1), ('ORG_SETTING', 'ORG_PROJECT', 2), ('ORG_SETTING', 'ORG_PROJECT', 3), ('ORG_SETTING', 'ORG_PROJECT', 4),
    ('ORG_SETTING', 'ORG_PROJECT', 5), ('ORG_SETTING', 'ORG_PROJECT', 8), ('ORG_SETTING', 'ORG_PROJECT', 6), ('ORG_SETTING', 'ORG_COST_CENTER', 1),
    ('ORG_SETTING', 'ORG_COST_CENTER', 2), ('ORG_SETTING', 'ORG_COST_CENTER', 3), ('ORG_SETTING', 'ORG_COST_CENTER', 4), ('ORG_SETTING', 'ORG_COST_CENTER', 5),
    ('ORG_SETTING', 'ORG_COST_CENTER', 8), ('ORG_SETTING', 'ORG_COST_CENTER', 6), ('ORG_SETTING', 'LOCATION_TYPE', 1), ('ORG_SETTING', 'LOCATION_TYPE', 2), ('ORG_SETTING', 'LOCATION_TYPE', 4), ('ORG_SETTING', 'LOCATION_TYPE', 8), ('ITEM_SETTINGS', 'ITEMS', 1), ('ITEM_SETTINGS', 'ITEMS', 2),
    ('ITEM_SETTINGS', 'ITEMS', 3), ('ITEM_SETTINGS', 'ITEMS', 4), ('ITEM_SETTINGS', 'ITEMS', 8), ('ITEM_SETTINGS', 'ITEMS', 6),
    ('ITEM_SETTINGS', 'CUSTOM_FIELD', 1), ('ITEM_SETTINGS', 'CUSTOM_FIELD', 2), ('ITEM_SETTINGS', 'CUSTOM_FIELD', 3), ('ITEM_SETTINGS', 'CUSTOM_FIELD', 4),
    ('ITEM_SETTINGS', 'CUSTOM_FIELD', 8), ('ITEM_SETTINGS', 'CUSTOM_FIELD', 6), ('ITEM_SETTINGS', 'RELATIONSHIP_GOVERNANCE', 1), ('ITEM_SETTINGS', 'RELATIONSHIP_GOVERNANCE', 2),
    ('ITEM_SETTINGS', 'RELATIONSHIP_GOVERNANCE', 4), ('ITEM_SETTINGS', 'RELATIONSHIP_GOVERNANCE', 8), 
    
    ('ASSET_SETUP', 'ASSET_STATUS', 2), 
    ('ASSET_SETUP', 'ASSET_STATUS', 6), 

    ('ASSET_SETUP', 'WORKING_CONDITION', 2), 
    ('ASSET_SETUP', 'WORKING_CONDITION', 6),
    
    ('ASSET_SETUP', 'OWNERSHIP_TYPES', 2), 

    
    ('ASSET_SETUP', 'OWNERSHIP_TYPES', 6), ('ASSET_ID_SETTING', 'SERIAL_NUMBER', 2), ('ASSET_ID_SETTING', 'SERIAL_NUMBER', 3),
    ('ASSET_ID_SETTING', 'SCANNING_METHOD', 2), ('ASSET_ID_SETTING', 'SCANNING_METHOD', 3), ('MY_ASSET', 'MY_ASSET_VIEW', 2), ('MY_ASSET', 'MY_ASSET_VIEW', 6),
    ('BARCODE_QR_PRINT', 'PRINT_BARCODE', 9), ('BARCODE_QR_PRINT', 'PRINT_QR_BARCODE', 9), ('HELP_SUPPORT', 'HELP_GETTING_STARTED', 2), ('HELP_SUPPORT', 'HELP_RESOURCES', 2),
    ('HELP_SUPPORT', 'HELP_SEND_MESSAGE', 1),
    ('HELP_SUPPORT', 'HELP_SEND_MESSAGE', 2), ('HELP_SUPPORT', 'HELP_SUPPORT_TICKETS', 1), ('HELP_SUPPORT', 'HELP_SUPPORT_TICKETS', 2), 
    ('USER_PROFILE_SETTING', 'PROFILE_PASSWORD_RESET', 3), ('USER_PROFILE_SETTING', 'PROFILE', 2), ('USER_PROFILE_SETTING', 'PROFILE', 3), ('USER_PROFILE_SETTING', 'THEME', 3),
    ('USER_PROFILE_SETTING', 'SIDEBAR_PREF', 3), ('DEPRECIATION', 'DEPRECIATION', 2), ('DEPRECIATION', 'DEPRECIATION', 6), ('DEPRECIATION', 'WDV REPORT', 2),
    ('DEPRECIATION', 'WDV REPORT', 6), ('REPORTS_TRACKING', 'BRANCH_WISE', 2), ('REPORTS_TRACKING', 'BRANCH_WISE', 6), ('REPORTS_TRACKING', 'DEPARTMENT_WISE', 2),
    ('REPORTS_TRACKING', 'DEPARTMENT_WISE', 6), ('REPORTS_TRACKING', 'ITEM_WISE', 2), ('REPORTS_TRACKING', 'ITEM_WISE', 6), ('REPORTS_ASSET', 'ASSET_STATUS_WISE', 2),
    ('REPORTS_ASSET', 'ASSET_STATUS_WISE', 6), ('REPORTS_ASSET', 'WORKING_CONDITION_WISE', 2), ('REPORTS_ASSET', 'WORKING_CONDITION_WISE', 6), ('REPORTS_ASSET', 'OWNERSHIP_TYPE_WISE', 2),
    ('REPORTS_ASSET', 'OWNERSHIP_TYPE_WISE', 6), ('REPORTS_ASSET', 'PURCHASE_MONTH_WISE', 2), ('REPORTS_ASSET', 'PURCHASE_MONTH_WISE', 6), ('REPORTS_ASSET', 'ASSET_REGISTER', 2),
    ('REPORTS_ASSET', 'ASSET_REGISTER', 6), ('REPORTS_ASSET', 'ITEM_OWNERSHIP_MATRIX', 2), ('REPORTS_ASSET', 'ITEM_OWNERSHIP_MATRIX', 6), ('REPORTS_FINANCIAL', 'VENDOR_WISE', 2),
    ('REPORTS_FINANCIAL', 'VENDOR_WISE', 6), ('REPORTS_FINANCIAL', 'DEPRECIATION Report', 2), ('REPORTS_FINANCIAL', 'DEPRECIATION Report', 6), ('REPORTS_FINANCIAL', 'WARRANTY_EXPIRY', 2),
    ('REPORTS_FINANCIAL', 'WARRANTY_EXPIRY', 6), ('REPORTS_HISTORY', 'LOCATION_TRANSFER_HISTORY', 2), ('REPORTS_HISTORY', 'LOCATION_TRANSFER_HISTORY', 6), ('REPORTS_HISTORY', 'MAINTENANCE_HISTORY', 2),
    ('REPORTS_HISTORY', 'MAINTENANCE_HISTORY', 6), ('REPORTS_HISTORY', 'SCRAP_BY_DISPOSAL_METHOD', 2), ('REPORTS_HISTORY', 'SCRAP_BY_DISPOSAL_METHOD', 6),
    ('POLICY', 'ALL_POLICIES', 1), ('POLICY', 'ALL_POLICIES', 2), ('POLICY', 'ALL_POLICIES', 3), ('POLICY', 'ALL_POLICIES', 4),
    ('POLICY', 'MY_POLICIES', 2)
    ) AS v(module_code, submodule_code, action_id)
    JOIN ${schemaName}.modules m ON m.module_code = v.module_code
    JOIN ${schemaName}.submodules sm ON sm.submodule_code = v.submodule_code
  RETURNING 1
    `);
        if (inserted.length !== EXPECTED_MODULE_SUBMODULE_ACTIONS) {
            throw new Error(`module_submodule_actions: expected ${EXPECTED_MODULE_SUBMODULE_ACTIONS} rows, inserted ${inserted.length}`);
        }
        await this.dataSource.query(`
      INSERT INTO ${schemaName}.module_submodule_actions
        (module_id, submodule_id, action_id)
      SELECT m.id, sm.id, mapping.action_id
        FROM (VALUES
          ('BUDGET_SETUP', 1), ('BUDGET_SETUP', 2), ('BUDGET_SETUP', 3), ('BUDGET_SETUP', 4), ('BUDGET_SETUP', 6),
          ('BUDGET_CONSUMPTION', 1), ('BUDGET_CONSUMPTION', 2), ('BUDGET_CONSUMPTION', 3), ('BUDGET_CONSUMPTION', 4), ('BUDGET_CONSUMPTION', 6),
          ('BUDGET_CATEGORY', 1), ('BUDGET_CATEGORY', 2), ('BUDGET_CATEGORY', 3), ('BUDGET_CATEGORY', 4), ('BUDGET_CATEGORY', 6), ('BUDGET_CATEGORY', 8)
        ) AS mapping(submodule_code, action_id)
        JOIN ${schemaName}.modules m ON m.module_code = 'IT_BUDGET'
        JOIN ${schemaName}.submodules sm ON sm.submodule_code = mapping.submodule_code
      ON CONFLICT (module_id, submodule_id, action_id) DO NOTHING;
    `);
    }
};
exports.ModuleSubmoduleActionsScript = ModuleSubmoduleActionsScript;
exports.ModuleSubmoduleActionsScript = ModuleSubmoduleActionsScript = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], ModuleSubmoduleActionsScript);
