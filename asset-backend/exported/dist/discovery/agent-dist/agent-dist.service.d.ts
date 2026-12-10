import { AuditActor } from '../phase2.types';
import { PackageService } from '../software/package.service';
import { SoftwarePackage } from '../software/software.types';
export declare const AGENT_DIST_FILES: readonly ["AssetDiscoveryAgent.exe", "install-agent.ps1", "AssetDiscoveryAgent.msi", "deploy-agent.ps1"];
export type AgentDistFileName = (typeof AGENT_DIST_FILES)[number];
export interface AgentDistFile {
    name: AgentDistFileName;
    sizeBytes: number;
    sha256: string;
    modifiedAt: string;
}
export interface AgentDistInfo {
    available: boolean;
    dir: string;
    version: string | null;
    files: AgentDistFile[];
    hint: string | null;
}
export declare class AgentDistService {
    private readonly packages;
    private readonly logger;
    private readonly shaCache;
    static dir(): string;
    constructor(packages: PackageService);
    private sha256;
    private exeVersion;
    info(): Promise<AgentDistInfo>;
    filePath(name: string): Promise<{
        path: string;
        name: AgentDistFileName;
        sizeBytes: number;
        sha256: string;
    }>;
    registerPackage(schema: string, actor: AuditActor): Promise<SoftwarePackage>;
}
