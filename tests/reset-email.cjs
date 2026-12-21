const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('spiel/assets/reset-email.js', 'utf8');
const token = 'a'.repeat(64);
let checks = 0;
for (const hash of [`#token=${token}`, '#token=invalid', '']) {
  const elements = { 'reset-code': { value: '' }, 'reset-method': { value: 'admin' }, 'reset-name-field': { hidden: false } }, calls = [];
  vm.runInNewContext(source, { URLSearchParams, location: { hash, pathname: '/spiel/reset.php' }, document: { getElementById: id => elements[id] }, history: { replaceState: (...args) => calls.push(args) } });
  const valid = hash === `#token=${token}`;
  assert.equal(elements['reset-code'].value, valid ? token : ''); checks++;
  assert.equal(elements['reset-name-field'].hidden, valid); checks++;
  assert.equal(elements['reset-method'].value, valid ? 'email' : 'admin'); checks++;
  assert.equal(calls.length, valid ? 1 : 0); checks++;
  if (valid) { assert.equal(calls[0][2], '/spiel/reset.php'); checks++; }
}
console.log(`${checks} Passwort-Link-Prüfungen bestanden; kein automatisches Zurücksetzen.`);
