import test from 'node:test';
import assert from 'node:assert/strict';
import {moveNoteBlocks,noteHistory,normalizeStudyGrid,timelineKey} from '../src/utils/noteBlocks.js';
import {createStudyBlock,updateStudyBlock} from '../src/views/noteTools.js';
import {noteTaskPrompt,parseNoteAnswer} from '../src/views/noteAssistant.js';
import {handleStudyRequest} from '../supabase/functions/generate/provider.mjs';

test('move a whole section without losing its contents or splitting itself',()=>{
  const rows=['h1','h2','p','table','h2','image'].map((type,id)=>({type,id}));
  assert.equal(moveNoteBlocks(rows,1,3),false);
  assert.equal(moveNoteBlocks(rows,1,6),true);
  assert.deepEqual(rows.map(b=>b.id),[0,4,5,1,2,3]);
  assert.equal(moveNoteBlocks(rows,3,1),true);
  assert.deepEqual(rows.map(b=>b.id),[0,1,2,3,4,5]);
});

test('one typing burst, structural undo, redo and a new branch of history',()=>{
  const rows=[{html:''}],history=noteHistory(rows);
  rows[0].html='а';history.record(rows,'a');
  rows[0].html='аб';history.record(rows,'a');
  rows.push(createStudyBlock('timeline'));history.record(rows);
  rows[1].rows[0][0].html='988';history.record(rows,'date');
  assert.equal(history.step(false)[1].rows[0][0].html,'');
  assert.deepEqual(history.step(false),[{html:'аб'}]);
  assert.deepEqual(history.step(false),[{html:''}]);
  assert.deepEqual(history.step(true),[{html:'аб'}]);
  history.record([{html:'другое'}]);
  assert.equal(history.can(true),false);
});

test('chronology and branches',()=>{
  const dates=['','01.01.1900','988 г.','44 до н. э.','862–879','31.12.1899'];
  assert.deepEqual(dates.sort((a,b)=>timelineKey(a)-timelineKey(b)),
    ['44 до н. э.','862–879','988 г.','31.12.1899','01.01.1900','']);
  const b=normalizeStudyGrid({type:'chain',rows:[['A'],['B'],['C']],levels:[1,4,2]});
  assert.deepEqual(b.rows.map(r=>r[0].level),[0,1,2]);
  updateStudyBlock(b,'out',2);
  assert.equal(b.rows[2][0].level,1);
  updateStudyBlock(b,'branch',1);
  assert.equal(b.rows[2][0].level,2);
  assert.equal(normalizeStudyGrid({type:'timeline',rows:[['Год']]}),null);
  assert.equal(normalizeStudyGrid({type:'columns',rows:[['a','b','c','d']]}),null);
});

test('the external prompt contains the same task and material, invalid answers are rejected',()=>{
  const prompt=noteTaskPrompt('cards',{name:'История'},{title:'Русь'},'Материал','Только даты',2);
  for(const s of ['История','Русь','Материал','Только даты','Ровно 2','front','back']) assert.ok(prompt.includes(s));
  assert.throws(()=>parseNoteAnswer('{"blocks":[]}','short'));
  assert.throws(()=>parseNoteAnswer('{"blocks":[{"type":"p"}]}','scan'));
  assert.throws(()=>parseNoteAnswer('[{"front":"a","back":"b"}]','cards',2));
  assert.equal(parseNoteAnswer('```json\n[{"front":"a","back":"b"}]\n```','cards',1)[0].back,'b');
  assert.equal(parseNoteAnswer('{"questions":[{"type":"single","prompt":"a","options":["b","c"],"correctIndex":1}]}','test',1).questions[0].correctIndex,1);
});

test('selected model receives an image only when attached',async t=>{
  const sent=[];
  t.mock.method(globalThis,'fetch',async (url,opts)=>{
    if (url.endsWith('/models')) return Response.json({data:[{id:'openai/gpt-6-luna'}]});
    sent.push(JSON.parse(opts.body));
    return Response.json({choices:[{message:{content:'{}'}}]});
  });
  const image='data:image/jpeg;base64,YQ==';
  const env=k=>({FOCUS_PROXYAPI_KEY:'fake'}[k]);
  const request=data=>handleStudyRequest({model:'openai/gpt-6-luna',prompt:'Материал',...data},env,new AbortController().signal);
  await request({});
  await request({image});
  assert.equal(sent[0].messages[1].content,'Материал');
  assert.equal(sent[1].model,'openai/gpt-6-luna');
  assert.equal(sent[1].messages[1].content[1].image_url.url,image);
  assert.ok((await request({image:'неверный формат'})).error);
  assert.equal(sent.length,2);
});
