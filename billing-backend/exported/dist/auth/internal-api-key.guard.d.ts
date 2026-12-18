import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class InternalApiKeyGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
