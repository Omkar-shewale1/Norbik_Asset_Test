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
exports.IMAGE_CHECK_BYTES = void 0;
exports.sniffImage = sniffImage;
exports.isSvgName = isSvgName;
exports.looksLikeSvg = looksLikeSvg;
exports.checkImageBytes = checkImageBytes;
exports.verifyUploadedImage = verifyUploadedImage;
exports.decodeBase64Image = decodeBase64Image;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const zlib = __importStar(require("zlib"));
exports.IMAGE_CHECK_BYTES = 64 * 1024;
const startsWith = (buf, bytes) => buf.length >= bytes.length && bytes.every((b, i) => buf[i] === b);
const ascii = (buf, s, e) => buf.toString('latin1', s, Math.min(e, buf.length));
function sniffImage(head) {
    if (startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        return 'png';
    if (startsWith(head, [0xff, 0xd8, 0xff]))
        return 'jpg';
    if (ascii(head, 0, 6) === 'GIF87a' || ascii(head, 0, 6) === 'GIF89a')
        return 'gif';
    if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 12) === 'WEBP')
        return 'webp';
    return null;
}
function isSvgName(originalName) {
    if (typeof originalName !== 'string')
        return false;
    const n = originalName.replace(/\0/g, '').replace(/[\s.]+$/g, '').normalize('NFKC');
    return /\.svgz?(?![a-z0-9])/i.test(n);
}
function decodeUtf16(head) {
    if (startsWith(head, [0xff, 0xfe]))
        return head.toString('utf16le', 2);
    if (startsWith(head, [0xfe, 0xff])) {
        const b = Buffer.from(head.subarray(2, head.length - ((head.length - 2) % 2)));
        b.swap16();
        return b.toString('utf16le');
    }
    return null;
}
const SVG_TAG = /<svg[\s>/]/i;
function looksLikeSvg(head) {
    if (startsWith(head, [0x1f, 0x8b])) {
        try {
            const inner = zlib.gunzipSync(head, { finishFlush: zlib.constants.Z_SYNC_FLUSH, maxOutputLength: 4 * 1024 * 1024 });
            return SVG_TAG.test(inner.toString('latin1'));
        }
        catch {
            return false;
        }
    }
    const u16 = decodeUtf16(head);
    if (u16 !== null)
        return SVG_TAG.test(u16);
    return SVG_TAG.test(head.toString('latin1')) || SVG_TAG.test(head.toString('utf8'));
}
function checkImageBytes(head, originalName) {
    if (isSvgName(originalName) || looksLikeSvg(head)) {
        throw new common_1.BadRequestException('SVG files are not allowed.');
    }
    const ext = sniffImage(head);
    if (!ext)
        throw new common_1.BadRequestException('Only PNG, JPG, GIF or WEBP images are allowed.');
    return ext;
}
async function verifyUploadedImage(file, maxBytes = 5 * 1024 * 1024) {
    const remove = async () => { try {
        await fs.promises.unlink(file.path);
    }
    catch { } };
    try {
        const stat = await fs.promises.stat(file.path);
        if (stat.size === 0)
            throw new common_1.BadRequestException('The file is empty.');
        if (stat.size > maxBytes)
            throw new common_1.BadRequestException('The file is too large.');
        const fh = await fs.promises.open(file.path, 'r');
        let head;
        try {
            head = Buffer.alloc(Math.min(stat.size, exports.IMAGE_CHECK_BYTES));
            await fh.read(head, 0, head.length, 0);
        }
        finally {
            await fh.close();
        }
        const ext = checkImageBytes(head, file.originalname);
        const dir = path.dirname(file.path);
        const base = path.basename(file.path, path.extname(file.path));
        const wanted = `${base}.${ext}`;
        if (path.basename(file.path) !== wanted) {
            const target = path.join(dir, wanted);
            await fs.promises.rename(file.path, target);
            file.path = target;
            file.filename = wanted;
        }
        return ext;
    }
    catch (e) {
        await remove();
        throw e;
    }
}
function decodeBase64Image(dataUrl, maxBytes = 5 * 1024 * 1024) {
    const m = String(dataUrl ?? '').match(/^data:image\/[a-zA-Z0-9.+-]+;base64,([\s\S]+)$/);
    if (!m)
        throw new common_1.BadRequestException('Invalid base64 image.');
    if (m[1].length > maxBytes * 1.4)
        throw new common_1.BadRequestException('The file is too large.');
    const buffer = Buffer.from(m[1], 'base64');
    if (buffer.length === 0)
        throw new common_1.BadRequestException('The file is empty.');
    if (buffer.length > maxBytes)
        throw new common_1.BadRequestException('The file is too large.');
    return { buffer, ext: checkImageBytes(buffer.subarray(0, exports.IMAGE_CHECK_BYTES)) };
}
