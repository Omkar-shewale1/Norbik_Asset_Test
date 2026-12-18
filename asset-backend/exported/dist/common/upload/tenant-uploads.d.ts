export type UploadKind = 'images' | 'documents' | 'other';
export declare const UPLOAD_KINDS: readonly UploadKind[];
export declare function getUploadsRoot(): string;
export declare function isValidOrgId(value: unknown): boolean;
export declare function getVerifiedOrgId(req: {
    authContext?: {
        organizationId?: unknown;
    };
}): number;
export interface DetectedUpload {
    kind: UploadKind;
    ext: string;
}
export interface DetectedUploadDetailed extends DetectedUpload {
    verified: boolean;
}
export declare const DETECT_BYTES: number;
export declare function safeExtension(originalName?: string): string | null;
export declare function isSvgName(originalName?: unknown): boolean;
export declare function isActiveSvg(text: string): boolean;
export declare function detectUploadDetailed(head: Buffer, declaredName?: string): DetectedUploadDetailed;
export declare function detectUpload(head: Buffer, declaredName?: string): DetectedUpload;
export declare function buildStoredName(prefix: string | undefined, ext: string): string;
export declare function getTenantDir(orgId: number | string, kind: UploadKind, root?: string): string;
export interface SaveOptions {
    orgId: number | string;
    prefix?: string;
    originalName?: string;
    maxBytes?: number;
    allowedKinds?: UploadKind[];
    allowedExtensions?: string[];
    root?: string;
}
export interface SavedUpload {
    storedPath: string;
    absolutePath: string;
    kind: UploadKind;
    size: number;
    ext: string;
}
export declare function saveTenantBuffer(buffer: Buffer, opts: SaveOptions): Promise<SavedUpload>;
export declare function saveTenantFileFromDisk(tempPath: string, opts: SaveOptions): Promise<SavedUpload>;
export interface ResolveOptions {
    orgId?: number | string;
    root?: string;
}
export declare function resolveStoredPath(storedPath: unknown, opts?: ResolveOptions): string | null;
export declare function deleteStoredFile(storedPath: unknown, opts?: ResolveOptions): Promise<boolean>;
