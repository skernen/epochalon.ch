const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('spiel/assets/verify-email.js', 'utf8');
const token = 'a'.repeat(64);
let checks = 0;
for (const hash of [`#token=${token}`, '#token=invalid', '', `#token=${'b'.repeat(65)}`]) {
  const input = { value: '' }, history = [];
  vm.runInNewContext(source, {
    URLSearchParams,
    location: { hash, pathname: '/unterordner/spiel/verify.php' },
    document: { getElementById: id => { assert.equal(id, 'confirmation'); return input; } },
    history: { replaceState: (...args) => history.push(args) }
  });
  assert.equal(input.value, hash === `#token=${token}` ? token : ''); checks++;
  assert.equal(history.length, hash === `#token=${token}` ? 1 : 0); checks++;
  if (history.length) { assert.equal(history[0][2], '/unterordner/spiel/verify.php'); checks++; }
}
console.log(`${checks} Bestätigungslink-Prüfungen bestanden; keine automatische Bestätigungsanfrage.`);
