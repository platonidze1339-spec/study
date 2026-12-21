import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { idb } from '../src/store/idb.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

function personalStore() {
  const StudyStore = store.constructor;
  const local = new StudyStore();
  local.mode = 'personal';
  local.workspace = structuredClone(PERSONAL_EMPTY_DATA);
  local.workspace.student = {name:'Тест',school:'Школа',grade:'11'};
  local.change = 1;
  local.dirty = true;
  return local;
}

test('simultaneous flushes of one workspace revision share one durable write', async t => {
  const local = personalStore();
  let calls = 0, persisted, announcements = 0;
  local.onLocalCommit = () => announcements++;
  t.mock.method(idb, 'saveWorkspace', async (mode, workspace) => {
    assert.equal(mode, 'personal');
    if (++calls === 1) {
      persisted = structuredClone(workspace);
      return 'revision-1';
    }
    await new Promise(resolve => setImmediate(resolve));
    throw new DOMException('test storage quota exhausted', 'QuotaExceededError');
  });
  const result = await Promise.all([local.commitToIndexedDb(2),local.commitToIndexedDb(2)]);
  assert.deepEqual(result,[true,true]);
  assert.equal(calls,1);
  assert.equal(announcements,1);
  assert.deepEqual(persisted.student, local.workspace.student);
  assert.equal(local.dirty,false);
  assert.equal(local.saveFailed,false);
});

test('a later edit is saved separately and a stale completion cannot mark it saved', async t => {
  const local = personalStore();
  let releasePrevious;
  const previous = new Promise(resolve => { releasePrevious = resolve; });
  let releaseLatest;
  const latest = new Promise(resolve => { releaseLatest = resolve; });
  const names = [], requests = [previous,latest], committed = [];
  local.onLocalCommit = () => committed.push(local.workspace.student.name);
  t.mock.method(idb, 'saveWorkspace', async (_, workspace) => {
    const index = names.push(workspace.student.name) - 1;
    await requests[index];
    return 'revision-' + index;
  });
  const first = local.commitToIndexedDb(2);
  local.workspace.student.name = 'Новая запись';
  local.change++;
  const second = local.commitToIndexedDb(2);
  releasePrevious();
  assert.equal(await first,false);
  assert.equal(local.dirty,true);
  assert.deepEqual(committed,[]);
  releaseLatest();
  assert.equal(await second,true);
  assert.deepEqual(names,['Тест','Новая запись']);
  assert.deepEqual(committed,['Новая запись']);
  assert.equal(local.dirty,false);
});

test('a real quota failure stays visible and a subsequent retry persists the same revision', async t => {
  const local = personalStore();
  let calls = 0, stored;
  t.mock.method(idb,'saveWorkspace',async (_,workspace) => {
    if (++calls === 1) throw new DOMException('Недостаточно места','QuotaExceededError');
    stored = structuredClone(workspace);
    return 'revision-retried';
  });
  assert.equal(await local.commitToIndexedDb(2),false);
  assert.equal(local.dirty,true);
  assert.equal(local.saveFailed,true);
  assert.match(local.localStatus,/Не сохранено/);
  assert.equal(await local.commitToIndexedDb(2),true);
  assert.equal(calls,2);
  assert.equal(local.dirty,false);
  assert.equal(local.saveFailed,false);
  assert.deepEqual(stored.student,local.workspace.student);
});

test('text fallback does not claim blocked storage saved and a retry is readable after reload', async t => {
  const local=personalStore();
  local.idbFallbackActive=true;
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const data = new Map();
  let blocked = true;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem(key,value) {
      if (blocked) throw new DOMException('Хранилище закрыто','SecurityError');
      data.set(key,value);
    },
    getItem:key=>data.get(key) ?? null
  }});
  t.after(() => {
    if(previous) Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  });
  assert.equal(await local.commitToIndexedDb(2),false);
  assert.equal(local.dirty,true);
  assert.equal(local.saveFailed,true);
  assert.equal(data.size,0);
  blocked=false;
  assert.equal(await local.commitToIndexedDb(2),true);
  const reopened=personalStore();
  assert.deepEqual(reopened.loadFallbackLocalStorage('personal').student,local.workspace.student);
  assert.match(local.localStatus,/только текст/);
});

test('a replaced workspace object does not share the previous save even with the same edit counter', async t => {
  const local = personalStore();
  let releasePrevious, releaseLatest;
  const previous = new Promise(resolve => { releasePrevious=resolve; });
  const latest = new Promise(resolve => { releaseLatest=resolve; });
  const payloads = [], persisted = [];
  t.mock.method(idb,'saveWorkspace',async (mode,payload) => {
    const index = payloads.push(payload) - 1;
    await (index===0 ? previous : latest);
    persisted.push({mode,student:payload.student.name});
    return 'revision-' + index;
  });
  const first = local.commitToIndexedDb(2);
  const oldObject = local.workspace;
  local.workspace = structuredClone(oldObject);
  local.workspace.student.name = 'Другой профиль';
  const second = local.commitToIndexedDb(2);
  releasePrevious();
  assert.equal(await first,false);
  assert.equal(local.dirty,true);
  releaseLatest();
  assert.equal(await second,true);
  assert.deepEqual(payloads,[oldObject,local.workspace]);
  assert.deepEqual(persisted.map(record=>record.student),['Тест','Другой профиль']);
  assert.equal(local.dirty,false);
});

test('same edit counter with a different known IndexedDB revision does not join an older write', async t => {
  const local = personalStore();
  const prior = idb.versions.get('personal');
  t.after(() => prior===undefined ? idb.versions.delete('personal') : idb.versions.set('personal',prior));
  idb.versions.set('personal','revision-before');
  const observed = [];
  let release;
  const gate = new Promise(resolve => { release=resolve; });
  t.mock.method(idb,'saveWorkspace',async mode => {
    observed.push(idb.versions.get(mode));
    if(observed.length===1) await gate;
    return 'version-' + observed.length;
  });
  const first = local.commitToIndexedDb(2);
  idb.versions.set('personal','newly-observed-revision');
  const second = local.commitToIndexedDb(2);
  release();
  await Promise.all([first,second]);
  assert.deepEqual(observed,['revision-before','newly-observed-revision']);
});

test('switching mode waits for the current pending save before persisting the new mode', async t => {
  const local=personalStore();
  let release;
  const gate = new Promise(resolve => { release=resolve; });
  const operations=[];
  t.mock.method(idb,'saveWorkspace', async mode => {
    operations.push('write:' + mode);
    await gate;
    return 'saved-personal';
  });
  t.mock.method(idb,'getWorkspace', async mode => {
    operations.push('load:' + mode);
    return structuredClone(PERSONAL_EMPTY_DATA);
  });
  t.mock.method(idb,'setMeta', async (key,mode) => {
    operations.push(key + ':' + mode);
  });
  const commit=local.commitToIndexedDb(2);
  const switched=local.setAppMode('demo');
  assert.equal(local.mode,'personal');
  assert.deepEqual(operations,['write:personal']);
  release();
  assert.equal(await commit,true);
  assert.equal(await switched,true);
  assert.equal(local.mode,'demo');
  assert.deepEqual(operations,['write:personal','load:demo','activeMode:demo']);
});
