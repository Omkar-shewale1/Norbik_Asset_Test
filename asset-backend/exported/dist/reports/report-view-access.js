"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SERIAL_REPORT_SUBMODULE = exports.CATEGORY_TRACING_SUBMODULE = void 0;
exports.assertReportView = assertReportView;
const common_1 = require("@nestjs/common");
exports.CATEGORY_TRACING_SUBMODULE = {
    department: 'Department Wise',
    branch: 'Branch Wise',
    item: 'Item Wise',
};
exports.SERIAL_REPORT_SUBMODULE = {
    status: 'Asset Status Wise',
    working_condition: 'Working Condition Wise',
    ownership: 'Ownership Type Wise',
    purchase_month: 'Purchase Month Wise',
    asset_register: 'Asset Register',
    item_ownership_matrix: 'Item Ownership Matrix',
};
const norm = (value) => String(value ?? '').trim().toLowerCase();
async function assertReportView(policyBuilder, req, moduleName, submoduleName, action = "VIEW") {
    if (!submoduleName)
        throw new common_1.ForbiddenException('You do not have permission');
    const authContext = req?.authContext;
    if (!authContext)
        throw new common_1.UnauthorizedException();
    const schema = authContext.organizationSchema;
    const roleId = authContext.roleId;
    if (!/^org_[A-Za-z0-9_]+$/.test(schema || '') ||
        roleId === null ||
        roleId === undefined ||
        !Number.isFinite(Number(roleId))) {
        throw new common_1.ForbiddenException('You do not have permission');
    }
    let permissions;
    try {
        permissions = await policyBuilder.getPoliciesByRole(String(roleId), schema);
    }
    catch {
        throw new common_1.ForbiddenException('You do not have permission');
    }
    const mod = permissions?.modules?.find((m) => norm(m?.name) === norm(moduleName));
    const allowed = mod?.submodules?.some((s) => norm(s?.name) === norm(submoduleName) &&
        s?.actions?.some((a) => norm(a?.code) === norm(action) && a?.isAllowed === true));
    if (!allowed)
        throw new common_1.ForbiddenException('You do not have permission');
}
