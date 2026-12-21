import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeStudy, studyChanges } from '../src/store/merge.js';

const row = id => ({id, title:id.toUpperCase()});
const rows = ids => [...ids].map(row);
const renamed = (list, id) => list.map(r => r.id === id ? {...r, title:'Edited'} : r);

function mergeBoth(base, left, right) {
  const result = mergeStudy(base, left, right);
  assert.deepEqual(result, mergeStudy(base, right, left), 'independent of which device syncs');
  assert.equal(new Set(result.map(r => r.id)).size, result.length, 'never duplicate a row');
  return result;
}

test('renaming a topic keeps an insertion at the start, between topics, or at the end', () => {
  for (const ids of ['xab','axb','abx']) {
    const merged = mergeBoth(rows('ab'), renamed(rows('ab'), 'b'), rows(ids));
    assert.deepEqual(merged, renamed(rows(ids), 'b'));
  }
});

test('both devices can add topics in the same or different gaps without losing either sequence', () => {
  const merged = mergeBoth(rows('abc'), rows('axybzc'), rows('aubvwc')).map(r => r.id);
  assert.deepEqual(merged.filter(id => 'axybzc'.includes(id)), [...'axybzc']);
  assert.deepEqual(merged.filter(id => 'aubvwc'.includes(id)), [...'aubvwc']);
  assert.deepEqual([...merged].sort(), [...'abcxyzuvw'].sort());
  assert.deepEqual(mergeBoth(rows('ab'), rows('axb'), renamed(rows('axb'),'b')), renamed(rows('axb'),'b'));
});

test('compatible reorder, deletion and insertion preserve their intended positions', () => {
  assert.deepEqual(mergeBoth(rows('abc'), rows('bac'), rows('abcx')), rows('bacx'));
  assert.deepEqual(mergeBoth(rows('abcd'), rows('abd'), rows('axbcd')), rows('axbd'));
  assert.deepEqual(mergeBoth(rows('abc'), rows('ac'), renamed(rows('abc'),'c')), renamed(rows('ac'),'c'));
  assert.deepEqual(mergeBoth(rows('abc'), rows('bac'), renamed(rows('abc'),'a')), renamed(rows('bac'),'a'));
});

test('opposing order constraints and delete-vs-edit require confirmation in both directions', () => {
  for (const [base,left,right] of [
    [rows('ab'), rows('ba'), rows('axb')],
    [rows('abc'), rows('bac'), rows('acb')],
    [rows('ab'), rows('a'), renamed(rows('ab'),'b')],
    [rows('ab'), rows('axb'), rows('xab')],
  ]) {
    assert.throws(() => mergeStudy(base,left,right), /Конфликт/);
    assert.throws(() => mergeStudy(base,right,left), /Конфликт/);
  }
});

test('insertion positions survive all 25 pairs of gaps, including adjacent and empty base lists', () => {
  for (let i=0;i<5;i++) for (let j=0;j<5;j++) {
    const base=rows('abcd'), left=rows('abcd'), right=rows('abcd');
    left.splice(i,0,...rows('xy')); right.splice(j,0,...rows('uv'));
    const output=mergeBoth(base,left,right);
    assert.deepEqual(output.filter(r => !'uv'.includes(r.id)),left);
    assert.deepEqual(output.filter(r => !'xy'.includes(r.id)),right);
  }
  const combined=mergeBoth([],rows('abc'),rows('xyz'));
  assert.deepEqual(combined.filter(r=>'abc'.includes(r.id)),rows('abc'));
  assert.deepEqual(combined.filter(r=>'xyz'.includes(r.id)),rows('xyz'));
});

test('patches skip key-order-only changes and retain leaf, array and deletion semantics', () => {
  const before = {course:{topics:rows('ab'), prefs:{a:1,b:2}, grid:[[1,2]]}, retired:'value'};
  const after = {course:{prefs:{b:2,a:1}, grid:[[1,2]], topics:renamed(rows('ab'),'b')}, added:null};
  assert.deepEqual(studyChanges(before,structuredClone(before)),[]);
  assert.deepEqual(studyChanges(before,after),[
    {path:['course','topics','1','title'],value:'Edited'},
    {path:['retired'],value:undefined},
    {path:['added'],value:null}
  ]);
  assert.deepEqual(studyChanges(rows('ab'),rows('ba')),[{path:[],value:rows('ba')}]);
  assert.deepEqual(studyChanges({tags:['a']},{tags:['a','b']}),[{path:['tags'],value:['a','b']}]);
  assert.deepEqual(studyChanges({grid:[{b:2,a:1}]},{grid:[{a:1,b:2}]}),[]);
});
