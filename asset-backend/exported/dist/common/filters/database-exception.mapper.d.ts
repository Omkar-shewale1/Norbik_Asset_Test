export interface MappedDbError {
    statusCode: number;
    error: string;
    message: string;
    detailForLog?: string;
}
export declare function mapDatabaseException(exception: unknown): MappedDbError | null;
