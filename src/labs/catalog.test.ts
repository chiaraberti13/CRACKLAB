import { describe, expect, it } from 'vitest';
import { labs } from './catalog';
import { AUTH_LAB_SLUG } from './authEvents';
import { CA_LAB_SLUG } from './conditionalAccess';
import { CASE_REPLAY_SLUG } from './caseReplay';
import { FED_LAB_SLUG } from './federation';
import { IAM_CONSOLE_SLUG } from './iamConsole';
import { LOCKOUT_LAB_SLUG } from './lockout';
import { MFA_LAB_SLUG } from './mfaPush';
import { PORTAL_LAB_SLUG } from './accessPortal';
import { SIEM_LAB_SLUG } from './siem';
import { VAULT_LAB_SLUG } from './vault';
import { IAM_LAB_SLUG } from '../components/IamLab';

describe('specialist catalog', () => {
  it('covers every implemented specialist route exactly once, in both languages', () => {
    expect(labs.map((lab) => lab.slug).sort()).toEqual(
      [
        AUTH_LAB_SLUG,
        CA_LAB_SLUG,
        CASE_REPLAY_SLUG,
        FED_LAB_SLUG,
        IAM_CONSOLE_SLUG,
        LOCKOUT_LAB_SLUG,
        MFA_LAB_SLUG,
        PORTAL_LAB_SLUG,
        SIEM_LAB_SLUG,
        VAULT_LAB_SLUG,
        IAM_LAB_SLUG
      ].sort()
    );
    for (const lab of labs) {
      for (const language of ['it', 'en'] as const) {
        expect(Object.values(lab[language]).every((text) => text.trim().length > 0)).toBe(true);
      }
    }
  });
});
