import { ValidationPipe } from '@nestjs/common';
export declare function IsOptionalDateOnly(): <TFunction extends Function, Y>(target: TFunction | object, propertyKey?: string | symbol, descriptor?: TypedPropertyDescriptor<Y>) => void;
export declare const reportValidationPipe: ValidationPipe;
