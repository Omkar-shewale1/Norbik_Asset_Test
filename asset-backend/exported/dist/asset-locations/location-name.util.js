"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LOCATION_NAME_DUPLICATE_OTHER_MESSAGE = exports.LOCATION_TYPE_DUPLICATE_MESSAGE = exports.LOCATION_NAME_DUPLICATE_MESSAGE = exports.LOCATION_NAME_INVALID_CHARS_MESSAGE = exports.LOCATION_NAME_TOO_LONG_MESSAGE = exports.LOCATION_NAME_REQUIRED_MESSAGE = exports.LOCATION_NAME_PATTERN = exports.LOCATION_NAME_MAX_LENGTH = void 0;
exports.checkLocationName = checkLocationName;
exports.validateLocationName = validateLocationName;
exports.sameLocationNameWhere = sameLocationNameWhere;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
exports.LOCATION_NAME_MAX_LENGTH = 50;
exports.LOCATION_NAME_PATTERN = /^[A-Za-z0-9 .,&'()\/-]+$/;
exports.LOCATION_NAME_REQUIRED_MESSAGE = 'Location name is required.';
exports.LOCATION_NAME_TOO_LONG_MESSAGE = `Location name cannot exceed ${exports.LOCATION_NAME_MAX_LENGTH} characters.`;
exports.LOCATION_NAME_INVALID_CHARS_MESSAGE = "Location name can only contain letters, numbers, spaces and . , & ' ( ) / -";
exports.LOCATION_NAME_DUPLICATE_MESSAGE = 'This location name already exists. Please enter a different location name.';
exports.LOCATION_TYPE_DUPLICATE_MESSAGE = 'This location type name is already assigned to another location type. Please enter a different name.';
exports.LOCATION_NAME_DUPLICATE_OTHER_MESSAGE = 'This location name is already assigned to another location. Please enter a different name.';
function checkLocationName(raw) {
    const name = typeof raw === 'string' ? raw.trim() : '';
    if (!name)
        return { error: exports.LOCATION_NAME_REQUIRED_MESSAGE };
    if (name.length > exports.LOCATION_NAME_MAX_LENGTH)
        return { error: exports.LOCATION_NAME_TOO_LONG_MESSAGE };
    if (!exports.LOCATION_NAME_PATTERN.test(name))
        return { error: exports.LOCATION_NAME_INVALID_CHARS_MESSAGE };
    return { name };
}
function validateLocationName(raw) {
    const result = checkLocationName(raw);
    if ('error' in result) {
        throw new common_1.HttpException({ status: common_1.HttpStatus.BAD_REQUEST, message: result.error }, common_1.HttpStatus.BAD_REQUEST);
    }
    return result.name;
}
function sameLocationNameWhere(name) {
    return (0, typeorm_1.Raw)((alias) => `LOWER(TRIM(${alias})) = LOWER(:locationNameMatch)`, {
        locationNameMatch: name.trim(),
    });
}
