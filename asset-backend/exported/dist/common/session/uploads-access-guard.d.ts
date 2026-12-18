import type { NextFunction, Request, Response } from 'express';
export interface UploadsSessionClaims {
    orgId?: number;
    expired?: boolean;
}
export type UploadsAccessDecision = {
    allowed: true;
} | {
    allowed: false;
    status: 401 | 403;
    message: string;
};
export declare function normalizeUploadsPath(rawPath: string): string | null;
export declare function checkUploadsAccess(requestPath: string, sessionBindingFailure: unknown, claims: UploadsSessionClaims | undefined): UploadsAccessDecision;
export declare function uploadsAccessMiddleware(): (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
