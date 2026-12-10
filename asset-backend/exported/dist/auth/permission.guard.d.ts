import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PolicyBuilderService } from 'src/organizational-profile/policy-builder.service';
export declare class PermissionGuard implements CanActivate {
    private readonly reflector;
    private readonly policyBuilderService;
    constructor(reflector: Reflector, policyBuilderService: PolicyBuilderService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
