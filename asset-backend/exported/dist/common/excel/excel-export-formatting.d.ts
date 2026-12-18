interface ExportCellStyle {
    horizontalAlignment: 'center';
    verticalAlignment: 'center';
    wrapText: boolean;
    indent: number;
    border: string;
    borderColor: string;
    bold?: boolean;
}
interface ExportCell {
    rowNumber(): number;
    style(style: ExportCellStyle): unknown;
}
interface ExportRange {
    forEach(callback: (cell: ExportCell) => void): unknown;
}
interface ExportSheet {
    usedRange(): ExportRange | undefined;
    row(rowNumber: number): {
        height(height: number): unknown;
    };
}
export declare function formatExcelTable(sheet: ExportSheet, headerRow?: number): void;
export {};
