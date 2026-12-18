export declare const SOCKET_TICKET_ISSUER = "asset";
export declare const SOCKET_TICKET_AUDIENCE = "bell-socket";
export declare const SOCKET_TICKET_TTL_SEC = 60;
export interface SocketTicketIdentity {
    systemUserId: number;
    tenantUserId: number;
    organizationId: number;
    sessionId: string;
}
export declare function signSocketTicket(identity: SocketTicketIdentity): Promise<string | null>;
