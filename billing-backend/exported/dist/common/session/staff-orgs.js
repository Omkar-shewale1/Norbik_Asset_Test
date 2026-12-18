"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStaffOrgIds = getStaffOrgIds;
exports.isStaffOrg = isStaffOrg;
exports.getCallerOrgId = getCallerOrgId;
exports.canAccessOrg = canAccessOrg;
function getStaffOrgIds() {
    return (process.env.BILLING_STAFF_ORG_IDS ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map(Number)
        .filter((n) => Number.isInteger(n) && n > 0);
}
function isStaffOrg(orgId) {
    const n = Number(orgId);
    return Number.isInteger(n) && n > 0 && getStaffOrgIds().includes(n);
}
function getCallerOrgId(req) {
    const n = Number(req?.authContext?.orgId);
    return Number.isInteger(n) && n > 0 ? n : null;
}
function canAccessOrg(callerOrgId, resourceOrgId) {
    const caller = Number(callerOrgId);
    if (!Number.isInteger(caller) || caller <= 0)
        return false;
    return Number(resourceOrgId) === caller || isStaffOrg(caller);
}
