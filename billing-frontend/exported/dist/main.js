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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv = __importStar(require("dotenv"));
dotenv.config();
const security_env_check_1 = require("./common/config/security-env.check");
(0, security_env_check_1.assertSecurityEnv)();
const express = __importStar(require("express"));
const path_1 = require("path");
const core_1 = require("@nestjs/core");
const helmet_1 = __importDefault(require("helmet"));
const app_module_1 = require("./app.module");
const cookies_config_1 = require("./common/config/cookies.config");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cookie_namespace_1 = require("./common/session/cookie-namespace");
const session = __importStar(require("express-session"));
const bodyParser = __importStar(require("body-parser"));
const expressSession = session.default || session;
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, helmet_1.default)({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
        contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
    }));
    if (process.env.TRUST_PROXY !== 'false') {
        const trustProxy = process.env.TRUST_PROXY && process.env.TRUST_PROXY !== 'true'
            ? process.env.TRUST_PROXY
            : 'loopback';
        app.set('trust proxy', trustProxy);
    }
    app.useStaticAssets((0, path_1.join)(__dirname, '..', 'public'));
    const corsOrigins = (process.env.CORS_ORIGINS ?? '')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
    app.enableCors({
        origin: corsOrigins.length ? corsOrigins : ['http://localhost:3005'],
        methods: 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        allowedHeaders: 'Content-Type, Authorization, X-API-KEY, x-branch-access',
        credentials: true,
        exposedHeaders: ['Content-Disposition'],
    });
    app.use('/templates', express.static((0, path_1.join)(process.cwd(), 'public', 'templates'), {
        index: false,
        fallthrough: false,
    }));
    app.use((0, cookie_namespace_1.cookieNamespaceMiddleware)());
    app.use((0, cookie_parser_1.default)(), expressSession({
        name: 'connect.sid',
        secret: process.env.JWT_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: (0, cookies_config_1.authCookieOptions)({ maxAge: 3600000 }),
    }));
    app.use(bodyParser.json({ limit: '20mb' }));
    app.use(bodyParser.urlencoded({ limit: '20mb', extended: true }));
    const port = Number(process.env.PORT ?? 8012);
    const host = process.env.HOST || '0.0.0.0';
    await app.listen(port, host);
    console.log(`🚀 Billing API listening on http://${host}:${port}`);
}
bootstrap();
