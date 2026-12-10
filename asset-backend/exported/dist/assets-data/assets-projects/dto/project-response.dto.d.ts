export declare class ProjectResponseDto {
    project_id: number;
    project_code?: string | null;
    project_name: string;
    contact_person?: string | null;
    project_email?: string | null;
    department_id?: number | null;
    department_name?: string | null;
    is_active: number;
    created_at: Date;
}
export declare class ProjectListItemDto extends ProjectResponseDto {
    asset_count: number;
}
export declare class ProjectDropdownItemDto {
    project_id: number;
    project_name: string;
    project_code?: string | null;
}
export declare class GenerateProjectCodeResponseDto {
    success: boolean;
    code: string;
}
export declare class DeleteProjectResultItemDto {
    project_id: number;
    message: string;
}
export declare class DeleteProjectsResponseDto {
    status: number;
    success: boolean;
    message: string;
    data: {
        deleted: DeleteProjectResultItemDto[];
        failed: DeleteProjectResultItemDto[];
    };
}
