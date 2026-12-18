import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class PushNotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    static roomFor(userId: string | number, organizationId?: string | number | null): string;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    disconnectSession(sessionId: string): Promise<number>;
    disconnectAccount(systemUserId: number, exceptSessionId?: string): Promise<number>;
    emitToUser(userId: string | number, payload: any, organizationId?: string | number | null): void;
}
