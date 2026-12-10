import { Request, Response } from 'express';
import { RequestContextService } from 'src/common/context/request-context.service';
import { AuditService } from '../audit/audit.service';
import { AgentDistService } from './agent-dist.service';
export declare class AgentDistController {
    private readonly dist;
    private readonly audit;
    private readonly requestContext;
    constructor(dist: AgentDistService, audit: AuditService, requestContext: RequestContextService);
    private resolveSchema;
    info(): Promise<{
        available: boolean;
        dir: string;
        version: string | null;
        files: import("./agent-dist.service").AgentDistFile[];
        hint: string | null;
        status: boolean;
    }>;
    download(name: string, res: Response): Promise<void>;
    registerPackage(req: Request): Promise<{
        status: boolean;
        package: import("../software/software.types").SoftwarePackage;
        message: string;
    }>;
}
