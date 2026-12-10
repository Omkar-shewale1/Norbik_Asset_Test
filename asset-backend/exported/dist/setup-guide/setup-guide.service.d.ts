import { DataSource } from 'typeorm';
import { BudgetContext } from 'src/it-budget/common/budget-context';
export type SetupStepState = 'DONE' | 'TODO' | 'SKIPPED' | 'BLOCKED';
export interface SetupStepStatus {
    key: string;
    kind: 'create' | 'review';
    main: boolean;
    state: SetupStepState;
    done_by: 'DATA' | 'CONFIRMED' | 'AUTO' | null;
    blocked_by: string | null;
    count: number | null;
}
export declare class SetupGuideService {
    private readonly dataSource;
    private readonly logger;
    constructor(dataSource: DataSource);
    private counts;
    private flags;
    private countFor;
    getStatus(ctx: BudgetContext): Promise<{
        status: number;
        data: {
            ready: boolean;
            can_manage: boolean;
            complete: boolean;
            welcome_pending: boolean;
            main_total: number;
            main_done: number;
            optional_total: number;
            optional_done: number;
            percent: number;
            pending_main: string[];
            next_step: string;
            steps: SetupStepStatus[];
        };
    }>;
    private assertManager;
    private stepDef;
    private upsert;
    skip(ctx: BudgetContext, stepKey: any): Promise<{
        status: number;
        data: {
            ready: boolean;
            can_manage: boolean;
            complete: boolean;
            welcome_pending: boolean;
            main_total: number;
            main_done: number;
            optional_total: number;
            optional_done: number;
            percent: number;
            pending_main: string[];
            next_step: string;
            steps: SetupStepStatus[];
        };
    }>;
    confirm(ctx: BudgetContext, stepKey: any): Promise<{
        status: number;
        data: {
            ready: boolean;
            can_manage: boolean;
            complete: boolean;
            welcome_pending: boolean;
            main_total: number;
            main_done: number;
            optional_total: number;
            optional_done: number;
            percent: number;
            pending_main: string[];
            next_step: string;
            steps: SetupStepStatus[];
        };
    }>;
    reopen(ctx: BudgetContext, stepKey: any): Promise<{
        status: number;
        data: {
            ready: boolean;
            can_manage: boolean;
            complete: boolean;
            welcome_pending: boolean;
            main_total: number;
            main_done: number;
            optional_total: number;
            optional_done: number;
            percent: number;
            pending_main: string[];
            next_step: string;
            steps: SetupStepStatus[];
        };
    }>;
    dismissWelcome(ctx: BudgetContext): Promise<{
        status: number;
        data: {
            ready: boolean;
            can_manage: boolean;
            complete: boolean;
            welcome_pending: boolean;
            main_total: number;
            main_done: number;
            optional_total: number;
            optional_done: number;
            percent: number;
            pending_main: string[];
            next_step: string;
            steps: SetupStepStatus[];
        };
    }>;
}
