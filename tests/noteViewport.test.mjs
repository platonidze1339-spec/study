// Run with node tests/noteViewport.test.mjs. No browser or dependencies required.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(process.argv[2] || new URL('../src/views/noteViewport.js', import.meta.url), 'utf8');
const program = source.replace(/^export function /gm, 'function ');
const regression = readFileSync(new URL('./swipe-fixture.js', import.meta.url), 'utf8');
console.log(runInNewContext(program + '\n' + regression, {}));
