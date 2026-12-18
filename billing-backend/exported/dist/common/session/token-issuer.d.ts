export interface TokenSessionContext {
    sessionId?: string;
}
export declare function issueTokens(user: any, ctx?: TokenSessionContext): Promise<{
    accessToken: string;
    refreshToken: string;
}>;
