export declare const toSafeUploadsRelative: (stored: unknown) => string | null;
export declare const isSafeIconValue: (value: unknown) => boolean;
export interface DeleteIconOptions {
    orgId?: unknown;
    root?: string;
}
export declare const deleteFileIfExists: (filePath: string, opts?: DeleteIconOptions) => Promise<void>;
