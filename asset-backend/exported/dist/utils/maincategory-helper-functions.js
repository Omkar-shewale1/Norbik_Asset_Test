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
exports.deleteFileIfExists = exports.isSafeIconValue = exports.toSafeUploadsRelative = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const toSafeUploadsRelative = (stored) => {
    if (typeof stored !== 'string')
        return null;
    const raw = stored.trim();
    if (!raw || raw.includes('\0') || raw.includes('\\') || raw.includes('%'))
        return null;
    const rel = raw.replace(/^\/+/, '');
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rel))
        return null;
    const parts = rel.split('/');
    if (parts.some((p) => p === '..' || p === '.' || p === ''))
        return null;
    if (parts[0] !== 'uploads' || parts.length < 2)
        return null;
    return parts.join('/');
};
exports.toSafeUploadsRelative = toSafeUploadsRelative;
const isSafeIconValue = (value) => {
    if (typeof value !== 'string')
        return false;
    const v = value.trim();
    if (v.includes('\0') || v.includes('\\'))
        return false;
    if (v.includes('<') || v.includes('>'))
        return false;
    if (/^[a-zA-Z]:/.test(v))
        return false;
    if (v.split('/').some((p) => p === '..'))
        return false;
    return true;
};
exports.isSafeIconValue = isSafeIconValue;
const deleteFileIfExists = async (filePath, opts = {}) => {
    const root = opts.root ?? process.cwd();
    const rel = (0, exports.toSafeUploadsRelative)(filePath);
    if (!rel)
        return;
    const parts = rel.split('/');
    const inLegacyIconFolder = parts.length === 3 &&
        (parts[1] === 'category-icons' || parts[1] === 'subcategory-icons');
    const orgOk = /^[1-9]\d*$/.test(String(opts.orgId ?? ''));
    const inOwnImages = orgOk &&
        parts.length === 4 &&
        parts[1] === String(opts.orgId) &&
        parts[2] === 'images';
    if (!inLegacyIconFolder && !inOwnImages)
        return;
    const base = path.resolve(root, 'uploads');
    const fullPath = path.resolve(root, rel);
    if (!fullPath.startsWith(base + path.sep))
        return;
    try {
        const st = await fs.promises.lstat(fullPath);
        if (st.isFile())
            await fs.promises.unlink(fullPath);
    }
    catch {
    }
};
exports.deleteFileIfExists = deleteFileIfExists;
