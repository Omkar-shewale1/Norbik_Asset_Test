import { DataSource, Repository } from 'typeorm';
import { AssetDepreciationViewEntity } from './entities/asset-depreciation-view.entity';
import { DepreciationExportDto, SerialDepreciationDto } from './dto/depreciation-serial.dto';
import { RedisService } from 'src/common/redis/redis.service';
import { User } from 'src/organizational-profile/entity/organizational-user.entity';
import { SpecialPermissionsMaster } from 'src/organizational-profile/entity/policy-builder/special-permission-master';
import { PolicyAttribute } from 'src/organizational-profile/entity/policy-builder/policy-attribute.entity';
export declare class DepreciationViewService {
    private readonly dataSource;
    private readonly redis;
    private readonly userRepo;
    private readonly specialPermissionRepo;
    private readonly policyAttrRepo;
    private pendingRefresh;
    private refreshInFlight;
    private readonly DEBOUNCE_MS;
    constructor(dataSource: DataSource, redis: RedisService, userRepo: Repository<User>, specialPermissionRepo: Repository<SpecialPermissionsMaster>, policyAttrRepo: Repository<PolicyAttribute>);
    private resolveSchema;
    scheduleRefresh(organizationId: number): Promise<void>;
    forceRefreshNow(organizationId: number): Promise<void>;
    private runRefresh;
}
export declare class AssetDepreciationService {
    private readonly dataSource;
    private readonly redis;
    private readonly depView;
    private readonly specialPermissionRepo;
    private readonly policyAttrRepo;
    constructor(dataSource: DataSource, redis: RedisService, depView: Repository<AssetDepreciationViewEntity>, specialPermissionRepo: Repository<SpecialPermissionsMaster>, policyAttrRepo: Repository<PolicyAttribute>);
    getAllSerials(payload: {
        limit?: number;
        pagination?: {
            limit?: number;
        };
        search?: string;
        sortField?: string;
        sortOrder?: 'ASC' | 'DESC';
        filters?: Record<string, any[]> | Array<{
            column: string;
            values: any[];
        }>;
        cursor?: any;
        direction?: 'next' | 'prev';
        page?: number;
        jumpToLast?: boolean;
        isLastPageMode?: boolean;
    }, userId: number, branchIds: number[], schema: string): Promise<{
        success: boolean;
        message: string;
        data: SerialDepreciationDto[];
        meta: any;
    }>;
    getSerialById(serialId: number, branchIds?: number[], userId?: number, schema?: string): Promise<SerialDepreciationDto>;
    private resolveSerialDisplayNames;
    private currentFyLabel;
    getBlockAssets(fy: string, blockIds: number[], expandBlockIds: number[], actType: 'it' | 'company', search: string, userId: number, branchIds: number[], schema: string): Promise<any[]>;
    exportDepreciationExcel(dto: DepreciationExportDto, userId: number, branchIds: number[], schema: string): Promise<Buffer>;
    exportBlockReportExcel(fy: string, blockIds: number[], actType: 'it' | 'company', search: string, userId: number, branchIds: number[], schema: string): Promise<Buffer>;
    getUserByPublicID(public_user_id: number): Promise<number>;
    private resolveSelfAccess;
}
