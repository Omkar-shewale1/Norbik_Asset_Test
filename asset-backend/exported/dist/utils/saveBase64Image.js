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
exports.saveBase64ImageSubcategory = exports.saveBase64Image = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const slugify_1 = require("./slugify");
const tenant_uploads_1 = require("../common/upload/tenant-uploads");
const MAX_ICON_BYTES = 1024 * 1024;
const ICON_EXTENSIONS = ['png', 'jpg', 'webp', 'gif'];
const decodeIcon = (base64) => {
    const matches = String(base64 ?? '').match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([\s\S]+)$/);
    if (!matches)
        throw new common_1.BadRequestException('Invalid base64 image');
    if (matches[2].length > MAX_ICON_BYTES * 1.4) {
        throw new common_1.BadRequestException('Icon is too large (max 1 MB).');
    }
    const buffer = Buffer.from(matches[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_ICON_BYTES) {
        throw new common_1.BadRequestException('Icon is empty or too large (max 1 MB).');
    }
    const detected = (0, tenant_uploads_1.detectUploadDetailed)(buffer.subarray(0, tenant_uploads_1.DETECT_BYTES));
    if (detected.ext === 'svg') {
        throw new common_1.BadRequestException('SVG files are not allowed.');
    }
    if (detected.kind !== 'images' ||
        !detected.verified ||
        !ICON_EXTENSIONS.includes(detected.ext)) {
        throw new common_1.BadRequestException('Only PNG, JPG, WEBP or GIF icons are allowed.');
    }
    return { buffer, ext: detected.ext };
};
const saveIcon = async (base64, name, kind, opts) => {
    if (!(0, tenant_uploads_1.isValidOrgId)(opts.orgId)) {
        throw new common_1.ForbiddenException('Your organization could not be verified for this upload.');
    }
    const { buffer, ext } = decodeIcon(base64);
    const slug = String((0, slugify_1.slugify)(name ?? '') ?? '')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 16) || 'icon';
    const fileName = (0, tenant_uploads_1.buildStoredName)(`${kind}-${slug}`, ext);
    const root = opts.root ?? process.cwd();
    const uploadDir = path.join(root, 'uploads', String(opts.orgId), 'images');
    if (!fs.existsSync(uploadDir))
        fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), buffer, { flag: 'wx' });
    return `uploads/${opts.orgId}/images/${fileName}`;
};
const saveBase64Image = async (base64, categoryName, opts = {}) => saveIcon(base64, categoryName, 'category', opts);
exports.saveBase64Image = saveBase64Image;
const saveBase64ImageSubcategory = async (base64, categoryName, opts = {}) => saveIcon(base64, categoryName, 'subcategory', opts);
exports.saveBase64ImageSubcategory = saveBase64ImageSubcategory;
