import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly logger;
    server: Server;
    private userSocketMap;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    registerUser(client: Socket): void;
    emitToUser(userId: number, payload: any, orgId?: number): void;
}
