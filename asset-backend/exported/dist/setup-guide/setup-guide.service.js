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
var SetupGuideService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SetupGuideService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const budget_context_1 = require("../it-budget/common/budget-context");
const setup_guide_steps_1 = require("./setup-guide.steps");
let SetupGuideService = SetupGuideService_1 = class SetupGuideService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger(SetupGuideService_1.name);
    }
    async counts(schema) {
        const q = {
            branches: `SELECT COUNT(*)::int AS n FROM ${(0, budget_context_1.T)(schema, 'branches')}
                  WHERE COALESCE(is_deleted, 0) = 0 AND COALESCE(is_active, 1) = 1`,
            users: `SELECT COUNT(*)::int AS n FROM ${(0, budget_context_1.T)(schema, 'users')} WHERE COALESCE(is_deleted, 0) = 0`,
            vendors: `SELECT COUNT(*)::int AS n FROM ${(0, budget_context_1.T)(schema, 'vendors')} WHERE COALESCE(is_deleted, 0) = 0`,
            cost_centers: `SELECT COUNT(*)::int AS n FROM ${(0, budget_context_1.T)(schema, 'asset_cost_centers')} WHERE COALESCE(is_deleted, 0) = 0`,
            projects: `SELECT COUNT(*)::int AS n FROM ${(0, budget_context_1.T)(schema, 'asset_project')} WHERE COALESCE(is_deleted, 0) = 0`,
            custom_fields: `SELECT COUNT(*)::int AS n FROM ${(0, budget_context_1.T)(schema, 'asset_fields')}
                       WHERE COALESCE(is_deleted, 0) = 0 AND is_custom_field = true`,
            assets: `SELECT (CASE WHEN EXISTS (SELECT 1 FROM ${(0, budget_context_1.T)(schema, 'stocks')} WHERE COALESCE(is_deleted, 0) = 0)
                              OR EXISTS (SELECT 1 FROM ${(0, budget_context_1.T)(schema, 'assets')} WHERE COALESCE(is_deleted, 0) = 0)
                            THEN 1 ELSE 0 END)::int AS n`,
        };
        const keys = Object.keys(q);
        const values = await Promise.all(keys.map((k) => this.dataSource
            .query(q[k])
            .then((rows) => Number(rows?.[0]?.n || 0))
            .catch((err) => {
            this.logger.warn(`setup-guide count "${k}" failed for ${schema}: ${err?.message}`);
            return 0;
        })));
        return keys.reduce((acc, k, i) => ({ ...acc, [k]: values[i] }), {});
    }
    async flags(schema) {
        try {
            const rows = await this.dataSource.query(`SELECT step_key, state FROM ${(0, budget_context_1.T)(schema, 'setup_guide_state')}`);
            return { ready: true, map: new Map(rows.map((r) => [String(r.step_key), String(r.state)])) };
        }
        catch (err) {
            this.logger.warn(`setup_guide_state not readable for ${schema}: ${err?.message}`);
            return { ready: false, map: new Map() };
        }
    }
    countFor(def, counts) {
        if (!def.counts?.length)
            return null;
        return Math.max(...def.counts.map((k) => counts[k] || 0));
    }
    async getStatus(ctx) {
        const [counts, flags] = await Promise.all([this.counts(ctx.schema), this.flags(ctx.schema)]);
        const canManage = setup_guide_steps_1.SETUP_MANAGER_ROLE_IDS.includes(ctx.roleId);
        const inUse = counts.assets > 0;
        const doneBy = new Map();
        for (const def of setup_guide_steps_1.SETUP_STEPS) {
            if (def.kind === 'create') {
                if ((this.countFor(def, counts) || 0) >= (def.min || 1))
                    doneBy.set(def.key, 'DATA');
            }
            else if (flags.map.get(def.key) === 'CONFIRMED') {
                doneBy.set(def.key, 'CONFIRMED');
            }
            else if (inUse) {
                doneBy.set(def.key, 'AUTO');
            }
        }
        const steps = setup_guide_steps_1.SETUP_STEPS.map((def) => {
            const by = doneBy.get(def.key) || null;
            const blocked = !by && def.requires && !doneBy.has(def.requires) ? def.requires : null;
            let state = 'TODO';
            if (by)
                state = 'DONE';
            else if (blocked)
                state = 'BLOCKED';
            else if (flags.map.get(def.key) === 'SKIPPED')
                state = 'SKIPPED';
            return {
                key: def.key,
                kind: def.kind,
                main: def.main,
                state,
                done_by: by,
                blocked_by: blocked,
                count: this.countFor(def, counts),
            };
        });
        const main = steps.filter((s) => s.main);
        const optional = steps.filter((s) => !s.main);
        const mainDone = main.filter((s) => s.state === 'DONE').length;
        const pendingMain = main.filter((s) => s.state !== 'DONE');
        const next = pendingMain.find((s) => s.state === 'TODO') ||
            pendingMain.find((s) => s.state === 'SKIPPED') ||
            null;
        const complete = pendingMain.length === 0;
        return {
            status: 200,
            data: {
                ready: flags.ready,
                can_manage: canManage,
                complete,
                welcome_pending: flags.ready &&
                    ctx.roleId === setup_guide_steps_1.SETUP_OWNER_ROLE_ID &&
                    !complete &&
                    !inUse &&
                    !flags.map.has(setup_guide_steps_1.WELCOME_KEY),
                main_total: main.length,
                main_done: mainDone,
                optional_total: optional.length,
                optional_done: optional.filter((s) => s.state === 'DONE').length,
                percent: main.length ? Math.round((mainDone / main.length) * 100) : 100,
                pending_main: pendingMain.map((s) => s.key),
                next_step: next?.key || null,
                steps,
            },
        };
    }
    assertManager(ctx) {
        if (!setup_guide_steps_1.SETUP_MANAGER_ROLE_IDS.includes(ctx.roleId)) {
            throw new common_1.ForbiddenException('Only a Super Admin or Admin can change the setup guide.');
        }
    }
    stepDef(stepKey) {
        const key = String(stepKey || '').trim();
        if (!setup_guide_steps_1.SETUP_STEP_KEYS.has(key))
            throw new common_1.BadRequestException('Unknown setup step.');
        return setup_guide_steps_1.SETUP_STEPS.find((s) => s.key === key);
    }
    async upsert(ctx, key, state) {
        await this.dataSource.query(`INSERT INTO ${(0, budget_context_1.T)(ctx.schema, 'setup_guide_state')} (step_key, state, updated_by, updated_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       ON CONFLICT (step_key)
       DO UPDATE SET state = EXCLUDED.state, updated_by = EXCLUDED.updated_by, updated_at = CURRENT_TIMESTAMP`, [key, state, ctx.userId]);
    }
    async skip(ctx, stepKey) {
        this.assertManager(ctx);
        const def = this.stepDef(stepKey);
        await this.upsert(ctx, def.key, 'SKIPPED');
        return this.getStatus(ctx);
    }
    async confirm(ctx, stepKey) {
        this.assertManager(ctx);
        const def = this.stepDef(stepKey);
        if (def.kind !== 'review') {
            throw new common_1.BadRequestException('This step is completed automatically once the record is added.');
        }
        await this.upsert(ctx, def.key, 'CONFIRMED');
        return this.getStatus(ctx);
    }
    async reopen(ctx, stepKey) {
        this.assertManager(ctx);
        const def = this.stepDef(stepKey);
        await this.dataSource.query(`DELETE FROM ${(0, budget_context_1.T)(ctx.schema, 'setup_guide_state')} WHERE step_key = $1`, [def.key]);
        return this.getStatus(ctx);
    }
    async dismissWelcome(ctx) {
        if (ctx.roleId !== setup_guide_steps_1.SETUP_OWNER_ROLE_ID)
            return this.getStatus(ctx);
        await this.upsert(ctx, setup_guide_steps_1.WELCOME_KEY, 'DISMISSED');
        return this.getStatus(ctx);
    }
};
exports.SetupGuideService = SetupGuideService;
exports.SetupGuideService = SetupGuideService = SetupGuideService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], SetupGuideService);
