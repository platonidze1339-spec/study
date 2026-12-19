import test from 'node:test';
import assert from 'node:assert/strict';
import {editFamily, familyExample, layoutFamily, normalizeFamily} from '../src/utils/familyTree.js';
import {normalizeChronology} from '../src/utils/chronology.js';
import {blockText,noteHistory} from '../src/utils/noteBlocks.js';
import {renderChronology} from '../src/views/chronology.js';
import {noteTaskPrompt, parseNoteAnswer} from '../src/views/noteAssistant.js';

test('both sets of grandparents, a couple and siblings have one card per person',()=>{
  const tree=familyExample();
  const {points,families}=layoutFamily(tree);
  assert.deepEqual(points.map(p=>p.y),[0,0,0,0,1,1,2,2]);
  assert.deepEqual(families.find(f=>f.parents.includes(4)).children,[6,7]);
  for(const a of points) for(const b of points) if(a.i!==b.i && a.y===b.y)
    assert.ok(Math.abs(a.x-b.x)>=1-1e-8);
  const review=renderChronology(tree,'review',true);
  assert.equal(review.match(/ct-name nb-conceal/g).length,8);
  assert.equal(review.match(/ft-pair partners/g).length,3);
  assert.doesNotMatch(review,/ft-jump|data-tree="edit"/);
  assert.equal(renderChronology(tree,'review').match(/ct-dates nb-conceal/g).length,8);
  assert.match(blockText(tree),/Родители — Андрей, Ирина/);
});

test('add ancestors in reverse order, link existing people and distinguish half-siblings',()=>{
  let tree=normalizeFamily({nodes:[{name:'Я'}]});
  const update=(action,index,data)=>{tree={...tree,...editFamily(tree,action,index,data)};};
  update('parent',0,{name:'А'});
  update('parent',0,{name:'Б'});
  update('partner',1,{existing:2});
  update('sibling',0,{name:'Сестра'});
  update('partner',1,{name:'В'});
  update('child',1,{name:'Брат',other:4});
  assert.deepEqual(tree.nodes[3].parents,[1,2]);
  assert.deepEqual(tree.nodes[5].parents,[1,4]);
  const {points,families}=layoutFamily(tree);
  assert.deepEqual(points.map(p=>p.y),[1,0,0,1,0,1]);
  assert.deepEqual(families.map(f=>f.children),[[0,3],[5]]);
  for(const partner of [2,4]) {
    assert.ok(Math.abs(Math.abs(points[1].x-points[partner].x)-1)<1e-8);
  }
  update('edit',1,{name:'А',partners:[4]});
  assert.deepEqual(tree.couples,[[1,4]]);
  assert.deepEqual(tree.nodes[0].parents,[1,2]);
  const history=noteHistory([tree]);
  update('delete',1);
  history.record([tree]);
  assert.deepEqual(tree.nodes[0].parents,[1]);
  assert.equal(tree.nodes[1].name,'Б');
  assert.deepEqual(tree.nodes[4].parents,[3]);
  assert.equal(tree.couples.length,0);
  assert.deepEqual(history.step()[0].nodes[0].parents,[1,2]);
  assert.deepEqual(history.step(true)[0].nodes,tree.nodes);
});

test('avoid self references, missing links, duplicate partners, three parents and cycles',()=>{
  const tree=familyExample();
  const before=structuredClone(tree);
  for(const [op,index,values] of [
    ['parent',6,{name:'Лишний'}],['partner',1,{existing:0}],['parent',0,{existing:6}],
    ['partner',3,{existing:5}],['edit',3,{name:'X',parents:[3]}],
    ['edit',3,{name:'X',parents:[0,0]}],['child',2,{existing:99}]
  ]) assert.throws(()=>editFamily(tree,op,index,values));
  assert.deepEqual(tree,before);
  assert.equal(normalizeFamily({nodes:[{name:'А',parents:[1]},{name:'Б',parents:[0]}]}),null);
  assert.equal(normalizeFamily({...tree,couples:[[2,9]]}),null);
  assert.equal(normalizeFamily({...tree,couples:[['0',1]]}),null);
  assert.equal(normalizeFamily({nodes:[{name:'  '}]}),null);
});

test('family prompts, manual answers and screenshot answers share the same validation',()=>{
  const tree=familyExample();
  tree.nodes[0].note='<img src=x>';
  const json=JSON.stringify({blocks:[tree]});
  for(const task of ['family','familyScan']) {
    assert.match(noteTaskPrompt(task,{name:'История'},{title:'Семья'}),/"couples":\[\[0,1\]\]/);
    const [imported]=parseNoteAnswer(json,task);
    assert.deepEqual(imported.nodes,tree.nodes);
    assert.deepEqual(imported.couples,tree.couples);
    assert.match(renderChronology(imported,'read'),/&lt;img src=x&gt;/);
    assert.throws(()=>parseNoteAnswer('{"type":"chronology","nodes":[{"name":"А","parent":null}]}',task));
    assert.throws(()=>parseNoteAnswer(JSON.stringify({...tree,couples:[[1,1]]}),task));
  }
  assert.deepEqual(normalizeChronology(tree).nodes,tree.nodes);
});
