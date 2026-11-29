import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractNotes, parseArgs, validateTag } from './release-metadata.mjs';

test('parseArgs reads --tag and --notes', () => {
  assert.deepEqual(parseArgs(['--tag', 'v1.2.3', '--notes', 'out.md']), {
    tag: 'v1.2.3',
    notes: 'out.md'
  });
});

test('validateTag enforces SemVer and version match', () => {
  assert.deepEqual(validateTag('v1.2.3', '1.2.3'), []);
  assert.equal(validateTag('1.2.3', '1.2.3').length, 1);
  assert.equal(validateTag('v9.9.9', '1.2.3').length, 1);
  assert.equal(validateTag('v01.2.3', '01.2.3').length, 1);
});

test('extractNotes returns a version section or null', () => {
  const changelog = ['# Changelog', '', '## [1.2.3] - 2026-10-30', '- a change', '', '## [1.0.0]', '- old'].join('\n');
  assert.equal(extractNotes(changelog, '1.2.3'), '- a change');
  assert.equal(extractNotes(changelog, '2.0.0'), null);
  assert.equal(extractNotes('## [1.2.3] - 2026-10-30\n\n## [1.0.0]\n- old', '1.2.3'), null);
});

test('extractNotes rejects malformed dates and duplicate version sections', () => {
  assert.equal(extractNotes('## [1.2.3]-garbage\n- change', '1.2.3'), null);
  assert.equal(extractNotes('## [1.2.3] - 2026-02-30\n- change', '1.2.3'), null);
  assert.equal(extractNotes('## [1.2.3] - 2026-10-30\n- first\n## [1.2.3] - 2026-10-31\n- second', '1.2.3'), null);
  assert.equal(extractNotes('## [1.2.3] - 2026-10-30\r\n- change\r\n', '1.2.3'), '- change');
});
