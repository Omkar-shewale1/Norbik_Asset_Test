export interface RefreshHashes {
    current?: string;
    previous?: string;
    rotatedAt?: number;
}
export declare function hashRefreshToken(token: string): string;
export declare function parseRefreshHashes(value?: string | null): RefreshHashes;
export declare function serialiseRefreshHashes(h: RefreshHashes): string;
