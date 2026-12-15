import { describe, expect, it } from 'vitest';
import {
  analyzeIam,
  assignRole,
  effectivePermissions,
  iamSeed,
  revokeRole,
  userViolations,
  type IamUser
} from './iamConsole';

const user = (roles: IamUser['roles']): IamUser => ({ id: 'u', name: 'U', department: 'D', roles });

describe('IAM console engine', () => {
  it('derives effective permissions as the union of role grants, deny by default', () => {
    expect(effectivePermissions(user([]))).toEqual([]);
    expect(effectivePermissions(user(['ap-clerk']))).toEqual(['view-invoices', 'create-vendor']);
    expect(effectivePermissions(user(['ap-clerk', 'payment-approver']))).toEqual([
      'view-invoices',
      'create-vendor',
      'approve-payment'
    ]);
  });

  it('flags the create-vendor + approve-payment toxic combination', () => {
    expect(userViolations(user(['ap-clerk', 'payment-approver']))).toEqual(['sod-pay']);
    expect(userViolations(user(['ap-clerk']))).toEqual([]);
    expect(userViolations(user(['payment-approver']))).toEqual([]);
  });

  it('flags the request-access + approve-access toxic combination', () => {
    expect(userViolations(user(['access-requester', 'access-approver']))).toEqual(['sod-access']);
  });

  it('flags the manage-roles + approve-payment toxic combination', () => {
    expect(userViolations(user(['it-admin', 'payment-approver']))).toEqual(
      expect.arrayContaining(['sod-admin'])
    );
  });

  it('reports the seed directory: Marco and Giulia in violation, Luca clean', () => {
    const a = analyzeIam(iamSeed);
    expect(a.usersInViolation).toBe(2);
    expect(a.totalViolations).toBe(2);
    expect(a.users.find((u) => u.id === 'marco')!.violations).toEqual(['sod-pay']);
    expect(a.users.find((u) => u.id === 'giulia')!.violations).toEqual(['sod-access']);
    expect(a.users.find((u) => u.id === 'luca')!.violations).toEqual([]);
  });

  it('clears a violation when the conflicting role is revoked', () => {
    const next = revokeRole(iamSeed, 'marco', 'payment-approver');
    const a = analyzeIam(next);
    expect(a.users.find((u) => u.id === 'marco')!.violations).toEqual([]);
    expect(a.usersInViolation).toBe(1);
  });

  it('creates a violation when a conflicting role is assigned, and is idempotent', () => {
    const once = assignRole(iamSeed, 'sara', 'ap-clerk'); // sara had payment-approver
    expect(analyzeIam(once).users.find((u) => u.id === 'sara')!.violations).toEqual(['sod-pay']);
    const twice = assignRole(once, 'sara', 'ap-clerk');
    expect(twice.find((u) => u.id === 'sara')!.roles.filter((r) => r === 'ap-clerk')).toHaveLength(1);
  });

  it('lists the sensitive roles a user holds for access review', () => {
    const a = analyzeIam(iamSeed);
    expect(a.users.find((u) => u.id === 'marco')!.sensitiveRoles).toEqual(['ap-clerk', 'payment-approver']);
    expect(a.users.find((u) => u.id === 'luca')!.sensitiveRoles).toEqual([]);
  });

  it('is pure: transforms do not mutate the input', () => {
    const snapshot = JSON.stringify(iamSeed);
    assignRole(iamSeed, 'marco', 'auditor');
    revokeRole(iamSeed, 'marco', 'ap-clerk');
    analyzeIam(iamSeed);
    expect(JSON.stringify(iamSeed)).toBe(snapshot);
  });
});
