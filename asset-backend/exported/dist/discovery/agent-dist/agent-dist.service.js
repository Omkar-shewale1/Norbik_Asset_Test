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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AgentDistService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentDistService = exports.AGENT_DIST_FILES = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const package_service_1 = require("../software/package.service");
exports.AGENT_DIST_FILES = ['AssetDiscoveryAgent.exe', 'install-agent.ps1', 'AssetDiscoveryAgent.msi', 'deploy-agent.ps1'];
let AgentDistService = AgentDistService_1 = class AgentDistService {
    static dir() {
        return path.resolve(process.env.DISCOVERY_AGENT_DIST_DIR || path.join(process.cwd(), 'agent-dist'));
    }
    constructor(packages) {
        this.packages = packages;
        this.logger = new common_1.Logger(AgentDistService_1.name);
        this.shaCache = new Map();
    }
    async sha256(file, st) {
        const key = `${st.mtimeMs}:${st.size}`;
        const cached = this.shaCache.get(file);
        if (cached && cached.key === key)
            return cached.sha256;
        const sha256 = await new Promise((resolve, reject) => {
            const h = (0, crypto_1.createHash)('sha256');
            (0, fs_1.createReadStream)(file).on('data', (d) => h.update(d)).on('error', reject).on('end', () => resolve(h.digest('hex')));
        });
        this.shaCache.set(file, { key, sha256 });
        return sha256;
    }
    async exeVersion(file) {
        try {
            const buf = await fs_1.promises.readFile(file);
            const needle = Buffer.from('ProductVersion\0', 'utf16le');
            let idx = buf.indexOf(needle);
            while (idx >= 0) {
                let p = idx + needle.length;
                while (p < buf.length - 1 && buf[p] === 0 && buf[p + 1] === 0)
                    p += 2;
                let s = '';
                while (p < buf.length - 1) {
                    const ch = buf.readUInt16LE(p);
                    if (ch === 0)
                        break;
                    s += String.fromCharCode(ch);
                    p += 2;
                    if (s.length > 40)
                        break;
                }
                const m = /^(\d+\.\d+\.\d+)/.exec(s.trim());
                if (m)
                    return m[1];
                idx = buf.indexOf(needle, idx + needle.length);
            }
        }
        catch (err) {
            this.logger.debug(`exeVersion: ${err?.message}`);
        }
        return null;
    }
    async info() {
        const dir = AgentDistService_1.dir();
        const files = [];
        let version = null;
        let exists = false;
        try {
            exists = (await fs_1.promises.stat(dir)).isDirectory();
        }
        catch {
            exists = false;
        }
        if (exists) {
            for (const name of exports.AGENT_DIST_FILES) {
                const p = path.join(dir, name);
                try {
                    const st = await fs_1.promises.stat(p);
                    if (!st.isFile())
                        continue;
                    files.push({ name, sizeBytes: st.size, sha256: await this.sha256(p, st), modifiedAt: st.mtime.toISOString() });
                }
                catch {
                }
            }
            try {
                version = (await fs_1.promises.readFile(path.join(dir, 'VERSION'), 'utf8')).trim() || null;
            }
            catch {
            }
            if (!version && files.some((f) => f.name === 'AssetDiscoveryAgent.exe')) {
                version = await this.exeVersion(path.join(dir, 'AssetDiscoveryAgent.exe'));
            }
        }
        const hasExe = files.some((f) => f.name === 'AssetDiscoveryAgent.exe');
        const hasPs1 = files.some((f) => f.name === 'install-agent.ps1');
        const hint = !exists
            ? `Agent distribution folder not found on the server: ${dir}. Run AssetDiscoveryAgent\\build.ps1 on the build PC and copy its dist\\ output (AssetDiscoveryAgent.exe, install-agent.ps1, VERSION) to that folder, or set DISCOVERY_AGENT_DIST_DIR.`
            : !hasExe
                ? `AssetDiscoveryAgent.exe is missing from ${dir} — copy the build.ps1 output there.`
                : !hasPs1
                    ? `install-agent.ps1 is missing from ${dir} — copy it next to the EXE.`
                    : null;
        return { available: hasExe && hasPs1, dir, version, files, hint };
    }
    async filePath(name) {
        if (!exports.AGENT_DIST_FILES.includes(name))
            throw new common_1.BadRequestException('Unknown agent file');
        const p = path.join(AgentDistService_1.dir(), name);
        let st;
        try {
            st = await fs_1.promises.stat(p);
        }
        catch {
            throw new common_1.NotFoundException(`${name} is not available on this server (see Collector page hint)`);
        }
        return { path: p, name: name, sizeBytes: st.size, sha256: await this.sha256(p, st) };
    }
    async registerPackage(schema, actor) {
        const info = await this.info();
        if (!info.available)
            throw new common_1.BadRequestException(info.hint || 'Agent distribution is not available on this server');
        const exe = await this.filePath('AssetDiscoveryAgent.exe');
        const tmpDir = path.join(os.tmpdir(), 'discovery-uploads');
        await fs_1.promises.mkdir(tmpDir, { recursive: true });
        const tmp = path.join(tmpDir, `${Date.now()}-agentdist.exe`);
        await fs_1.promises.copyFile(exe.path, tmp);
        const version = info.version || '0.0.0';
        return this.packages.upload(schema, actor, {
            name: 'Asset Discovery Agent',
            version,
            kind: 'agent',
            installerType: 'exe',
            architecture: 'x64',
            silentInstallArgs: null,
            rebootBehaviour: 'none',
            expectedSha256: exe.sha256,
        }, tmp, 'AssetDiscoveryAgent.exe', exe.sizeBytes);
    }
};
exports.AgentDistService = AgentDistService;
exports.AgentDistService = AgentDistService = AgentDistService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [package_service_1.PackageService])
], AgentDistService);
