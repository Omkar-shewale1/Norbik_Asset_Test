import { NextFunction, Request, Response } from 'express';
export declare function correlationIdMiddleware(): (req: Request & {
    correlationId?: string;
}, res: Response, next: NextFunction) => void;
