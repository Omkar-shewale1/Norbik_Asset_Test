"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatExcelTable = formatExcelTable;
function formatExcelTable(sheet, headerRow = 1) {
    const range = sheet.usedRange();
    if (!range)
        return;
    range.forEach((cell) => {
        const rowNumber = cell.rowNumber();
        if (rowNumber < headerRow)
            return;
        const isHeader = rowNumber === headerRow;
        cell.style({
            horizontalAlignment: 'center',
            verticalAlignment: 'center',
            wrapText: true,
            indent: 0,
            border: 'thin',
            borderColor: 'D9E2F3',
            ...(isHeader ? { bold: true } : {}),
        });
    });
    sheet.row(headerRow).height(24);
}
