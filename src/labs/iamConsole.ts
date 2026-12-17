/**
 * Deterministic, side-effect-free engine for the IAM console lab. It models a synthetic identity
 * governance console: a directory of users, their assigned roles, the permissions those roles
 * grant, and a separation-of-duties (SoD) policy of toxic permission combinations. From a user's
 * roles it derives their effective permissions and any SoD violations. The component never
 * hardcodes a verdict: it reads this, and logs each assign/revoke as an audit-trail entry.
 *
 * Everything is SYNTHETIC. Users are `@corp.example` identities, no real directory is contacted
 * and nothing is granted anywhere. The teaching points are authorization (not authentication),
 * least privilege, separation of duties, access review and the audit trail.
 */

export const IAM_CONSOLE_SLUG = 'console-iam';
export const IAM_CONSOLE_DATASET_VERSION = '2026-12-15.1';

export const iamPermissions = [
  'view-invoices',
  'create-vendor',
  'approve-payment',
  'request-access',
  'approve-access',
  'manage-roles'
] as const;
export type IamPermission = (typeof iamPermissions)[number];

export const iamRoleIds = [
  'auditor',
  'ap-clerk',
  'payment-approver',
  'access-requester',
  'access-approver',
  'it-admin'
] as const;
export type IamRoleId = (typeof iamRoleIds)[number];

export interface IamRole {
  permissions: readonly IamPermission[];
  /** Sensitive roles grant a control-relevant permission and deserve closer review. */
  sensitive: boolean;
}

export const iamRoles: Record<IamRoleId, IamRole> = {
  auditor: { permissions: ['view-invoices'], sensitive: false },
  'ap-clerk': { permissions: ['view-invoices', 'create-vendor'], sensitive: true },
  'payment-approver': { permissions: ['view-invoices', 'approve-payment'], sensitive: true },
  'access-requester': { permissions: ['request-access'], sensitive: false },
  'access-approver': { permissions: ['approve-access'], sensitive: true },
  'it-admin': { permissions: ['manage-roles'], sensitive: true }
};

/** A toxic combination: no single identity should hold both permissions at once. */
export const sodRuleIds = ['sod-pay', 'sod-access', 'sod-admin'] as const;
export type SodRuleId = (typeof sodRuleIds)[number];

export interface SodRule {
  a: IamPermission;
  b: IamPermission;
}

export const sodRules: Record<SodRuleId, SodRule> = {
  // Create a vendor and approve its payment → one person can pay a fake vendor.
  'sod-pay': { a: 'create-vendor', b: 'approve-payment' },
  // Request access and approve it → one person can grant themselves anything.
  'sod-access': { a: 'request-access', b: 'approve-access' },
  // Manage roles and approve payments → an admin can self-grant a payment approval.
  'sod-admin': { a: 'manage-roles', b: 'approve-payment' }
};

export interface IamUser {
  id: string;
  name: string;
  department: string;
  roles: readonly IamRoleId[];
}

export interface UserAnalysis {
  id: string;
  effective: IamPermission[];
  violations: SodRuleId[];
  /** Sensitive roles the user holds (for access-review attention). */
  sensitiveRoles: IamRoleId[];
}

export interface IamAnalysis {
  users: UserAnalysis[];
  totalViolations: number;
  usersInViolation: number;
}

/** The seed directory. Two users carry a textbook SoD violation; one is clean. */
export const iamSeed: readonly IamUser[] = [
  { id: 'marco', name: 'Marco Rossi', department: 'Finance', roles: ['ap-clerk', 'payment-approver'] },
  {
    id: 'giulia',
    name: 'Giulia Bianchi',
    department: 'IT Service Desk',
    roles: ['access-requester', 'access-approver']
  },
  { id: 'luca', name: 'Luca Verdi', department: 'Internal Audit', roles: ['auditor'] },
  { id: 'sara', name: 'Sara Neri', department: 'Finance', roles: ['payment-approver'] },
  { id: 'admin', name: 'Admin Service', department: 'IT', roles: ['it-admin'] }
];

/** Effective permissions of a user: the union of their roles' grants, deny by default. */
export function effectivePermissions(user: IamUser): IamPermission[] {
  const set = new Set<IamPermission>();
  for (const r of user.roles) for (const p of iamRoles[r].permissions) set.add(p);
  return iamPermissions.filter((p) => set.has(p));
}

/** SoD rules a user violates: they hold both permissions of a toxic combination. */
export function userViolations(user: IamUser): SodRuleId[] {
  const eff = new Set(effectivePermissions(user));
  return sodRuleIds.filter((id) => eff.has(sodRules[id].a) && eff.has(sodRules[id].b));
}

/** Analyze the whole directory. Pure: the same users always map to the same report. */
export function analyzeIam(users: readonly IamUser[]): IamAnalysis {
  let totalViolations = 0;
  let usersInViolation = 0;
  const perUser = users.map((u) => {
    const violations = userViolations(u);
    totalViolations += violations.length;
    if (violations.length > 0) usersInViolation += 1;
    const sensitiveRoles = u.roles.filter((r) => iamRoles[r].sensitive);
    return { id: u.id, effective: effectivePermissions(u), violations, sensitiveRoles };
  });
  return { users: perUser, totalViolations, usersInViolation };
}

/** Assign a role to a user (idempotent). Pure: returns a new array. */
export function assignRole(users: readonly IamUser[], userId: string, role: IamRoleId): IamUser[] {
  return users.map((u) =>
    u.id === userId && !u.roles.includes(role) ? { ...u, roles: [...u.roles, role] } : { ...u }
  );
}

/** Revoke a role from a user. Pure: returns a new array. */
export function revokeRole(users: readonly IamUser[], userId: string, role: IamRoleId): IamUser[] {
  return users.map((u) => (u.id === userId ? { ...u, roles: u.roles.filter((r) => r !== role) } : { ...u }));
}
