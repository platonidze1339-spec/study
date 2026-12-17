import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname,relative} from 'node:path';
import assert from 'node:assert/strict';
const root = resolve(process.argv[2] || 'pages-build');
const source = readFileSync(resolve(root,'sw.js'),'utf8');
const assets = JSON.parse(source.match(/const CORE_ASSETS = (\[.*\]);/)[1]);
for (const path of assets) {
  assert.ok(path.startsWith('./') && existsSync(resolve(root,path)),path);
  if (!path.endsWith('.js')) continue;
  const js = readFileSync(resolve(root,path),'utf8');
  for (const [,dep] of js.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
    const target = relative(root,resolve(dirname(resolve(root,path)),dep)).replaceAll('\\','/');
    assert.ok(assets.includes('./'+target),target);
  }
}
assert.ok(assets.includes('./index.html'));
assert.ok(!existsSync(resolve(root,'supabase/setup.sql')));
await import('../src/views/settings.js');
await import('../src/views/tests.js');
console.log('PASS: offline manifest and imports,', assets.length, 'files');

import {runInNewContext} from 'node:vm';
const scope = 'https://example.test/focus-study/';
const events = {};
const deleted = [];
const cache = new Map();
let failInstall = true;
runInNewContext(source, {
  self: {
    registration:{scope}, clients:{claim(){}},
    addEventListener(name,fn){events[name]=fn;}
  },
  Request, URL,
  caches:{
    keys:async()=>['another-site', 'focus-study:' + scope + ':old'],
    delete:async name=>deleted.push(name),
    open:async()=>({
      addAll:async requests=>{
        if (failInstall) throw new Error('incomplete');
        for (const request of requests) cache.set(request.url, request.url);
      },
      match:async key=>cache.get(key)
    })
  }
});
function fire(name,request) {
  let response;
  const capture = value => { response = value; };
  events[name]({request, waitUntil:capture, respondWith:capture});
  return response;
}
await assert.rejects(fire('install'), /incomplete/);
failInstall=false;
await fire('install');
await fire('activate');
assert.deepEqual(deleted, ['focus-study:' + scope + ':old']);
assert.equal(await fire('fetch',new Request(scope)), scope + 'index.html');
for (const asset of assets) {
  const request = new Request(new URL(asset,scope));
  assert.equal(await fire('fetch',request),request.url);
}
assert.equal(fire('fetch',new Request('https://example.test/other/')),undefined);
console.log('PASS: offline routes, failed install and cache isolation');
