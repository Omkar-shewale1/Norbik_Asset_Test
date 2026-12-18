export type SecurityEventType = 'AUTH_LOGIN_FAILED' | 'AUTH_ACCOUNT_LOCKED' | 'AUTH_OTP_FAILED' | 'AUTH_OTP_LOCKED' | 'AUTH_REFRESH_REUSE' | 'ACCESS_DENIED_403' | 'INVALID_INTERNAL_API_KEY';
export type SecuritySeverity = 'info' | 'warn' | 'critical';
export interface SecurityLogDetails {
    ip?: string;
    userId?: string | number;
    orgId?: string | number;
    route?: string;
    method?: string;
    status?: number;
    reason?: string;
    [key: string]: unknown;
}
export declare function resetWebhookCooldownsForTest(): void;
export declare function redactEmail(email?: string | null): string;
export declare function sanitizeLogDetails(details?: SecurityLogDetails): Record<string, unknown>;
export declare class SecurityLogger {
    static log(service: 'asset-backend' | 'billing-backend', event: SecurityEventType, severity: SecuritySeverity, details?: SecurityLogDetails): Record<string, unknown>;
}
