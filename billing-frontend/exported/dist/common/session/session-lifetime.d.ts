export declare const DEFAULT_SESSION_ABSOLUTE_MAX = "12h";
export declare const DEFAULT_SESSION_ABSOLUTE_MAX_REMEMBER = "7d";
export declare const REFRESH_GRACE_MS = 60000;
export declare function parseDurationMs(value: string | undefined | null): number | null;
export declare function sessionMaxAgeMs(rememberMe: boolean): number;
export declare function isSessionPastAbsoluteMax(loginAt: Date | string | number | null | undefined, rememberMe: boolean | null | undefined, now?: number): boolean;
export type RefreshClassification = 'current' | 'grace' | 'reuse' | 'legacy';
export interface StoredRefreshHashes {
    current?: string;
    previous?: string;
    rotatedAt?: number;
}
export declare function classifyRefresh(stored: StoredRefreshHashes, presentedHash: string, now?: number, graceMs?: number): RefreshClassification;
