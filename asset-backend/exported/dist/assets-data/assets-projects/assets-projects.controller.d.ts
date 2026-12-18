import { Request, Response } from 'express';
import { ApiResponseDto } from 'src/common/dto/api-response.dto';
import { BulkSelectionDto } from 'src/common/dto/bulk-selection.dto';
import { ListViewDto } from 'src/common/listviewDTO/list-view.dto';
import { AssetsProjectsService } from './assets-projects.service';
import { BulkCreateProjectItemDto } from './dto/bulk-create-projects.dto';
import { CreateProjectDto } from './dto/create-new-project.dto';
import { GetProjectByIdDto } from './dto/get-project-by-id.dto';
import { GetProjectsDropdownDto } from './dto/get-projects-dropdown.dto';
import { GenerateProjectCodeResponseDto, ProjectDropdownItemDto } from './dto/project-response.dto';
import { UpdateProjectDto } from './dto/update-assets-project.dto';
export declare class AssetsProjectsController {
    private readonly assetsProjectsService;
    constructor(assetsProjectsService: AssetsProjectsService);
    getAllProjects(dto: ListViewDto, req: any): Promise<import("src/common/dto/api-response.dto").PaginatedResponseDto<import("./dto/project-response.dto").ProjectListItemDto> | {
        success: boolean;
        message: string;
        error: string;
    }>;
    getProjectsDropdown(query: GetProjectsDropdownDto): Promise<ApiResponseDto<ProjectDropdownItemDto[]>>;
    generateProjectCode(): Promise<GenerateProjectCodeResponseDto>;
    createProject(body: CreateProjectDto, req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    getProjectById(body: GetProjectByIdDto, res: Response): Promise<Response<any, Record<string, any>>>;
    updateProject(body: UpdateProjectDto, req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
    deleteProjects(dto: BulkSelectionDto, res: Response, req: any): Promise<Response<any, Record<string, any>>>;
    activateProjects(dto: BulkSelectionDto, res: Response, req: any): Promise<Response<any, Record<string, any>>>;
    deactivateProjects(dto: BulkSelectionDto, res: Response, req: any): Promise<Response<any, Record<string, any>>>;
    downloadProjectTemplate(req: Request, res: Response): Promise<void>;
    bulkCreateProjects(dtos: BulkCreateProjectItemDto[], req: any): Promise<import("src/common/dto/api-response.dto").BulkCreateResponseDto<Record<string, any>>>;
    exportProjectsToExcel(res: Response, dto: ListViewDto): Promise<void>;
}
