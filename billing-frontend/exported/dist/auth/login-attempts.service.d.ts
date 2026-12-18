import { OnModuleDestroy } from '@nestjs/common';
export declare const OTP_MAX_WRONG_ATTEMPTS = 5;
export declare class LoginAttemptsService implements OnModuleDestroy {
    private readonly logger;
    private redis;
    private redisHealthy;
    private readonly memoryStore;
    constructor();
    onModuleDestroy(): Promise<void>;
    private normalize;
    private memGet;
    assertNotLocked(identifier: string): Promise<void>;
    recordFailure(identifier: string): Promise<number>;
    recordOtpFailure(userId: number | string): Promise<number>;
    clearOtpFailures(userId: number | string): Promise<void>;
    clear(identifier: string): Promise<void>;
}
