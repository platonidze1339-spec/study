import test from 'node:test';
import assert from 'node:assert/strict';
import {chronologyExample,editChronology,layoutChronology,normalizeChronology} from '../src/utils/chronology.js';
import {noteTaskPrompt,parseNoteAnswer} from '../src/views/noteAssistant.js';
import {renderChronology} from '../src/views/chronology.js';

test('sample has all 19 entries, two successors to Daniil and an unbroken final line',()=>{
  const example=chronologyExample();
  const {nodes}=example;
  assert.equal(nodes.length,19);
  assert.equal(nodes.at(-1).dates,'1610–1613');
  const {points,children}=layoutChronology(nodes);
  assert.deepEqual(children[0],[1,2]);
  assert.deepEqual(children[7],[9,10]);
  assert.ok(points.slice(11).every(p=>p.x===points[8].x));
  assert.equal(nodes[6].period,'');
  assert.equal(nodes[7].period,nodes[8].period);
  for(const p of points) {
    for(const q of points) if(p.i!==q.i && p.y===q.y) assert.ok(Math.abs(p.x-q.x)>=1);
    const kids=children[p.i];
    if(kids.length)assert.equal(p.x,(points[kids[0]].x+points[kids.at(-1)].x)/2);
  }
  const html=renderChronology(example,'review');
  assert.equal(html.match(/ct-end/g).length,18);
  assert.equal(html.match(/ct-dates nb-conceal/g).length,19);
  assert.equal(renderChronology(example,'review',true).match(/ct-name nb-conceal/g).length,19);
});

test('editing, moving, adding predecessors and deleting a node preserve descendants',()=>{
  const {nodes}=chronologyExample();
  const first=editChronology(nodes,'right',1);
  assert.equal(first.nodes[1].name,'Иван I Калита');
  assert.equal(first.nodes[first.selected].name,'Юрий');
  assert.equal(nodes[1].name,'Юрий');
  const {nodes:added,selected}=editChronology(nodes,'above',5,{name:'До Дмитрия'});
  assert.equal(added[selected+1].parent,selected);
  const removed=editChronology(added,'delete',selected);
  assert.equal(removed.nodes[removed.selected].name,'Иван II Красный');
  assert.equal(removed.nodes.length,nodes.length);
  assert.ok(normalizeChronology(removed));
  assert.throws(()=>editChronology(nodes,'delete',0));
  assert.throws(()=>editChronology(nodes,'edit',2,{name:'X',parent:18}));
  const moved=editChronology(nodes,'edit',7,{...nodes[7],parent:1});
  assert.equal(moved.nodes[moved.selected].parent,1);
  assert.equal(moved.nodes.filter(n=>n.parent===moved.selected).length,2);
  const extended=editChronology(nodes,'add',18,{name:'Продолжение'});
  assert.equal(extended.nodes[extended.selected].parent,extended.selected-1);
});

test('AI prompt and screenshot support the same validated tree format',()=>{
  const raw={type:'chronology',nodes:[{name:'A',parent:null},{name:'<Б>',parent:0,dates:'1001'}]};
  for(const task of ['treeScan','chronology']) {
    assert.match(noteTaskPrompt(task,{name:'История'},{title:'Русь'}),/"parent":null/);
    const [block]=parseNoteAnswer(JSON.stringify({blocks:[raw]}),task);
    assert.ok(renderChronology(block,'read').includes('&lt;Б&gt;'));
    assert.equal(block.nodes[1].dates,'1001');
    assert.throws(()=>parseNoteAnswer('{"type":"chronology","nodes":[{"name":"A","parent":0}]}',task));
    assert.throws(()=>parseNoteAnswer('{"type":"timeline","rows":[["Дата","Событие"]]}',task));
  }
  assert.equal(normalizeChronology({nodes:[raw.nodes[0],{name:'X',parent:2}]}),null);
});
