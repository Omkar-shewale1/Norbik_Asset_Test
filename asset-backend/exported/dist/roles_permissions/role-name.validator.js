"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ROLE_NAME_MAX_LENGTH = void 0;
exports.validateRoleName = validateRoleName;
const common_1 = require("@nestjs/common");
exports.ROLE_NAME_MAX_LENGTH = 50;
function validateRoleName(raw) {
    const name = typeof raw === 'string' ? raw.trim() : '';
    if (!name) {
        throw new common_1.HttpException({ status: common_1.HttpStatus.BAD_REQUEST, message: 'Role name is required' }, common_1.HttpStatus.BAD_REQUEST);
    }
    if (name.length > exports.ROLE_NAME_MAX_LENGTH) {
        throw new common_1.HttpException({ status: common_1.HttpStatus.BAD_REQUEST, message: `Role name can be at most ${exports.ROLE_NAME_MAX_LENGTH} characters` }, common_1.HttpStatus.BAD_REQUEST);
    }
    if (/[0-9]/.test(name)) {
        throw new common_1.HttpException({ status: common_1.HttpStatus.BAD_REQUEST, message: 'Role name cannot contain numbers' }, common_1.HttpStatus.BAD_REQUEST);
    }
    return name;
}
