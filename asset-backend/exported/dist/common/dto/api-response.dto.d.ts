export declare class ApiResponseDto<T = unknown> {
    success: boolean;
    message: string;
    data?: T | null;
    status?: number;
    error?: unknown;
}
export declare class PaginatedResponseDto<T = unknown> {
    success: boolean;
    message: string;
    data: T[];
    meta: Record<string, any>;
}
export declare class BulkStatusItemDto {
    id: number;
    status: 'success' | 'failed';
    message?: string;
    name?: string;
}
export declare class BulkStatusResponseDto {
    success: boolean;
    message: string;
    details: BulkStatusItemDto[];
}
export declare class BulkCreateDataDto<T = Record<string, any>> {
    created_count: number;
    created_records: T[];
    error_records: Array<Record<string, any>>;
}
export declare class BulkCreateResponseDto<T = Record<string, any>> {
    status: number;
    message: string;
    data: BulkCreateDataDto<T>;
}
