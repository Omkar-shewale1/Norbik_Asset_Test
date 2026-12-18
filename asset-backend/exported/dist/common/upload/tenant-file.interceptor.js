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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
exports.getTempUploadDir = getTempUploadDir;
exports.tempDiskStorage = tempDiskStorage;
exports.TenantFileInterceptor = TenantFileInterceptor;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
const fs = __importStar(require("fs"));
const multer_1 = require("multer");
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const tenant_uploads_1 = require("./tenant-uploads");
function getTempUploadDir() {
    return path.join(os.tmpdir(), 'asset-incoming-uploads');
}
function tempDiskStorage() {
    return (0, multer_1.diskStorage)({
        destination: (_req, _file, cb) => {
            const dir = getTempUploadDir();
            try {
                fs.mkdirSync(dir, { recursive: true });
                cb(null, dir);
            }
            catch (err) {
                cb(err, dir);
            }
        },
        filename: (_req, _file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.tmp`),
    });
}
function collectFiles(req) {
    if (req.file)
        return [req.file];
    if (Array.isArray(req.files))
        return req.files;
    if (req.files && typeof req.files === 'object')
        return Object.values(req.files).flat();
    return [];
}
function TenantFileInterceptor(options) {
    let MixinTenantFileInterceptor = class MixinTenantFileInterceptor {
        async intercept(context, next) {
            const req = context.switchToHttp().getRequest();
            const files = collectFiles(req);
            if (files.length === 0)
                return next.handle();
            const removeTemps = (list) => Promise.all(list.map((f) => fs.promises.unlink(f.path).catch(() => undefined)));
            let orgId;
            try {
                orgId = (0, tenant_uploads_1.getVerifiedOrgId)(req);
            }
            catch (err) {
                await removeTemps(files);
                throw err;
            }
            const moved = [];
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                try {
                    const saved = await (0, tenant_uploads_1.saveTenantFileFromDisk)(file.path, {
                        orgId,
                        prefix: options.prefix ?? file.fieldname,
                        originalName: file.originalname,
                        allowedKinds: options.allowedKinds,
                        allowedExtensions: options.allowedExtensions,
                        maxBytes: options.maxBytes,
                        root: options.root,
                    });
                    moved.push(saved.absolutePath);
                    file.path = saved.absolutePath;
                    file.filename = path.basename(saved.absolutePath);
                    file.destination = path.dirname(saved.absolutePath);
                    file.size = saved.size;
                    file.storedPath = options.noLeadingSlash ? saved.storedPath.replace(/^\//, '') : saved.storedPath;
                }
                catch (err) {
                    await removeTemps(files.slice(i + 1));
                    await Promise.all(moved.map((p) => fs.promises.unlink(p).catch(() => undefined)));
                    throw err;
                }
            }
            return next.handle();
        }
    };
    MixinTenantFileInterceptor = __decorate([
        (0, common_1.Injectable)()
    ], MixinTenantFileInterceptor);
    return (0, common_1.mixin)(MixinTenantFileInterceptor);
}
