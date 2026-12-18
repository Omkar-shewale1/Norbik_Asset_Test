"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertSecurityEnv = assertSecurityEnv;
const MIN_SECRET_LEN = 32;
const PLACEHOLDERS = new Set([
    'changeme',
    'secret',
    'your-secret-here',
    'your_secret_here',
    'replace-me',
    'password',
    'default',
    'asset@2024',
]);
function isProductionEnv() {
    if (process.env.NODE_ENV === 'production')
        return true;
    const cors = (process.env.CORS_ORIGINS ?? '')
        .split(',')
        .map((o) => o.trim().toLowerCase())
        .filter(Boolean);
    return cors.some((o) => o.startsWith('https://'));
}
const GEN_SECRET_CMD = "node -e \"console.log(require('crypto').randomBytes(24).toString('base64url'))\"";
function assertStrongSecret(name, value, seen) {
    const v = (value ?? '').trim();
    if (!v) {
        throw new Error(`[SecurityEnv] ${name} is missing or empty in .env.\n` +
            `Fix: Generate a strong key and add ${name}=<generated-value> to .env:\n` +
            `  ${GEN_SECRET_CMD}`);
    }
    if (v.length < MIN_SECRET_LEN) {
        throw new Error(`[SecurityEnv] ${name} is too short (must be at least ${MIN_SECRET_LEN} characters).\n` +
            `Fix: Generate a new 32+ character key and update ${name} in .env:\n` +
            `  ${GEN_SECRET_CMD}`);
    }
    if (PLACEHOLDERS.has(v.toLowerCase())) {
        throw new Error(`[SecurityEnv] ${name} uses a weak/default placeholder value.\n` +
            `Fix: Replace ${name} in .env with a newly generated key:\n` +
            `  ${GEN_SECRET_CMD}`);
    }
    const existing = seen.get(v);
    if (existing) {
        throw new Error(`[SecurityEnv] ${name} must be different from ${existing}.\n` +
            `Fix: Generate a separate key for ${name} in .env:\n` +
            `  ${GEN_SECRET_CMD}`);
    }
    seen.set(v, name);
}
const WEAK_DB_PASSWORDS = new Set([
    'postgres',
    'password',
    'admin',
    'root',
    '123456',
    '12345678',
    'changeme',
    'secret',
    'test',
]);
function assertDatabaseEnv() {
    const required = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE'];
    for (const name of required) {
        const val = (process.env[name] ?? '').trim();
        if (!val) {
            throw new Error(`[SecurityEnv] ${name} is missing or empty in .env.\n` +
                `Fix: Set ${name} in your backend .env file before starting the server.`);
        }
    }
    const portNum = Number((process.env.DB_PORT ?? '').trim());
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
        throw new Error('[SecurityEnv] DB_PORT is invalid.\nFix: Set DB_PORT in .env to a valid port number (for example: 5432).');
    }
    if (isProductionEnv()) {
        const dbPassword = (process.env.DB_PASSWORD ?? '').trim();
        if (dbPassword.length < 12 || WEAK_DB_PASSWORDS.has(dbPassword.toLowerCase())) {
            throw new Error('[SecurityEnv] DB_PASSWORD is too weak for production.\n' +
                'Fix: Use a strong database password (at least 12 characters and not a common default password) in production .env.');
        }
    }
}
function assertSecurityEnv() {
    const seen = new Map();
    assertStrongSecret('JWT_ACCESS_SECRET_KEY', process.env.JWT_ACCESS_SECRET_KEY, seen);
    assertStrongSecret('JWT_REFRESH_SECRET_KEY', process.env.JWT_REFRESH_SECRET_KEY, seen);
    assertStrongSecret('COOKIES_ENCRYPTION', process.env.COOKIES_ENCRYPTION, seen);
    assertStrongSecret('JWT_SECRET', process.env.JWT_SECRET, seen);
    if (!(process.env.DISCOVERY_SECRET ?? '').trim()) {
        throw new Error('[SecurityEnv] DISCOVERY_SECRET is missing or empty in .env.\n' +
            'Fix: Set DISCOVERY_SECRET in Asset .env (on existing databases, set it to your previous SNMP key; for a fresh setup, generate a random key).');
    }
    if (process.env.PASSWORD_LINK_SECRET !== undefined && process.env.PASSWORD_LINK_SECRET !== '') {
        assertStrongSecret('PASSWORD_LINK_SECRET', process.env.PASSWORD_LINK_SECRET, seen);
    }
    assertDatabaseEnv();
    if (isProductionEnv()) {
        const cookieSecure = (process.env.COOKIE_SECURE ?? '').trim().toLowerCase();
        if (cookieSecure === 'false' || (process.env.NODE_ENV !== 'production' && cookieSecure !== 'true')) {
            throw new Error('[SecurityEnv] Production detected (NODE_ENV=production or https:// CORS_ORIGINS) but cookies are not Secure. Set NODE_ENV=production and COOKIE_SECURE=true.');
        }
        if (process.env.ENABLE_SWAGGER === 'true') {
            throw new Error('[SecurityEnv] ENABLE_SWAGGER=true is not allowed in production');
        }
    }
}
