import { NextFunction, Request, Response } from 'express';
export declare function errorResponseGuardMiddleware(): (req: Request & {
    correlationId?: string;
}, res: Response, next: NextFunction) => void;
