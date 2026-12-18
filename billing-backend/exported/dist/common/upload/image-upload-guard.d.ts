export type ImageExt = 'png' | 'jpg' | 'gif' | 'webp';
export declare const IMAGE_CHECK_BYTES: number;
export declare function sniffImage(head: Buffer): ImageExt | null;
export declare function isSvgName(originalName?: unknown): boolean;
export declare function looksLikeSvg(head: Buffer): boolean;
export declare function checkImageBytes(head: Buffer, originalName?: unknown): ImageExt;
export declare function verifyUploadedImage(file: Express.Multer.File, maxBytes?: number): Promise<ImageExt>;
export interface DecodedImage {
    buffer: Buffer;
    ext: ImageExt;
}
export declare function decodeBase64Image(dataUrl: unknown, maxBytes?: number): DecodedImage;
