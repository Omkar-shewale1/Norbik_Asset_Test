"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeCursor = encodeCursor;
exports.decodeCursor = decodeCursor;
exports.statusSortOrder = statusSortOrder;
exports.buildKeyset = buildKeyset;
exports.applyOffsetRaw = applyOffsetRaw;
exports.finalizePage = finalizePage;
exports.buildListMeta = buildListMeta;
exports.getCachedCount = getCachedCount;
function encodeCursor(payload) {
    if (!payload)
        return null;
    const json = JSON.stringify(payload);
    return Buffer.from(json, 'utf8').toString('base64url');
}
function decodeCursor(token) {
    if (!token)
        return null;
    try {
        const json = Buffer.from(token, 'base64url').toString('utf8');
        const parsed = JSON.parse(json);
        if (parsed && 'id' in parsed)
            return parsed;
        return null;
    }
    catch {
        return null;
    }
}
function normDir(order) {
    return String(order || '').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
}
function opposite(order) {
    return order === 'ASC' ? 'DESC' : 'ASC';
}
function statusSortOrder(expr, order) {
    return /\.is_active"?$/.test(expr) ? opposite(order) : order;
}
function timestampColumnType(qb, expr) {
    const m = /^"?([A-Za-z_]\w*)"?\."?([A-Za-z_]\w*)"?$/.exec((expr || '').trim());
    if (!m)
        return null;
    const alias = qb.expressionMap.aliases.find((a) => a.name === m[1]);
    if (!alias || !alias.hasMetadata)
        return null;
    const col = alias.metadata.columns.find((c) => c.propertyName === m[2] || c.databaseName === m[2]);
    if (!col)
        return null;
    if (col.type === Date)
        return 'timestamp';
    const t = String(col.type).toLowerCase();
    if (t === 'timestamptz' || t.includes('with time zone'))
        return 'timestamptz';
    return /timestamp|datetime/.test(t) ? 'timestamp' : null;
}
function cursorValueForSql(v) {
    if (typeof v !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(v)) {
        return v;
    }
    const d = new Date(v);
    if (Number.isNaN(d.getTime()))
        return v;
    const p = (n, w = 2) => String(n).padStart(w, '0');
    const off = -d.getTimezoneOffset();
    const sign = off >= 0 ? '+' : '-';
    const a = Math.abs(off);
    return (`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` +
        `T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}` +
        `${sign}${p(Math.floor(a / 60))}:${p(a % 60)}`);
}
function buildKeyset(opts) {
    const { qb, columnMap, sort, defaultSort, idColumn, idDbColumn, cursor, direction = 'next', paramPrefix = 'ks', predicate = 'where', timestampSort = false, } = opts;
    const requested = sort && sort.length > 0 ? sort[0] : defaultSort;
    const sortColumn = requested.column && columnMap[requested.column]
        ? requested.column
        : defaultSort.column;
    const sortDbColumn = columnMap[sortColumn];
    const requestedOrder = normDir(requested.order ?? defaultSort.order);
    const isPrev = direction === 'prev';
    const scanOrder = isPrev ? opposite(requestedOrder) : requestedOrder;
    const detectedTs = timestampSort
        ? null
        : timestampColumnType(qb, sortDbColumn);
    const isTimestamp = timestampSort || detectedTs !== null;
    const sortExpr = isTimestamp
        ? `date_trunc('milliseconds', ${sortDbColumn})`
        : sortDbColumn;
    const columnOrder = statusSortOrder(sortDbColumn, scanOrder);
    const nullsAfter = columnOrder === 'DESC';
    qb.orderBy(sortExpr, columnOrder, nullsAfter ? 'NULLS LAST' : 'NULLS FIRST').addOrderBy(idDbColumn, scanOrder);
    const decoded = decodeCursor(cursor);
    if (decoded) {
        const op = scanOrder === 'ASC' ? '>' : '<';
        const columnOp = columnOrder === 'ASC' ? '>' : '<';
        const vParam = `${paramPrefix}_v`;
        const idParam = `${paramPrefix}_id`;
        const vRef = timestampSort
            ? `date_trunc('milliseconds', :${vParam}::timestamptz)`
            : detectedTs
                ? `date_trunc('milliseconds', CAST(:${vParam} AS ${detectedTs}))`
                : `:${vParam}`;
        const add = (sql, params) => predicate === 'having'
            ? qb.andHaving(sql, params)
            : qb.andWhere(sql, params);
        if (decoded.v === null || decoded.v === undefined) {
            add(nullsAfter
                ? `(${sortExpr} IS NULL AND ${idDbColumn} ${op} :${idParam})`
                : `(${sortExpr} IS NOT NULL OR (${sortExpr} IS NULL AND ${idDbColumn} ${op} :${idParam}))`, { [idParam]: decoded.id });
        }
        else {
            add(`(${sortExpr} ${columnOp} ${vRef} OR (${sortExpr} = ${vRef} AND ${idDbColumn} ${op} :${idParam})${nullsAfter ? ` OR ${sortExpr} IS NULL` : ''})`, { [vParam]: cursorValueForSql(decoded.v), [idParam]: decoded.id });
        }
    }
    return { sortColumn, requestedOrder, reversed: isPrev };
}
function applyOffsetRaw(qb, page, limit) {
    const safePage = Math.max(1, Math.floor(page || 1));
    qb.offset((safePage - 1) * limit).limit(limit);
    return qb;
}
function finalizePage(opts) {
    const { limit, plan, idColumn, hadCursor } = opts;
    let rows = [...opts.rows];
    const hasExtra = rows.length > limit;
    if (hasExtra)
        rows.pop();
    if (plan.reversed)
        rows.reverse();
    const first = rows[0];
    const last = rows[rows.length - 1];
    const startCursor = first
        ? encodeCursor({ v: first[plan.sortColumn] ?? null, id: first[idColumn] })
        : null;
    const endCursor = last
        ? encodeCursor({ v: last[plan.sortColumn] ?? null, id: last[idColumn] })
        : null;
    let hasNextPage;
    let hasPrevPage;
    if (plan.reversed) {
        hasNextPage = true;
        hasPrevPage = hasExtra;
    }
    else {
        hasNextPage = hasExtra;
        hasPrevPage = hadCursor;
    }
    return { data: rows, startCursor, endCursor, hasNextPage, hasPrevPage };
}
function buildListMeta(input) {
    const { page, limit, total = null, currentPage = 1 } = input;
    const totalPages = total != null && limit > 0 ? Math.max(1, Math.ceil(total / limit)) : null;
    return {
        total,
        totalPages,
        currentPage,
        limit,
        count: page.data.length,
        hasNextPage: page.hasNextPage,
        hasPrevPage: page.hasPrevPage,
        startCursor: page.startCursor,
        endCursor: page.endCursor,
        nextCursor: page.hasNextPage ? page.endCursor : null,
        prevCursor: page.hasPrevPage ? page.startCursor : null,
    };
}
async function getCachedCount(redis, cacheKey, countFn, ttlSeconds = 5, knownTotal) {
    if (knownTotal !== undefined && knownTotal !== null) {
        const k = Number(knownTotal);
        if (!Number.isNaN(k))
            return k;
    }
    try {
        const cached = await redis.get(cacheKey);
        if (cached !== null && cached !== undefined) {
            const n = typeof cached === 'string' ? parseInt(cached, 10) : Number(cached);
            if (!Number.isNaN(n))
                return n;
        }
    }
    catch {
    }
    const total = await countFn();
    try {
        await redis.set(cacheKey, String(total), ttlSeconds);
    }
    catch {
    }
    return total;
}
