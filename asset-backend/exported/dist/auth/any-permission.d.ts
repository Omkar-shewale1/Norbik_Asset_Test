export declare const REQUIRED_ANY_PERMISSION = "required_any_permission";
export type PermissionRule = {
    kind: 'action';
    module: string;
    action: string;
    submodule?: string;
} | {
    kind: 'special';
    submodule: string;
    attrKey: string;
};
export declare const actionRule: (module: string, action: string, submodule?: string) => PermissionRule;
export declare const specialRule: (submodule: string, attrKey: string) => PermissionRule;
export declare const RequireAnyPermission: (...rules: PermissionRule[]) => import("@nestjs/common").CustomDecorator<string>;
