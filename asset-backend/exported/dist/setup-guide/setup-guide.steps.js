"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SETUP_OWNER_ROLE_ID = exports.SETUP_MANAGER_ROLE_IDS = exports.WELCOME_KEY = exports.SETUP_STEP_KEYS = exports.SETUP_STEPS = void 0;
exports.SETUP_STEPS = [
    { key: 'org_profile', kind: 'review', main: true },
    { key: 'regional_settings', kind: 'review', main: true },
    { key: 'other_settings', kind: 'review', main: false },
    { key: 'location_types', kind: 'review', main: false },
    { key: 'first_branch', kind: 'create', main: true, counts: ['branches'], min: 1 },
    { key: 'locations', kind: 'review', main: false, requires: 'first_branch' },
    { key: 'departments', kind: 'review', main: true },
    { key: 'roles', kind: 'review', main: false },
    { key: 'team', kind: 'create', main: false, requires: 'first_branch', counts: ['users'], min: 2 },
    { key: 'categories', kind: 'review', main: true },
    { key: 'items', kind: 'review', main: true },
    { key: 'custom_fields', kind: 'create', main: false, counts: ['custom_fields'], min: 1 },
    { key: 'asset_id', kind: 'review', main: true },
    { key: 'asset_masters', kind: 'review', main: false },
    { key: 'vendors', kind: 'create', main: false, counts: ['vendors'], min: 1 },
    { key: 'cost_centers_projects', kind: 'create', main: false, counts: ['cost_centers', 'projects'], min: 1 },
    { key: 'first_asset', kind: 'create', main: true, requires: 'first_branch', counts: ['assets'], min: 1 },
    { key: 'bulk_import', kind: 'review', main: false, requires: 'first_branch' },
];
exports.SETUP_STEP_KEYS = new Set(exports.SETUP_STEPS.map((s) => s.key));
exports.WELCOME_KEY = '__welcome';
exports.SETUP_MANAGER_ROLE_IDS = [1, 2];
exports.SETUP_OWNER_ROLE_ID = 1;
