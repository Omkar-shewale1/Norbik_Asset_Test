export interface RouteInfo {
    key: string;
    verb: string;
    path: string;
    isPublic: boolean;
    guards: string;
}
export declare function scanRoutesWithoutPermission(srcDir: string): RouteInfo[];
