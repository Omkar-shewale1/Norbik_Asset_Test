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
exports.scanRawErrorMessages = scanRawErrorMessages;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const ts = __importStar(require("typescript"));
const CATCH_VARS = /^(error|err|e|ex|exception|e2|error2)$/;
const LOGGING = /^(console\.(log|error|warn|info|debug|trace)|(this\.)?[A-Za-z_]*[lL]og(ger)?\.(log|error|warn|debug|verbose|info|fatal))$/;
function walk(dir, out) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) {
            if (e.name === 'node_modules' || e.name === 'dist')
                continue;
            walk(p, out);
        }
        else if (e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts') && !e.name.endsWith('.d.ts'))
            out.push(p);
    }
}
function isCatchVariable(node, name) {
    for (let n = node.parent; n; n = n.parent) {
        if (ts.isFunctionLike(n) && n.parameters?.some((p) => ts.isIdentifier(p.name) && p.name.text === name)) {
            const c = n.parent;
            return !!c && ts.isCallExpression(c) && ts.isPropertyAccessExpression(c.expression) && /^(catch|onError|error)$/.test(c.expression.name.text);
        }
        if (ts.isCatchClause(n) && n.variableDeclaration && ts.isIdentifier(n.variableDeclaration.name) && n.variableDeclaration.name.text === name)
            return true;
    }
    return false;
}
function inLogging(node) {
    for (let n = node.parent; n; n = n.parent) {
        if (ts.isCallExpression(n) && LOGGING.test(n.expression.getText()))
            return true;
        if (ts.isCatchClause(n) || ts.isFunctionLike(n) || ts.isClassDeclaration(n))
            break;
    }
    return false;
}
function enclosingName(node) {
    for (let n = node.parent; n; n = n.parent) {
        if ((ts.isMethodDeclaration(n) || ts.isFunctionDeclaration(n)) && n.name)
            return n.name.getText();
    }
    return '(top)';
}
function scanRawErrorMessages(srcDir) {
    const files = [];
    walk(srcDir, files);
    files.sort();
    const result = [];
    for (const f of files) {
        const rel = path.relative(srcDir, f).split(path.sep).join('/');
        if (rel.startsWith('common/errors/'))
            continue;
        const text = fs.readFileSync(f, 'utf8');
        if (!/\.message\b/.test(text))
            continue;
        const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true);
        const visit = (node) => {
            if (ts.isPropertyAccessExpression(node) &&
                node.name.text === 'message' &&
                ts.isIdentifier(node.expression) &&
                CATCH_VARS.test(node.expression.text) &&
                isCatchVariable(node, node.expression.text) &&
                !inLogging(node)) {
                const p = node.parent;
                const isReceiver = ts.isPropertyAccessExpression(p) && p.expression === node;
                const isComparison = ts.isBinaryExpression(p) && /^(===|!==|==|!=)$/.test(p.operatorToken.getText());
                if (!isReceiver && !isComparison) {
                    result.push({
                        key: `${rel}::${enclosingName(node)}::${node.getText()}`,
                        line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1,
                    });
                }
            }
            ts.forEachChild(node, visit);
        };
        visit(sf);
    }
    return result;
}
