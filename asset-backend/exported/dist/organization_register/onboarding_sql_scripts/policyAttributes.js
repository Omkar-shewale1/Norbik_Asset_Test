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
exports.PolicyAttributesScript = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
let PolicyAttributesScript = class PolicyAttributesScript {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async createPolicyAttributesTable(schemaName) {
        await this.dataSource.query(`
    CREATE TABLE IF NOT EXISTS ${schemaName}.policy_attributes (
      id BIGSERIAL PRIMARY KEY,

      special_permission_master_id BIGINT NOT NULL,
      role_id BIGINT NOT NULL,

      created_at TIMESTAMP DEFAULT now(),
      updated_at TIMESTAMP DEFAULT now(),

      CONSTRAINT fk_pa_role
        FOREIGN KEY (role_id)
        REFERENCES ${schemaName}.organization_roles (role_id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

      CONSTRAINT fk_pa_special_permission
        FOREIGN KEY (special_permission_master_id)
        REFERENCES ${schemaName}.special_permissions_master (id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

      CONSTRAINT uq_pa UNIQUE (role_id, special_permission_master_id)
    );
  `);
    }
    async insertDefaultPolicyAttributes(schemaName) {
        const EXPECTED_POLICY_ATTRIBUTES = 66;
        const insertedPolicy = await this.dataSource.query(`
    INSERT INTO ${schemaName}.policy_attributes
      (special_permission_master_id, role_id)
    SELECT spm.id, v.role_id
      FROM (VALUES
        ('ALL_ASSET', 'ALL_ASSET_MAIN', 'custom_view', 1), ('ASSET_OPERATION', 'ASSIGN_ASSET', 'return_asset', 1), ('ASSET_OPERATION', 'ASSIGN_ASSET', 'reassign_asset', 1),
        ('ITEM_SETTINGS', 'ITEMS', 'show_tree_view', 1), ('ASSET_OPERATION', 'STOCK', 'move_to_inventory', 1), ('ASSET_OPERATION', 'MAINTENANCE', 'schedule_maintenance', 1),
        ('ASSET_OPERATION', 'MAINTENANCE', 'initiate_maintenance', 1), ('ASSET_OPERATION', 'MAINTENANCE', 'update_maintenance_status', 1), ('SINGLE_ASSET_VIEW', 'ASSET_SPECIFICATION', 'image_edit', 1),
        ('SINGLE_ASSET_VIEW', 'ASSET_BILLING', 'upload_document', 1), ('ASSET_OPERATION', 'SCRAP', 'mark_for_scrap', 1), ('ASSET_OPERATION', 'SCRAP', 'add_to_scrap', 1),
        ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'initiate_transfer', 1), ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'complete_transfer', 1), ('ORG_SETTING', 'ORG_USER', 'reset_password', 1),
        ('ORG_SETTING', 'ORG_USER', 'change_password', 1), ('ORG_SETTING', 'ORG_USER', 'logout_all_session', 1), ('ASSET_OPERATION', 'SUBSCRIPTION', 'mark_renewal', 1),
        ('ASSET_OPERATION', 'SUBSCRIPTION', 'add_license', 1), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'review_renewal', 1), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'view_history', 1),
        ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'cancel_renewal', 1), ('ASSET_OPERATION', 'SUBSCRIPTION', 'stop_subscription', 1), ('POLICY', 'ALL_POLICIES', 'mark_all_acknowledged', 1),
        ('POLICY', 'ALL_POLICIES', 'send_reminder', 1), ('ALL_ASSET', 'ALL_ASSET_MAIN', 'branch_wise_access', 2), ('ALL_ASSET', 'ALL_ASSET_MAIN', 'custom_view', 2),
        ('ASSET_OPERATION', 'ASSIGN_ASSET', 'return_asset', 2), ('ASSET_OPERATION', 'ASSIGN_ASSET', 'reassign_asset', 2), ('ITEM_SETTINGS', 'ITEMS', 'show_tree_view', 2),
        ('ASSET_OPERATION', 'STOCK', 'move_to_inventory', 2), ('ASSET_OPERATION', 'MAINTENANCE', 'schedule_maintenance', 2), ('ASSET_OPERATION', 'MAINTENANCE', 'initiate_maintenance', 2),
        ('ASSET_OPERATION', 'MAINTENANCE', 'update_maintenance_status', 2), ('SINGLE_ASSET_VIEW', 'ASSET_SPECIFICATION', 'image_edit', 2), ('SINGLE_ASSET_VIEW', 'ASSET_BILLING', 'upload_document', 2),
        ('ASSET_OPERATION', 'SCRAP', 'mark_for_scrap', 2), ('ASSET_OPERATION', 'SCRAP', 'add_to_scrap', 2), ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'initiate_transfer', 2),
        ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'complete_transfer', 2), ('ORG_SETTING', 'ORG_USER', 'reset_password', 2), ('ORG_SETTING', 'ORG_USER', 'change_password', 2),
        ('ORG_SETTING', 'ORG_USER', 'logout_all_session', 2), ('ASSET_OPERATION', 'SUBSCRIPTION', 'mark_renewal', 2), ('ASSET_OPERATION', 'SUBSCRIPTION', 'add_license', 2),
        ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'review_renewal', 2), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'view_history', 2), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'cancel_renewal', 2),
        ('ASSET_OPERATION', 'SUBSCRIPTION', 'stop_subscription', 2), ('POLICY', 'ALL_POLICIES', 'mark_all_acknowledged', 2), ('ALL_ASSET', 'ALL_ASSET_MAIN', 'branch_wise_access', 3),
        ('ALL_ASSET', 'ALL_ASSET_MAIN', 'custom_view', 3), ('ASSET_OPERATION', 'ASSIGN_ASSET', 'return_asset', 3), ('ASSET_OPERATION', 'ASSIGN_ASSET', 'reassign_asset', 3),
        ('ORG_SETTING', 'ORG_USER', 'change_password', 3), ('ASSET_OPERATION', 'MAINTENANCE', 'initiate_maintenance', 3), ('ASSET_OPERATION', 'MAINTENANCE', 'update_maintenance_status', 3),
        ('SINGLE_ASSET_VIEW', 'ASSET_SPECIFICATION', 'image_edit', 3), ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'complete_transfer', 3), ('ASSET_OPERATION', 'SUBSCRIPTION', 'add_license', 3),
        ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'review_renewal', 3), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'view_history', 3), ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'cancel_renewal', 3),
        ('ASSET_OPERATION', 'SUBSCRIPTION', 'stop_subscription', 3), ('POLICY', 'ALL_POLICIES', 'mark_all_acknowledged', 3), ('ALL_ASSET', 'ALL_ASSET_MAIN', 'view_self_added_assets', 4)
      ) AS v(module_code, submodule_code, attr_key, role_id)
      JOIN ${schemaName}.modules m ON m.module_code = v.module_code
      JOIN ${schemaName}.submodules sm ON sm.submodule_code = v.submodule_code
      JOIN ${schemaName}.special_permissions_master spm
        ON spm.module_id = m.id AND spm.submodule_id = sm.id AND spm.attr_key = v.attr_key
    ON CONFLICT (role_id, special_permission_master_id) DO NOTHING
    RETURNING 1
  `);
        if (insertedPolicy.length !== EXPECTED_POLICY_ATTRIBUTES) {
            throw new Error(`policy_attributes: expected ${EXPECTED_POLICY_ATTRIBUTES} rows, inserted ${insertedPolicy.length}`);
        }
        await this.dataSource.query(`
    INSERT INTO ${schemaName}.policy_attributes (special_permission_master_id, role_id)
    SELECT spm.id, r.role_id
      FROM ${schemaName}.special_permissions_master spm
      JOIN ${schemaName}.modules m ON m.id = spm.module_id
      CROSS JOIN (VALUES (1), (2)) AS r(role_id)
     WHERE m.module_code = 'IT_BUDGET'
       AND spm.attr_key IN ('set_current_financial_year', 'close_financial_year', 'lock_financial_year')
    ON CONFLICT (role_id, special_permission_master_id) DO NOTHING;
  `);
    }
};
exports.PolicyAttributesScript = PolicyAttributesScript;
exports.PolicyAttributesScript = PolicyAttributesScript = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], PolicyAttributesScript);
