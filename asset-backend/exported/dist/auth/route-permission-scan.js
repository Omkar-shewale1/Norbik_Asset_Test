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
exports.scanRoutesWithoutPermission = scanRoutesWithoutPermission;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const ts = __importStar(require("typescript"));
const PERMISSION_DECORATORS = new Set(['RequirePermission', 'RequireAnyPermission']);
const VERBS = new Set(['Get', 'Post', 'Put', 'Patch', 'Delete', 'All', 'Options', 'Head']);
function decoratorsOf(node) {
    return [...((ts.canHaveDecorators(node) ? ts.getDecorators(node) : undefined) ?? [])];
}
function nameOf(d) {
    const e = d.expression;
    if (ts.isCallExpression(e))
        return e.expression.getText();
    return e.getText();
}
function firstArg(d) {
    const e = d.expression;
    if (ts.isCallExpression(e) && e.arguments.length) {
        return e.arguments[0].getText().replace(/^['"`]|['"`]$/g, '');
    }
    return '';
}
function guardsOf(ds) {
    const out = [];
    for (const d of ds) {
        if (nameOf(d) === 'UseGuards' && ts.isCallExpression(d.expression)) {
            d.expression.arguments.forEach((a) => out.push(a.getText()));
        }
    }
    return out;
}
function walk(dir, out) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory())
            walk(p, out);
        else if (e.name.endsWith('.controller.ts'))
            out.push(p);
    }
}
function scanRoutesWithoutPermission(srcDir) {
    const files = [];
    walk(srcDir, files);
    files.sort();
    const result = [];
    for (const f of files) {
        const rel = path.relative(srcDir, f).split(path.sep).join('/');
        const sf = ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true);
        sf.forEachChild((node) => {
            if (!ts.isClassDeclaration(node))
                return;
            const cds = decoratorsOf(node);
            if (!cds.some((d) => nameOf(d) === 'Controller'))
                return;
            const classPerm = cds.some((d) => PERMISSION_DECORATORS.has(nameOf(d)));
            const classPublic = cds.some((d) => nameOf(d) === 'Public');
            const classGuards = guardsOf(cds);
            for (const m of node.members) {
                if (!ts.isMethodDeclaration(m))
                    continue;
                const mds = decoratorsOf(m);
                const http = mds.find((d) => VERBS.has(nameOf(d)));
                if (!http)
                    continue;
                const hasPerm = classPerm || mds.some((d) => PERMISSION_DECORATORS.has(nameOf(d)));
                if (hasPerm)
                    continue;
                const handler = m.name.getText();
                result.push({
                    key: `${rel}::${handler}`,
                    verb: nameOf(http),
                    path: firstArg(http),
                    isPublic: classPublic || mds.some((d) => nameOf(d) === 'Public'),
                    guards: [...classGuards, ...guardsOf(mds)].join(' | '),
                });
            }
        });
    }
    return result;
}
