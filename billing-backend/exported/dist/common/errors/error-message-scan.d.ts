export interface ErrorMessageUse {
    key: string;
    line: number;
}
export declare function scanRawErrorMessages(srcDir: string): ErrorMessageUse[];
