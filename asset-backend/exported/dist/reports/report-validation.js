"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportValidationPipe = void 0;
exports.IsOptionalDateOnly = IsOptionalDateOnly;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
function IsOptionalDateOnly() {
    const options = { message: '$property must be a valid date (YYYY-MM-DD)' };
    return (0, common_1.applyDecorators)((0, class_validator_1.IsOptional)(), (0, class_validator_1.ValidateIf)((_, value) => value !== ''), (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/, options), (0, class_validator_1.IsISO8601)({ strict: true }, options));
}
const firstMessage = (errors) => {
    for (const error of errors) {
        const own = Object.values(error.constraints ?? {})[0];
        if (own)
            return own;
        if (error.children?.length)
            return firstMessage(error.children);
    }
    return 'Validation failed';
};
exports.reportValidationPipe = new common_1.ValidationPipe({
    exceptionFactory: (errors) => new common_1.BadRequestException(firstMessage(errors)),
});
