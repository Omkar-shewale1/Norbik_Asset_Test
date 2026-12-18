export declare const APP_ID = "billing";
export interface SessionClaims {
    userId: number;
    organizationSchema: string;
    orgId?: number;
    sid?: string;
    app?: string;
    iat?: number;
    exp?: number;
    expired?: boolean;
}
export declare function readAccessClaims(token: string, opts?: {
    allowExpired?: boolean;
}): Promise<SessionClaims | null>;
export type RefreshReadResult = {
    status: 'ok';
    claims: SessionClaims;
} | {
    status: 'expired';
} | {
    status: 'invalid';
};
export declare function readRefreshClaims(token: string): Promise<RefreshReadResult>;
export type BindingResult = {
    ok: true;
    claims: SessionClaims;
} | {
    ok: false;
    reason: string;
};
export declare function checkCookieBinding(cookies: Record<string, string | undefined>, claims: SessionClaims | null, expectedApp?: string): BindingResult;
export declare const isBindingEnforced: () => boolean;
