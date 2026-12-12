import assert from 'node:assert/strict';

// Fictional evidence for a single change. This demo makes no network requests.
const required = ['tests', 'behavior', 'review', 'approval'];

function blockers(candidate, evidence) {
  return required.filter(kind => {
    const result = evidence[kind];
    return !result?.passed ||
      result.repository !== candidate.repository ||
      result.pullRequest !== candidate.pullRequest ||
      result.commit !== candidate.commit;
  });
}

function passingEvidence(candidate) {
  return Object.fromEntries(required.map(kind => [kind, { ...candidate, passed: true }]));
}

function check(label, candidate, evidence, expected) {
  const missing = blockers(candidate, evidence);
  assert.deepEqual(missing, expected);
  const decision = missing.length ? 'Blocked on ' + missing.join(', ') : 'Eligible';
  console.log(label + ': ' + decision);
}

const original = { repository: 'sample/calendar', pullRequest: 42, commit: 'a1b2c3d' };
const revised = { ...original, commit: 'e4f5a6b' };
const previous = passingEvidence(original);
const current = passingEvidence(revised);

check('Same revision', original, previous, []);
check('New commit', revised, previous, required);
check('Old review', revised, { ...current, review: previous.review }, ['review']);
check('Failed behavior check', revised, {
  ...current,
  behavior: { ...current.behavior, passed: false },
}, ['behavior']);
check('Missing approval', revised, { ...current, approval: undefined }, ['approval']);
check('Different repository', { ...revised, repository: 'sample/agenda' }, current, required);
check('Different pull request', { ...revised, pullRequest: 43 }, current, required);
