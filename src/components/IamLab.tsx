import { useState } from 'react';
import { evaluateRole, permissions, roles, type Permission, type Role } from '../labs/iam';
import type { Language } from '../store';

export const IAM_LAB_SLUG = 'privilegi-iam';
export const iamTitle = { it: 'IAM: privilegio minimo', en: 'IAM: least privilege' };
export function IamLab({ language }: { language: Language }) {
  const t = (it: string, en: string) => (language === 'it' ? it : en);
  const [role, setRole] = useState<Role>('viewer');
  const [permission, setPermission] = useState<Permission>('assign-ticket');
  const [guess, setGuess] = useState<boolean | null>(null);
  const [revealed, setRevealed] = useState(false);
  const roleNames = {
    viewer: t('Lettore', 'Viewer'),
    analyst: t('Analista', 'Analyst'),
    administrator: t('Amministratore', 'Administrator')
  };
  const permissionNames = {
    'read-ticket': t('Leggere ticket', 'Read ticket'),
    'assign-ticket': t('Assegnare ticket', 'Assign ticket'),
    'manage-users': t('Gestire utenti', 'Manage users')
  };
  const result = evaluateRole(role, permission);
  function clear() {
    setGuess(null);
    setRevealed(false);
  }
  return (
    <article className="panel space-y-4">
      <h2>{iamTitle[language]}</h2>
      <p>
        {t(
          'Console IAM sintetica: scegli un ruolo per svolgere una missione. Non modifica account reali.',
          'Synthetic IAM console: choose a role for a mission. No real accounts are changed.'
        )}
      </p>
      <label className="block">
        {t('Missione', 'Mission')}
        <select
          className="ds-select block w-full"
          value={permission}
          onChange={(event) => {
            setPermission(event.target.value as Permission);
            clear();
          }}
        >
          {permissions.map((p) => (
            <option key={p} value={p}>
              {permissionNames[p]}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        {t('Ruolo assegnato', 'Assigned role')}
        <select
          className="ds-select block w-full"
          value={role}
          onChange={(event) => {
            setRole(event.target.value as Role);
            clear();
          }}
        >
          {roles.map((r) => (
            <option key={r} value={r}>
              {roleNames[r]}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>{t('Il ruolo consente la missione?', 'Does the role allow the mission?')}</legend>
        {[true, false].map((value) => (
          <label key={String(value)} className="flex gap-2 items-center">
            <input
              type="radio"
              name="iam-prediction"
              checked={guess === value}
              onChange={() => {
                setGuess(value);
                setRevealed(false);
              }}
            />
            {value ? t('Sì', 'Yes') : t('No', 'No')}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="ds-btn ds-btn-primary"
          disabled={guess === null}
          onClick={() => setRevealed(true)}
        >
          {t('Verifica previsione', 'Check prediction')}
        </button>
        <button
          type="button"
          className="ds-btn"
          onClick={() => {
            setRole('viewer');
            setPermission('assign-ticket');
            clear();
          }}
        >
          {t('Azzera', 'Reset')}
        </button>
      </div>
      {revealed && (
        <section role="status" className="rounded-lg border border-stroke p-3 space-y-2">
          <strong>
            {guess === result.allowed
              ? t('Previsione corretta', 'Correct prediction')
              : t('Previsione errata', 'Incorrect prediction')}
          </strong>
          <p>
            {result.allowed
              ? t('Operazione consentita', 'Operation allowed')
              : t('Operazione negata', 'Operation denied')}
          </p>
          <p>
            {t('Ruolo minimo disponibile:', 'Minimum available role:')} {roleNames[result.minimum]}
          </p>
          <p>
            {result.leastPrivilege
              ? t(
                  'Il ruolo è il minimo disponibile per la missione.',
                  'The role is the minimum available for the mission.'
                )
              : t(
                  'Rivedi il ruolo: autorizzazione e privilegio minimo non sono equivalenti.',
                  'Review the role: authorization and least privilege are not equivalent.'
                )}
          </p>
          <p>
            {t('Altri permessi del ruolo:', 'Other role permissions:')}{' '}
            {result.excess.map((p) => permissionNames[p]).join(', ') || t('Nessuno', 'None')}
          </p>
          <p>
            {t(
              'Il modello non include ambiti, condizioni o permessi ereditati: verifica sempre il contesto reale.',
              'The model omits scopes, conditions and inherited permissions: always verify real context.'
            )}
          </p>
        </section>
      )}
      <a className="ds-btn" href="/verifica/">
        {t('Verifica competenze', 'Assess skills')}
      </a>
    </article>
  );
}
