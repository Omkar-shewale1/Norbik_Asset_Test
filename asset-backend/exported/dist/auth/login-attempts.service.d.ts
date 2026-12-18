import { RedisService } from '../common/redis/redis.service';
export declare class LoginAttemptsService {
    private readonly redis;
    private readonly logger;
    constructor(redis: RedisService);
    private normalize;
    private failKey;
    private cooldownKey;
    private lockKey;
    assertNotLocked(identifier: string): Promise<void>;
    recordFailure(identifier: string): Promise<number>;
    clear(identifier: string): Promise<void>;
}
