import { Response } from 'express';
import { AssetDepreciationService } from './asset-depreciation.service';
import { BlockExpandRequestDto, DepreciationExportDto, GetSerialDto, SerialDepreciationDto } from './dto/depreciation-serial.dto';
import { ListViewDto } from 'src/common/listviewDTO/list-view.dto';
export declare class AssetDepreciationController {
    private readonly service;
    constructor(service: AssetDepreciationService);
    getAllSerials(dto: ListViewDto, req: any): Promise<{
        success: boolean;
        message: string;
        data: SerialDepreciationDto[];
        meta: any;
    } | {
        success: boolean;
        message: string;
        error: string;
    }>;
    getSerialById(body: GetSerialDto, req: any): Promise<SerialDepreciationDto>;
    getBlockAssets(dto: BlockExpandRequestDto, req: any): Promise<any[]>;
    exportDepreciationExcel(res: Response, dto: DepreciationExportDto, req: any): Promise<void>;
    exportBlockReport(res: Response, dto: BlockExpandRequestDto, req: any): Promise<void>;
}
