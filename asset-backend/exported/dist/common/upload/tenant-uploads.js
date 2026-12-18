"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DETECT_BYTES = exports.UPLOAD_KINDS = void 0;
exports.getUploadsRoot = getUploadsRoot;
exports.isValidOrgId = isValidOrgId;
exports.getVerifiedOrgId = getVerifiedOrgId;
exports.safeExtension = safeExtension;
exports.isSvgName = isSvgName;
exports.isActiveSvg = isActiveSvg;
exports.detectUploadDetailed = detectUploadDetailed;
exports.detectUpload = detectUpload;
exports.buildStoredName = buildStoredName;
exports.getTenantDir = getTenantDir;
exports.saveTenantBuffer = saveTenantBuffer;
exports.saveTenantFileFromDisk = saveTenantFileFromDisk;
exports.resolveStoredPath = resolveStoredPath;
exports.deleteStoredFile = deleteStoredFile;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const zlib = __importStar(require("zlib"));
exports.UPLOAD_KINDS = ['images', 'documents', 'other'];
function getUploadsRoot() {
    return path.join(process.cwd(), 'uploads');
}
function isValidOrgId(value) {
    if (typeof value === 'number')
        return Number.isSafeInteger(value) && value > 0;
    if (typeof value === 'string')
        return /^[1-9]\d{0,14}$/.test(value);
    return false;
}
function getVerifiedOrgId(req) {
    const id = req?.authContext?.organizationId;
    if (!isValidOrgId(id)) {
        throw new common_1.ForbiddenException('Your organization could not be verified for this upload.');
    }
    return Number(id);
}
exports.DETECT_BYTES = 2 * 1024 * 1024;
const BLOCKED_EXTENSIONS = new Set([
    'html', 'htm', 'xhtml', 'shtml', 'js', 'mjs', 'cjs', 'jsx', 'php', 'phtml', 'jsp',
    'asp', 'aspx', 'exe', 'dll', 'com', 'msi', 'bat', 'cmd', 'sh', 'ps1', 'vbs', 'jar',
    'svg', 'svgz', 'swf', 'xml', 'xsl', 'xslt',
]);
function safeExtension(originalName) {
    if (typeof originalName !== 'string')
        return null;
    const ext = path.extname(originalName.replace(/\\/g, '/')).slice(1).toLowerCase();
    if (!/^[a-z0-9]{1,8}$/.test(ext))
        return null;
    return BLOCKED_EXTENSIONS.has(ext) ? null : ext;
}
function isSvgName(originalName) {
    if (typeof originalName !== 'string')
        return false;
    const n = originalName.replace(/\0/g, '').replace(/[\s.]+$/g, '').normalize('NFKC');
    return /\.svgz?(?![a-z0-9])/i.test(n);
}
const startsWith = (buf, bytes, offset = 0) => buf.length >= offset + bytes.length && bytes.every((b, i) => buf[offset + i] === b);
const ascii = (buf, start, end) => buf.toString('latin1', start, Math.min(end, buf.length));
const SVG_START = /^(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!doctype\s+svg[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/i;
const ACTIVE_SVG = /<script|\son[a-z]+\s*=|javascript:|<foreignobject|<iframe|<embed|<object|<!entity|data:text\/html/i;
function isActiveSvg(text) {
    return ACTIVE_SVG.test(text);
}
const HTML_START = /^<(?:!doctype\s+html|html|head|body)/i;
function looksLikeSvgText(text) {
    let s = text;
    if (s.charCodeAt(0) === 0xfeff)
        s = s.slice(1);
    const t = s.trimStart();
    if (SVG_START.test(t))
        return true;
    return /<svg[\s>/]/i.test(t) && !HTML_START.test(t);
}
function decodeUtf16(head) {
    if (startsWith(head, [0xff, 0xfe]))
        return head.toString('utf16le', 2);
    if (startsWith(head, [0xfe, 0xff])) {
        const swapped = Buffer.from(head.subarray(2, head.length - ((head.length - 2) % 2)));
        swapped.swap16();
        return swapped.toString('utf16le');
    }
    return null;
}
function looksLikeText(head) {
    const n = Math.min(head.length, 8192);
    if (n === 0)
        return false;
    for (let i = 0; i < n; i++) {
        const b = head[i];
        if (b === 0 || (b < 9) || (b > 13 && b < 32 && b !== 27))
            return false;
    }
    return true;
}
function detectUploadDetailed(head, declaredName) {
    const declared = safeExtension(declaredName);
    if (startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        return { kind: 'images', ext: 'png', verified: true };
    if (startsWith(head, [0xff, 0xd8, 0xff]))
        return { kind: 'images', ext: 'jpg', verified: true };
    if (ascii(head, 0, 6) === 'GIF87a' || ascii(head, 0, 6) === 'GIF89a')
        return { kind: 'images', ext: 'gif', verified: true };
    if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 12) === 'WEBP')
        return { kind: 'images', ext: 'webp', verified: true };
    if (ascii(head, 0, 5) === '%PDF-')
        return { kind: 'documents', ext: 'pdf', verified: true };
    if (startsWith(head, [0x50, 0x4b, 0x03, 0x04])) {
        const names = ascii(head, 0, 65536);
        if (names.includes('word/'))
            return { kind: 'documents', ext: 'docx', verified: true };
        if (names.includes('xl/'))
            return { kind: 'documents', ext: 'xlsx', verified: true };
        if (names.includes('ppt/'))
            return { kind: 'documents', ext: 'pptx', verified: true };
        return { kind: 'other', ext: 'zip', verified: true };
    }
    if (startsWith(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
        const ext = declared && ['doc', 'xls', 'ppt'].includes(declared) ? declared : 'doc';
        return { kind: 'documents', ext, verified: true };
    }
    if (startsWith(head, [0x1f, 0x8b])) {
        try {
            const inner = zlib.gunzipSync(head, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: 4 * 1024 * 1024 });
            if (looksLikeSvgText(inner.toString('utf8')) || /<svg[\s>/]/i.test(inner.toString('latin1'))) {
                return { kind: 'images', ext: 'svg', verified: true };
            }
        }
        catch {
        }
        return { kind: 'other', ext: 'gz', verified: true };
    }
    const utf16 = decodeUtf16(head);
    if (utf16 !== null) {
        if (looksLikeSvgText(utf16))
            return { kind: 'images', ext: 'svg', verified: true };
        return { kind: 'other', ext: declared || 'txt', verified: false };
    }
    if (looksLikeText(head)) {
        if (looksLikeSvgText(head.toString('utf8')))
            return { kind: 'images', ext: 'svg', verified: true };
        if (declared === 'csv' || declared === 'txt')
            return { kind: 'documents', ext: declared, verified: false };
        return { kind: 'other', ext: declared || 'txt', verified: false };
    }
    if (/<svg[\s>/]/i.test(head.toString('latin1')))
        return { kind: 'images', ext: 'svg', verified: true };
    return { kind: 'other', ext: declared || 'bin', verified: false };
}
function detectUpload(head, declaredName) {
    const { kind, ext } = detectUploadDetailed(head, declaredName);
    return { kind, ext };
}
function buildStoredName(prefix, ext) {
    const cleanPrefix = (prefix || 'file').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 30) || 'file';
    const cleanExt = /^[a-z0-9]{1,8}$/.test(ext) ? ext : 'bin';
    return `${cleanPrefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${cleanExt}`;
}
function getTenantDir(orgId, kind, root = getUploadsRoot()) {
    if (!isValidOrgId(orgId))
        throw new common_1.ForbiddenException('Invalid organization for upload.');
    if (!exports.UPLOAD_KINDS.includes(kind))
        throw new common_1.BadRequestException('Invalid upload type.');
    return path.join(root, String(orgId), kind);
}
function checkRules(detected, head, size, opts) {
    if (isSvgName(opts.originalName) || detected.ext === 'svg') {
        throw new common_1.BadRequestException('SVG files are not allowed.');
    }
    if (opts.maxBytes !== undefined && size > opts.maxBytes) {
        throw new common_1.BadRequestException('The file is too large.');
    }
    if (size === 0)
        throw new common_1.BadRequestException('The file is empty.');
    if (opts.allowedKinds && !opts.allowedKinds.includes(detected.kind)) {
        throw new common_1.BadRequestException('This file type is not allowed here.');
    }
    if (opts.allowedExtensions && !(detected.verified && opts.allowedExtensions.includes(detected.ext))) {
        throw new common_1.BadRequestException('This file type is not allowed here.');
    }
}
function place(orgId, detected, opts) {
    const root = opts.root ?? getUploadsRoot();
    const dir = getTenantDir(orgId, detected.kind, root);
    return { dir, name: buildStoredName(opts.prefix, detected.ext) };
}
function result(orgId, detected, dir, name, size) {
    return {
        storedPath: `/uploads/${orgId}/${detected.kind}/${name}`,
        absolutePath: path.join(dir, name),
        kind: detected.kind,
        size,
        ext: detected.ext,
    };
}
async function saveTenantBuffer(buffer, opts) {
    if (!Buffer.isBuffer(buffer))
        throw new common_1.BadRequestException('No file was received.');
    const head = buffer.subarray(0, exports.DETECT_BYTES);
    const detected = detectUploadDetailed(head, opts.originalName);
    checkRules(detected, head, buffer.length, opts);
    const { dir, name } = place(opts.orgId, detected, opts);
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.writeFile(path.join(dir, name), buffer, { flag: 'wx' });
    return result(opts.orgId, detected, dir, name, buffer.length);
}
async function saveTenantFileFromDisk(tempPath, opts) {
    try {
        const stat = await fs.promises.stat(tempPath);
        const handle = await fs.promises.open(tempPath, 'r');
        let head;
        try {
            const want = Math.min(stat.size, exports.DETECT_BYTES);
            head = Buffer.alloc(want);
            await handle.read(head, 0, want, 0);
        }
        finally {
            await handle.close();
        }
        const detected = detectUploadDetailed(head, opts.originalName);
        checkRules(detected, head, stat.size, opts);
        const { dir, name } = place(opts.orgId, detected, opts);
        await fs.promises.mkdir(dir, { recursive: true });
        const target = path.join(dir, name);
        await fs.promises.copyFile(tempPath, target, fs.constants.COPYFILE_EXCL);
        return result(opts.orgId, detected, dir, name, stat.size);
    }
    finally {
        await fs.promises.unlink(tempPath).catch(() => undefined);
    }
}
function resolveStoredPath(storedPath, opts = {}) {
    if (typeof storedPath !== 'string')
        return null;
    const root = path.resolve(opts.root ?? getUploadsRoot());
    const cleaned = storedPath.trim().replace(/\\/g, '/');
    if (cleaned === '' || cleaned.includes('\0'))
        return null;
    const segments = cleaned.split('/').filter((s) => s !== '' && s !== '.');
    if (segments.some((s) => s === '..'))
        return null;
    if (segments.length < 2 || segments[0].toLowerCase() !== 'uploads')
        return null;
    const inside = segments.slice(1);
    const first = inside[0];
    if (/^\d+$/.test(first)) {
        if (!isValidOrgId(opts.orgId) || first !== String(opts.orgId))
            return null;
    }
    else {
        const legacy = /^org-(\d+)-/i.exec(first);
        if (legacy && (!isValidOrgId(opts.orgId) || legacy[1] !== String(opts.orgId)))
            return null;
    }
    const absolute = path.resolve(root, ...inside);
    if (absolute !== root && !absolute.startsWith(root + path.sep))
        return null;
    return absolute;
}
async function deleteStoredFile(storedPath, opts = {}) {
    const absolute = resolveStoredPath(storedPath, opts);
    if (!absolute)
        return false;
    try {
        const stat = await fs.promises.lstat(absolute);
        if (!stat.isFile())
            return false;
        await fs.promises.unlink(absolute);
        return true;
    }
    catch {
        return false;
    }
}
