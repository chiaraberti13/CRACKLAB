/** Synthetic RBAC model. Explicit grants only, deny by default. */
export const permissions = ['read-ticket', 'assign-ticket', 'manage-users'] as const;
export type Permission = (typeof permissions)[number];
export const roles = ['viewer', 'analyst', 'administrator'] as const;
export type Role = (typeof roles)[number];
const grants: Record<Role, readonly Permission[]> = {
  viewer: ['read-ticket'],
  analyst: ['read-ticket', 'assign-ticket'],
  administrator: permissions
};
export function evaluateRole(role: Role, required: Permission) {
  const allowed = grants[role].includes(required);
  const excess = grants[role].filter((permission) => permission !== required);
  // Minimum role must be able to do the task with no smaller available grant set.
  const minimum = roles.find((candidate) => grants[candidate].includes(required))!;
  return { allowed, excess, minimum, leastPrivilege: allowed && role === minimum };
}
