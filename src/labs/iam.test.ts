import { describe, expect, it } from 'vitest';
import { evaluateRole, roles, permissions } from './iam';
describe('IAM role evaluation', () => {
  it('checks all nine role and mission combinations', () => {
    for (const [i, role] of roles.entries())
      for (const [j, permission] of permissions.entries()) {
        expect(evaluateRole(role, permission)).toMatchObject({
          allowed: i >= j,
          minimum: roles[j],
          leastPrivilege: i === j
        });
      }
  });
  it('distinguishes allowed but excessive access', () => {
    expect(evaluateRole('administrator', 'read-ticket').excess).toEqual(['assign-ticket', 'manage-users']);
  });
});
