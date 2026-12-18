import { PushNotificationGateway } from './push-notification.gateway';
export declare class SocketAdminController {
    private readonly gateway;
    constructor(gateway: PushNotificationGateway);
    disconnect(body: {
        sessionId?: string;
        systemUserId?: number | string;
        exceptSessionId?: string;
    }): Promise<{
        disconnected: number;
    }>;
}
