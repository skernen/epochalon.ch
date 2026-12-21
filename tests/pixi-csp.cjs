'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ console, navigator: { userAgent: 'Node CSP regression' }, setTimeout, clearTimeout }, { codeGeneration: { strings: false, wasm: false } });
const run = source => vm.runInContext(source, context);
run(fs.readFileSync(path.join(root, 'spiel/assets/vendor/pixi.min.js'), 'utf8'));
assert.throws(() => run('PIXI.AbstractRenderer.prototype._unsafeEvalCheck()'), /unsafe-eval/);
run(fs.readFileSync(path.join(root, 'spiel/assets/vendor/pixi-unsafe-eval.min.js'), 'utf8'));
run('PIXI.AbstractRenderer.prototype._unsafeEvalCheck(); PIXI.UboSystem.prototype._systemCheck();');
run(fs.readFileSync(path.join(root, 'spiel/assets/pixi-config.js'), 'utf8'));
assert.equal(run('PIXI.loadTextures.config.preferWorkers'), false);
assert.equal(run('PIXI.loadTextures.config.preferCreateImageBitmap'), false);
assert.equal(run("PIXI.Assets.loader.parsers[0].name"), 'epochalonSvgImage');
assert.equal(run("PIXI.Assets.loader.parsers[0].test('assets/resource-wood.svg?v=2')"), true);
assert.equal(run("PIXI.Assets.loader.parsers[0].test('assets/terrain-grass.png')"), false);
assert.throws(() => run('new Function("return 1")'), /Code generation from strings disallowed/);
for (const file of ['spiel/index.php', 'spiel/referenz.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].split('?')[0]);
  assert.deepEqual(scripts.slice(0, 3), ['assets/vendor/pixi.min.js', 'assets/vendor/pixi-unsafe-eval.min.js', 'assets/pixi-config.js']);
}
const policy = fs.readFileSync(path.join(root, 'spiel/private/bootstrap.php'), 'utf8').match(/header\("Content-Security-Policy: ([^"]+)"\)/)[1];
assert(!policy.includes('unsafe-eval') && !policy.includes('unsafe-inline'));
console.log('PixiJS: Fehler ohne Modul reproduziert, Startprüfung mit Modul bestanden; dynamische Codeauswertung bleibt gesperrt. Beide Skriptreihenfolgen und strikte CSP geprüft.');
