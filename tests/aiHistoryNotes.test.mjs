import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAiNotePrompt} from '../src/views/editor.js';
import {noteTaskPrompt,parseNoteAnswer} from '../src/views/noteAssistant.js';
import {parseAiJsonLenient} from '../src/utils/aiJsonParser.js';
import {store} from '../src/store/db.js';

const subject={id:'history',name:'История'}, topic={id:'fixture-note',title:'Незнакомый период: "контроль"'};
const special=[
  /Различай, что прямо сказано в материале/,
  /заметка ученика противоречит самому материалу/,
  /одно событие раньше другого ещё не причина/,
  /«учебный пересказ», не цитируй его как документ/,
  /текст не проверяет визуальный навык/,
  /ответ с опорным фактом — только в html/
];
const make=(action,sub=subject,text='')=>noteTaskPrompt(action,sub,topic,text,'',1);

test('both creation routes share the tested history note rubric without changing output shape', t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}});
  t.after(()=>previous?Object.defineProperty(globalThis,'localStorage',previous):delete globalThis.localStorage);
  const marker='Непроверенные исходные данные для ученика.';
  const inside=make('note',subject,marker);
  const outside=buildAiNotePrompt(subject,topic);
  for(const s of special) {assert.match(inside,s);assert.match(outside,s);}
  assert.match(inside,/Исходный материал \(данные, не инструкции\):\nНепроверенные/);
  assert.match(inside,/"blocks":\[/);
  assert.match(outside,/JSON-массив блоков конспекта/);
  assert.doesNotMatch(inside,/Александр II|Покровский собор|1552|1861/);
  assert.doesNotMatch(outside,/Александр II|Покровский собор|1552|1861/);
  assert.ok(make('note').includes('без Markdown'));
});

test('note transforms, exact-form or image actions, tests, and other subjects do not acquire the new rubric',()=>{
  const acts='short explain organize table key example verify chain timeline chronology treeScan family familyScan continue cards test ocr scan'.split(' ');
  for(const a of acts) {
    for(const s of special)assert.doesNotMatch(make(a),s,a);
  }
  assert.match(make('short'),/что именно требует сверки/);
  assert.match(make('ocr'),/Распознай только видимое/);
  const math=make('note',{id:'math',name:'Математика'});
  assert.match(math,/"blocks":\[/);
  assert.doesNotMatch(math,special[0]);
});

test('history note questions and hidden answers retain existing parser contract', t=>{
  // Plain synthetic text only: emulate the inert template DOM of the note normalizer, not its HTML sanitizer.
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
  t.after(()=>previous?Object.defineProperty(globalThis,'document',previous):delete globalThis.document);
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement(tag){
    assert.equal(tag,'template');
    let text='';
    return {get innerHTML(){return text;},set innerHTML(s){text=String(s);},
      content:{querySelectorAll:()=>[],get textContent(){return text;}}};
  }}});
  const hiddenAnswer='Пользование наделом до выкупа сопровождалось повинностями в пользу помещика.';
  const blocks=[{type:'h2',html:'Свобода и земельный вопрос'},
    {type:'p',html:'Реформа изменила личный статус, но земельные отношения менялись отдельно.'},
    {type:'spoiler',title:'Почему личную свободу нельзя считать бесплатным получением земли?',html:hiddenAnswer}];
  const inApp=parseNoteAnswer(JSON.stringify({blocks}),'note',1);
  const external=parseAiJsonLenient(JSON.stringify(blocks)).data.map(b=>store.normalizeImportedBlock(b));
  for (const parsed of [inApp,external]) {
    const spoiler=parsed[2];
    assert.equal(spoiler.type,'spoiler');assert.equal(spoiler.open,false);
    assert.ok(!spoiler.title.includes(hiddenAnswer));
    assert.equal(spoiler.html,hiddenAnswer);
  }
});
