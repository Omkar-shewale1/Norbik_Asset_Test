"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pct = exports.num = void 0;
exports.searchText = searchText;
exports.filterValues = filterValues;
exports.paginate = paginate;
function searchText(input) {
    const fromSearch = (input?.search || [])
        .flatMap((s) => s?.values || [])
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
    if (fromSearch)
        return fromSearch;
    if (typeof input?.q === 'string' && input.q.trim())
        return input.q.trim().toLowerCase();
    if (typeof input?.searchQuery === 'string' && input.searchQuery.trim())
        return input.searchQuery.trim().toLowerCase();
    return '';
}
function filterValues(input, column) {
    const rawFilters = input?.filters;
    let filtersList = [];
    if (Array.isArray(rawFilters)) {
        filtersList = rawFilters;
    }
    else if (rawFilters && typeof rawFilters === 'object') {
        if (Array.isArray(rawFilters.filters)) {
            filtersList = rawFilters.filters;
        }
        else {
            filtersList = Object.entries(rawFilters).map(([col, val]) => ({
                column: col,
                values: Array.isArray(val) ? val : [val],
            }));
        }
    }
    const f = filtersList.find((x) => x?.column === column);
    return (f?.values || [])
        .map((v) => String(v))
        .filter((v) => v !== '' && v.toLowerCase() !== 'all' && v !== 'NaN');
}
function paginate(rows, input, defaultSort, sortable) {
    const s = (input?.sort || []).find((x) => x?.column && sortable.includes(x.column));
    const column = s?.column || defaultSort.column;
    const requested = String(s?.order || defaultSort.order).toUpperCase() === 'DESC' ? -1 : 1;
    const dir = column === 'is_active' ? -requested : requested;
    const sorted = [...rows].sort((a, b) => {
        const av = a[column];
        const bv = b[column];
        if (av === bv)
            return 0;
        if (av === null || av === undefined)
            return 1;
        if (bv === null || bv === undefined)
            return -1;
        if (typeof av === 'number' && typeof bv === 'number')
            return (av - bv) * dir;
        if (av instanceof Date && bv instanceof Date)
            return (av.getTime() - bv.getTime()) * dir;
        return String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' }) * dir;
    });
    const limit = input?.all
        ? Math.max(rows.length, 1)
        : Math.min(Math.max(Number(input?.pagination?.limit || input?.limit || 10), 1), 500);
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    let page = 1;
    if (input?.jumpToLast)
        page = totalPages;
    else if (input?.page && Number(input.page) > 0)
        page = Number(input.page);
    else if (typeof input?.cursor === 'string') {
        if (/^p:\d+$/.test(input.cursor)) {
            const cur = Number(input.cursor.slice(2));
            page = input.direction === 'prev' ? cur - 1 : cur + 1;
        }
        else {
            try {
                const decoded = JSON.parse(Buffer.from(input.cursor, 'base64').toString('utf8'));
                if (decoded?.page) {
                    page = input.direction === 'prev' ? decoded.page - 1 : decoded.page + 1;
                }
            }
            catch {
            }
        }
    }
    page = Math.min(Math.max(page, 1), totalPages);
    const data = sorted.slice((page - 1) * limit, page * limit);
    const token = Buffer.from(JSON.stringify({ page, ts: Date.now() })).toString('base64');
    const meta = {
        total,
        totalPages,
        currentPage: page,
        limit,
        count: data.length,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        startCursor: token,
        endCursor: token,
        nextCursor: page < totalPages ? token : null,
        prevCursor: page > 1 ? token : null,
    };
    return { data, meta };
}
const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
};
exports.num = num;
const pct = (part, whole) => whole > 0 ? Math.round((part / whole) * 10000) / 100 : null;
exports.pct = pct;
