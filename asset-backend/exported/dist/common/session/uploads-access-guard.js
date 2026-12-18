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
exports.normalizeUploadsPath = normalizeUploadsPath;
exports.checkUploadsAccess = checkUploadsAccess;
exports.uploadsAccessMiddleware = uploadsAccessMiddleware;
const path = __importStar(require("path"));
function normalizeUploadsPath(rawPath) {
    let decoded;
    try {
        decoded = decodeURIComponent(rawPath);
    }
    catch {
        return null;
    }
    if (decoded.includes('\0') || decoded.includes('\\'))
        return null;
    if (decoded.split('/').some((segment) => segment === '..'))
        return null;
    const cleaned = path.posix.normalize(decoded);
    return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}
function checkUploadsAccess(requestPath, sessionBindingFailure, claims) {
    if (sessionBindingFailure || !claims || claims.expired) {
        return {
            allowed: false,
            status: 401,
            message: 'Authentication required to access this file.',
        };
    }
    const cleanPath = normalizeUploadsPath(requestPath);
    if (cleanPath === null) {
        return { allowed: false, status: 403, message: 'Invalid file path.' };
    }
    const wrongOrg = {
        allowed: false,
        status: 403,
        message: 'This file belongs to a different organization.',
    };
    const unverifiedOrg = {
        allowed: false,
        status: 403,
        message: 'Your organization could not be verified for this file.',
    };
    const folder = /^\/(\d+)(?:\/|$)/.exec(cleanPath);
    if (folder) {
        if (claims.orgId === undefined)
            return unverifiedOrg;
        return folder[1] === String(claims.orgId) ? { allowed: true } : wrongOrg;
    }
    const match = /^\/org-(\d+)-/i.exec(cleanPath);
    if (match) {
        if (claims.orgId === undefined)
            return unverifiedOrg;
        if (Number(match[1]) !== claims.orgId)
            return wrongOrg;
    }
    return { allowed: true };
}
function uploadsAccessMiddleware() {
    return (req, res, next) => {
        const claims = req.sessionClaims;
        const decision = checkUploadsAccess(req.path, req.sessionBindingFailure, claims);
        if (decision.allowed === false) {
            return res.status(decision.status).json({ message: decision.message });
        }
        return next();
    };
}
