import { Request } from 'express';
import { DataSource } from 'typeorm';
import { SetupGuideService } from './setup-guide.service';
export declare class SetupGuideController {
    private readonly service;
    private readonly dataSource;
    constructor(service: SetupGuideService, dataSource: DataSource);
    private ctx;
    status(req: Request): Promise<{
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
            steps: import("./setup-guide.service").SetupStepStatus[];
        };
    }>;
    skip(req: Request, body: {
        step_key: string;
    }): Promise<{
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
            steps: import("./setup-guide.service").SetupStepStatus[];
        };
    }>;
    confirm(req: Request, body: {
        step_key: string;
    }): Promise<{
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
            steps: import("./setup-guide.service").SetupStepStatus[];
        };
    }>;
    reopen(req: Request, body: {
        step_key: string;
    }): Promise<{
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
            steps: import("./setup-guide.service").SetupStepStatus[];
        };
    }>;
    dismissWelcome(req: Request): Promise<{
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
            steps: import("./setup-guide.service").SetupStepStatus[];
        };
    }>;
}
