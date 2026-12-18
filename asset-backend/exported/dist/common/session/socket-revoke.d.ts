export interface SocketRevokeTarget {
    sessionId?: string | null;
    systemUserId?: number | string | null;
    exceptSessionId?: string | null;
}
export declare function revokeSockets(target: SocketRevokeTarget): void;
