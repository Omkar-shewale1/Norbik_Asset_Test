export type SetupStepKind = 'create' | 'review';
export type SetupCountKey = 'branches' | 'users' | 'vendors' | 'cost_centers' | 'projects' | 'custom_fields' | 'assets';
export interface SetupStepDef {
    key: string;
    kind: SetupStepKind;
    main: boolean;
    requires?: string;
    counts?: SetupCountKey[];
    min?: number;
}
export declare const SETUP_STEPS: SetupStepDef[];
export declare const SETUP_STEP_KEYS: Set<string>;
export declare const WELCOME_KEY = "__welcome";
export declare const SETUP_MANAGER_ROLE_IDS: number[];
export declare const SETUP_OWNER_ROLE_ID = 1;
