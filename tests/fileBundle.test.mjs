// Guard the Windows double-click entry point as well as the ES-module PWA.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { Script } from 'node:vm';
import { posix } from 'node:path';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8').replace(/\r\n/g, '\n');
const slash = path => path.replaceAll('\\', '/');
const manifest = 'content/tests/manifest.js'; // The build inlines these fixtures separately.
const bundlePath = 'dist/app.file-bundle.js';

function dependencies(path, source) {
  // Static ES imports, including multiline declarations and bare side-effect imports.
  const imports = /^\s*import\s+(?:(?:[^'";]+?)\s+from\s*)?['"](\.[^'"\r\n]+)['"]/gm;
  return [...source.matchAll(imports)].map(m => posix.normalize(posix.join(posix.dirname(path), m[1])));
}

function reachable() {
  const found = new Set();
  function visit(path) {
    if (path === manifest || found.has(path)) return;
    found.add(path);
    for (const dep of dependencies(path, read(path))) visit(dep);
  }
  visit('src/app.js');
  return found;
}

function checkList(paths, needed) {
  assert.equal(new Set(paths).size, paths.length, 'duplicate module in classic bundle');
  for (const path of needed) assert.ok(paths.includes(path), 'missing classic module: ' + path);
}

// Compare exactly the source that survives the existing classic-script transform.
function classicBody(source) {
  return source.replace(/^\s*import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+(const|let|var|function|class)\s+/gm, '$1 ').trim();
}

function checkBundle(bundle, needed, getSource) {
  new Script(bundle, { filename: bundlePath }); // Parse as a classic script, not an ES module.
  const markers = [...bundle.matchAll(/^\/\/ --- (src[\\/][^\n]+?\.js) ---\n/gm)];
  const names = markers.map(m => slash(m[1]));
  checkList(names, needed);
  markers.forEach((m, n) => {
    const end = markers[n + 1]?.index ?? bundle.lastIndexOf('})();');
    const actual = bundle.slice(m.index + m[0].length, end).trim();
    assert.ok(actual === classicBody(getSource(names[n])), 'stale classic module: ' + names[n]);
  });
}

test('every application import is registered for the Windows classic entry point', () => {
  const order = read('sync-tests.ps1').match(/^\$moduleOrder\s*=\s*@\(([\s\S]*?)^\)/m);
  assert.ok(order, 'cannot find build module order');
  checkList([...order[1].matchAll(/'([^']+\.js)'/g)].map(m => slash(m[1])), reachable());
});

test('generated classic bundle parses and matches the current source modules', {
  skip: existsSync(new URL(bundlePath, root)) ? false : 'Build first with ./sync-tests.ps1',
}, () => checkBundle(read(bundlePath), reachable(), read));

test('guard rejects a missing, duplicated or stale module without changing files', () => {
  const path = 'src/a.js';
  const single = '(function () {\n// --- src/a.js ---\nconst n=1;\n})();';
  checkBundle(single, [path], () => 'export const n=1;');
  assert.throws(() => checkBundle(single, [path, 'src/b.js'], () => ''), /missing classic module/);
  assert.throws(() => checkList([path, path], [path]), /duplicate module/);
  assert.throws(() => checkBundle(single, [path], () => 'export const n=2;'), /stale classic module/);
  assert.deepEqual(dependencies('src/a.js', "import {\n  b\n} from './b.js';\nimport '../x.js';"),
    ['src/b.js', 'x.js']);
});
