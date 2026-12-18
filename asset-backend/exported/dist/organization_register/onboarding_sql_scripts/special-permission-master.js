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
exports.SpecialPermissionsScript = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
let SpecialPermissionsScript = class SpecialPermissionsScript {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async createSpecialPermissionsMaster(schemaName) {
        await this.dataSource.query(`
      CREATE TABLE IF NOT EXISTS ${schemaName}.special_permissions_master (
        id BIGSERIAL PRIMARY KEY,
        module_id BIGINT NOT NULL,
        submodule_id BIGINT NOT NULL,
        attr_key VARCHAR(255) NOT NULL,
        attr_value TEXT NOT NULL,
        attr_type ${schemaName}.special_permission_attribute_enum,
        is_required BOOLEAN NOT NULL DEFAULT true,
        description TEXT,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now(),

        CONSTRAINT uq_spm UNIQUE (module_id, submodule_id, attr_key),

        CONSTRAINT fk_spm_module FOREIGN KEY (module_id)
          REFERENCES ${schemaName}.modules (id)
          ON DELETE CASCADE,

        CONSTRAINT fk_spm_submodule FOREIGN KEY (submodule_id)
          REFERENCES ${schemaName}.submodules (id)
          ON DELETE CASCADE
      );
    `);
    }
    async insertDefaultSpecialPermissions(schemaName) {
        await this.dataSource.query(`
    INSERT INTO ${schemaName}.special_permissions_master
      (module_id, submodule_id, attr_key, attr_value, attr_type, is_required, description)
    SELECT m.id, sm.id, v.attr_key, v.attr_value, v.attr_type::${schemaName}.special_permission_attribute_enum, v.is_required, v.description
      FROM (VALUES
      -- All Asset
      ('ALL_ASSET', 'ALL_ASSET_MAIN', 'branch_wise_access', 'Branch wise access', 'exact', true, 'Ability to view assets by branch'),
      ('ALL_ASSET', 'ALL_ASSET_MAIN', 'custom_view', 'Custom View', 'exact', true, 'Ability to customize asset views'),
      ('ALL_ASSET', 'ALL_ASSET_MAIN', 'view_self_added_assets', 'View Self Added Assets Only', 'exact', true, 'Ability to view only self-added assets'),

      -- Asset Operation → Assign Asset
      ('ASSET_OPERATION', 'ASSIGN_ASSET', 'return_asset', 'Return Asset', 'exact', true, 'Ability to process asset returns'),
      ('ASSET_OPERATION', 'ASSIGN_ASSET', 'reassign_asset', 'Reassign Asset', 'exact', true, 'Ability to reassign assets to different users'),

      ('ITEM_SETTINGS', 'ITEMS', 'show_tree_view', 'Show Tree View', 'exact', true, 'Ability to view category tree view'),

      -- Asset Operation → Some Other Submodules
      ('ASSET_OPERATION', 'STOCK', 'move_to_inventory', 'Return to Stock', 'exact', true, 'Ability to return assets back to stock'),

      -- Maintenance
      ('ASSET_OPERATION', 'MAINTENANCE', 'schedule_maintenance', 'Schedule Maintenance', 'exact', true, 'Ability to schedule asset maintenance'),
      ('ASSET_OPERATION', 'MAINTENANCE', 'initiate_maintenance', 'Initiate Maintenance', 'exact', true, 'Ability to initiate maintenance requests'),
      ('ASSET_OPERATION', 'MAINTENANCE', 'update_maintenance_status', 'Update Maintenance Status', 'exact', true, 'Ability to update maintenance status'),

      -- Media / Documents
      ('SINGLE_ASSET_VIEW', 'ASSET_SPECIFICATION', 'image_edit', 'Icon Change (Photo/Image)', 'exact', true, 'Ability to upload and attach Photo to assets'),
      ('SINGLE_ASSET_VIEW', 'ASSET_BILLING', 'upload_document', 'View Document', 'exact', true, 'Ability to view billing documents and attachments'),

      
      -- Scrap
      ('ASSET_OPERATION', 'SCRAP', 'mark_for_scrap', 'Mark For Scrap', 'exact', true, 'Initialize the scrap'),
      ('ASSET_OPERATION', 'SCRAP', 'add_to_scrap', 'Add To Scrap', 'exact', true, 'Final form submission from scrap list'),

      -- Transfer
      ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'initiate_transfer', 'Initiate Location Transfer', 'exact', true, 'Ability to initiate/ request for asset transfer'),
      ('ASSET_OPERATION', 'LOCATION_TRANSFER', 'complete_transfer', 'Confirm Location Transfer', 'exact', true, 'Ability to confirm asset transfer between locations'),


       ('ORG_SETTING', 'ORG_USER', 'reset_password', 'Reset Password', 'exact', true, 'Ability to reset user passwords'),
              ('ORG_SETTING', 'ORG_USER', 'change_password', 'Change Password', 'exact', true, 'Ability to change user passwords'),

      ('ORG_SETTING', 'ORG_USER', 'logout_all_session', 'Logout of All Sessions', 'exact', true, 'Ability to logout all active sessions for a user'),

        -- SUBSCRIPTION (code = SUBSCRIPTION)
                    ('ASSET_OPERATION', 'SUBSCRIPTION', 'mark_renewal','Mark for Renewal','exact', true,'Ability to mark softwares''s subscription for renewal'),
                    ('ASSET_OPERATION', 'SUBSCRIPTION', 'add_license','Add Licenses (Pro-Rata)','exact', true,'Ability to add licenses'),

                    -- PERPETUAL
                    -- ('ASSET_OPERATION', 'PERPETUAL', 'deactivate_license','Deactivate License','exact', true,'Ability to deactivate license of software'),
                    -- ('ASSET_OPERATION', 'PERPETUAL', 'renew_support','Renew Support','exact', true,'Ability to renew support for perpetual software'),
                    -- ('ASSET_OPERATION', 'PERPETUAL', 'view_history','View History','exact', true,'Ability to view history of perpetual softwares'),

                    -- MANAGE_RENEWALS
                    ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'review_renewal','Review Renewal','exact', true,'Ability to review renewal for softwares'),
                    ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'view_history','View History','exact', true,'Ability to view history for software renewals'),
                    ('ASSET_OPERATION', 'MANAGE_RENEWALS', 'cancel_renewal','Cancel Renewal','exact', true,'Ability to cancel renewal for softwares'),

                   ('ASSET_OPERATION', 'SUBSCRIPTION', 'stop_subscription','Stop Subscription','exact', true,'Ability to stop subscription'),
                                      ('POLICY', 'ALL_POLICIES', 'mark_all_acknowledged','Mark All Acknowledged','exact', true,'Ability to forcefully mark policy as 100% acknowledged '),
                                      ('POLICY', 'ALL_POLICIES', 'send_reminder','Send Reminder','exact', true,'Ability to send acknowledgement reminders for published policies')
      ) AS v(module_code, submodule_code, attr_key, attr_value, attr_type, is_required, description)
      JOIN ${schemaName}.modules m ON m.module_code = v.module_code
      JOIN ${schemaName}.submodules sm ON sm.submodule_code = v.submodule_code
    ON CONFLICT (module_id, submodule_id, attr_key) DO NOTHING
  `);
        await this.dataSource.query(`
    INSERT INTO ${schemaName}.special_permissions_master
      (module_id, submodule_id, attr_key, attr_value, attr_type, is_required, description)
    SELECT m.id, sm.id, permissions.attr_key, permissions.attr_value,
           'exact', true, permissions.description
      FROM (VALUES
        ('set_current_financial_year', 'Set as Current Financial Year', 'Mark a published budget plan as the current financial year'),
        ('close_financial_year', 'Close / Reopen Financial Year', 'Close a financial year (no more revisions; late manual entries allowed) and reopen it until it is locked'),
        ('lock_financial_year', 'Lock Financial Year', 'Lock a closed financial year permanently; its budget and manual entries can never be changed again')
      ) AS permissions(attr_key, attr_value, description)
      JOIN ${schemaName}.modules m ON m.module_code = 'IT_BUDGET'
      JOIN ${schemaName}.submodules sm ON sm.submodule_code = 'BUDGET_SETUP'
    ON CONFLICT (module_id, submodule_id, attr_key) DO NOTHING;
  `);
    }
};
exports.SpecialPermissionsScript = SpecialPermissionsScript;
exports.SpecialPermissionsScript = SpecialPermissionsScript = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [typeorm_2.DataSource])
], SpecialPermissionsScript);
