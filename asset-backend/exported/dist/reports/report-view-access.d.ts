import { PolicyBuilderService } from 'src/organizational-profile/policy-builder.service';
export declare const CATEGORY_TRACING_SUBMODULE: Record<string, string>;
export declare const SERIAL_REPORT_SUBMODULE: Record<string, string>;
export declare function assertReportView(policyBuilder: PolicyBuilderService, req: any, moduleName: string, submoduleName: string | undefined, action?: string): Promise<void>;
