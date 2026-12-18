import { NestInterceptor, Type } from '@nestjs/common';
import { UploadKind } from './tenant-uploads';
export declare function getTempUploadDir(): string;
export declare function tempDiskStorage(): import("multer").StorageEngine;
export interface TenantFileOptions {
    prefix?: string;
    allowedKinds?: UploadKind[];
    allowedExtensions?: string[];
    noLeadingSlash?: boolean;
    maxBytes?: number;
    root?: string;
}
export declare function TenantFileInterceptor(options: TenantFileOptions): Type<NestInterceptor>;
