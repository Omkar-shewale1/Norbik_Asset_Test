export declare function getStaffOrgIds(): number[];
export declare function isStaffOrg(orgId: unknown): boolean;
export declare function getCallerOrgId(req: any): number | null;
export declare function canAccessOrg(callerOrgId: number | null | undefined, resourceOrgId: unknown): boolean;
