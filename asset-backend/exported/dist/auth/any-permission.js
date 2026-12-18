"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequireAnyPermission = exports.specialRule = exports.actionRule = exports.REQUIRED_ANY_PERMISSION = void 0;
const common_1 = require("@nestjs/common");
exports.REQUIRED_ANY_PERMISSION = 'required_any_permission';
const actionRule = (module, action, submodule) => ({
    kind: 'action',
    module,
    action,
    submodule,
});
exports.actionRule = actionRule;
const specialRule = (submodule, attrKey) => ({
    kind: 'special',
    submodule,
    attrKey,
});
exports.specialRule = specialRule;
const RequireAnyPermission = (...rules) => (0, common_1.SetMetadata)(exports.REQUIRED_ANY_PERMISSION, rules);
exports.RequireAnyPermission = RequireAnyPermission;
