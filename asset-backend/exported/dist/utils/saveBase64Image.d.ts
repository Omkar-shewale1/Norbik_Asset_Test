export interface SaveIconOptions {
    orgId?: unknown;
    root?: string;
}
export declare const saveBase64Image: (base64: string, categoryName: string, opts?: SaveIconOptions) => Promise<string>;
export declare const saveBase64ImageSubcategory: (base64: string, categoryName: string, opts?: SaveIconOptions) => Promise<string>;
