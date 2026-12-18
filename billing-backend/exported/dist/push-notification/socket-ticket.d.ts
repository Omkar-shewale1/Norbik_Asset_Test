export declare const SOCKET_TICKET_ISSUER = "asset";
export declare const SOCKET_TICKET_AUDIENCE = "bell-socket";
export interface VerifiedSocketTicket {
    systemUserId: number;
    tenantUserId: number;
    organizationId: number;
    sessionId: string;
}
export declare function verifySocketTicket(token: unknown): Promise<VerifiedSocketTicket | null>;
