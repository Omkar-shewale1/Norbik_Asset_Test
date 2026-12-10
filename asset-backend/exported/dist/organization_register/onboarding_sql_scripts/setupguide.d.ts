import { DataSource } from 'typeorm';
export declare class SetupGuideScript {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    createSetupGuideTable(schemaName: string): Promise<void>;
}
