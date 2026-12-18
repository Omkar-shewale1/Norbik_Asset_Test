export interface BillingRoute {
    key: string;
    verb: string;
    url: string;
    guards: string[];
}
export declare function scanBillingRoutes(srcDir: string): BillingRoute[];
