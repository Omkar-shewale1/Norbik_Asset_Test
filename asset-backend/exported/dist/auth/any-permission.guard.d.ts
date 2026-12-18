import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { PolicyBuilderService } from 'src/organizational-profile/policy-builder.service';
export declare class AnyPermissionGuard implements CanActivate {
    private readonly reflector;
    private readonly policyBuilderService;
    private readonly dataSource;
    constructor(reflector: Reflector, policyBuilderService: PolicyBuilderService, dataSource: DataSource);
    canActivate(context: ExecutionContext): Promise<boolean>;
    private hasAction;
    private hasSpecial;
}
