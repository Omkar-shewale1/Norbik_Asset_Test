export declare const REQUIRED_PERMISSION = "required_permission";
export interface RequiredPermission {
    module: string;
    action: string;
    submodule?: string;
}
export declare const RequirePermission: (module: string, action: string, submodule?: string) => import("@nestjs/common").CustomDecorator<string>;
