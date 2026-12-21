import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildAiNotePrompt} from '../src/views/editor.js';
import {noteTaskPrompt,parseNoteAnswer,openNoteAssistant} from '../src/views/noteAssistant.js';
import {supportsShortHistoryNote} from '../src/utils/promptGuidance.js';
import {openStudyPrompt,promptWithWishes} from '../src/utils/generate.js';
import {parseAiJsonLenient} from '../src/utils/aiJsonParser.js';
import {store} from '../src/store/db.js';

const ege={id:'history',name:'История'};
const oge={...ege,examLabel:'ОГЭ'};
const math={id:'math',name:'Математика'};
const topic={title:'Стояние на Угре (1480)'};
const source='В 1480 году войска Ивана III и хана Ахмата стояли по разным берегам Угры. Ахмат отступил. Это событие принято связывать с окончанием зависимости Москвы от Орды. Карты нет.';
const wishes='Для ученика 11 класса, ЕГЭ по истории. Объясни главное и добавь самопроверку.';
const hash=text=>createHash('sha256').update(text).digest('hex');
const built=(action='note',subject=ege,short)=>noteTaskPrompt(action,subject,topic,source,wishes,2,short);
const prefix='Сначала отбирай ядро, нужное для ответа по теме:';
function mockGlobal(t,key,value) {
  const prior=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key]);
}

test('explicit short History EGE retains tested C plus coverage safeguard; detailed stays exact', t=>{
  mockGlobal(t,'localStorage',{getItem:()=>null});
  const base=built();
  const short=built('note',ege,true);
  const external=buildAiNotePrompt(ege,topic);
  const shortExternal=buildAiNotePrompt(ege,topic,true);
  // Pinned v0050+ definitions captured for the same synthetic source and wishes before adding a UI option.
  assert.equal(hash(base),'cfac42fe51c02fb41292a81938a85b4f04518a30301bbb995de3483bfd5b6393');
  const clarification='Сохрани все необходимые для заданий ЕГЭ по выбранной теме опоры: даты, имена, понятия, причины и последствия, а также географические названия и названия документов, если от них зависит ответ. Если для важной опоры не хватает надёжного материала, отметь, что именно нужно сверить, и не восполняй пробел догадкой.';
  assert.ok(short.includes('\n'+clarification+'\n'));
  assert.ok(shortExternal.includes('\n'+clarification+'\n'));
  assert.ok(!base.includes(clarification) && !external.includes(clarification));
  // Removing the final v0053 coverage safeguard restores the exact research arm C.
  assert.equal(hash(short.replace('\n'+clarification,'')),'1b9e7bf822da819fbb26b33ca586b39d95ffcdb3071eafe67f26a6aee71e64a3');
  assert.equal(hash(external),'e4238e7d1d5383d585e9538bdf4ad4efa2dfb156814638c4b22ca15babb12bfa');
  assert.equal(built('note',ege,false),base);
  const extra=short.split('\n').filter(line=>line.startsWith(prefix));
  assert.equal(extra.length,1);
  assert.equal(hash(extra[0]),'d10be550ef626f8abc421e6ca50db9bceafd47766f3e4fdbc02d0d4ab47f559c');
  assert.equal(shortExternal.replace('\n'+extra[0],'').replace('\n'+clarification,''),external);
  assert.match(short,/"blocks":\[/);
  assert.match(shortExternal,/JSON-массив блоков конспекта/);
  assert.ok(short.endsWith(source) && short.includes(wishes) && shortExternal.includes('[ВСТАВЬ СЮДА ТЕКСТ ИЛИ ОСТАВЬ ПУСТЫМ]'));
});
    
test('a short flag cannot change OGE, other subjects, or any of the 18 other note actions', t=>{
  mockGlobal(t,'localStorage',{getItem:()=>null});
  assert.equal(supportsShortHistoryNote(ege),true);
  assert.equal(supportsShortHistoryNote({id:'mine',name:'История России'}),true);
  for(const subject of [oge,math]) {
    assert.equal(supportsShortHistoryNote(subject),false);
    assert.equal(built('note',subject,true),built('note',subject));
    assert.equal(buildAiNotePrompt(subject,topic,true),buildAiNotePrompt(subject,topic));
  }
  for(const action of 'short explain organize table key example verify chain timeline chronology treeScan family familyScan continue cards test ocr scan'.split(' ')) {
    assert.equal(supportsShortHistoryNote(ege,action),false,action);
    assert.equal(built(action,ege,true),built(action),action);
  }
  assert.equal(built('note',ege,'true'),built());
});
    
test('the existing import formats still retain an answer in a closed spoiler', t=>{
  mockGlobal(t,'document',{createElement(tag){
    assert.equal(tag,'template');let text='';
    return {get innerHTML(){return text;},set innerHTML(s){text=String(s);},
      content:{querySelectorAll:()=>[],get textContent(){return text;}}};
  }});
  const blocks=[{type:'p',html:'В 1480 году войска противостояли на реке Угре.'},
    {type:'spoiler',title:'Как завершилось противостояние?',html:'Хан Ахмат отступил.'}];
  const internal=parseNoteAnswer(JSON.stringify({blocks}),'note',1);
  const external=parseAiJsonLenient(JSON.stringify(blocks)).data.map(b=>store.normalizeImportedBlock(b));
  for (const parsed of [internal,external]) {
    assert.equal(parsed[1].type,'spoiler');assert.equal(parsed[1].open,false);
    assert.equal(parsed[1].title,blocks[1].title);assert.equal(parsed[1].html,blocks[1].html);
  }
});

function mountNoteDialog(t, generate) {
  const calls=[], requests=[];
  const makeNode=(o={})=>Object.defineProperties({value:'',checked:false,hidden:false,textContent:'',isConnected:true,classList:{add(){},remove(){}},
    addEventListener(){},hasAttribute(){return false;},getAttribute(){return null;},setAttribute(){},removeAttribute(){},
    focus(){doc.activeElement=this;},before(){},scrollIntoView(){}},Object.getOwnPropertyDescriptors(o));
  let sheet;
  const root={
    firstElementChild:null,
    set innerHTML(_) {
      let markup='';
      const nodes=new Map();
      sheet=makeNode({
        get innerHTML(){return markup;},
        set innerHTML(html){markup=html;nodes.clear();},
        contains(n){return n===this || [...nodes.values()].includes(n);},
        querySelectorAll(selector){return selector==='h1,h2,h3,h4,h5,h6'?[makeNode({textContent:'Конспект'})]:[];},
        querySelector(selector){
          if(nodes.has(selector))return nodes.get(selector);
          const m=selector.match(/^\[([a-z-]+)(?:=[a-z]+)?\]$/);
          if(m && !new RegExp('(?:^|\\s)'+m[1]+'(?:=|[\\s>])').test(markup))return null;
          if(selector==='select' && !markup.includes('<select '))return null;
          const val=selector==='[data-count] input'?'5':selector==='select' && markup.includes('value="short" selected')?'short':
            selector==='select'?(markup.match(/<option value="([^"]+)"/)||[])[1]:selector==='[data-source]'?source:'';
          const n=makeNode({value:val??'',parentElement:makeNode()});nodes.set(selector,n);return n;
        }
      });
      const backdrop=makeNode({firstElementChild:sheet});
      const dialog=makeNode({parentElement:root,firstElementChild:backdrop,contains(n){return sheet.contains(n);},
        showModal(){this.open=true;},close(){this.open=false;},remove(){root.firstElementChild=null;this.parentElement=null;}});
      sheet.parentNode=backdrop;backdrop.parentNode=dialog;this.firstElementChild=dialog;
    }
  };
  const doc={activeElement:null,createElement(tag){
    if(tag!=='template')return makeNode();
    let text='';return {get innerHTML(){return text;},set innerHTML(s){text=String(s);},
      content:{querySelectorAll:()=>[],get textContent(){return text;}}};
  },getElementById:id=>id==='modal-root'?root:null};
  mockGlobal(t,'document',doc);
  mockGlobal(t,'localStorage',{getItem:key=>generate&&key==='study.ai.proxyapi.local'?'synthetic-fixture-model':null,removeItem(){}});
  mockGlobal(t,'navigator',{onLine:true,clipboard:{async writeText(text){calls.push(text);}}});
  mockGlobal(t,'MutationObserver',class {observe(){}});
  mockGlobal(t,'location',{origin:'http://localhost:8080'});
  mockGlobal(t,'fetch',async (url,options)=>{
    assert.ok(generate,'Network access forbidden in local dialog fixture');assert.equal(url,'/api/generate');
    assert.equal(options.method,'POST');requests.push(JSON.parse(options.body));
    return Response.json({content:JSON.stringify(generate)});
  });
  return {calls,requests,getSheet:()=>sheet};
}

test('copy modal keeps default, explicit short, wishes and clipboard aligned', async t=>{
  const f=mountNoteDialog(t);
  const detailed=buildAiNotePrompt(ege,topic);
  const short=buildAiNotePrompt(ege,topic,true);
  openStudyPrompt(detailed,'Промпт для конспекта',{shortPrompt:()=>short});
  const sheet=f.getSheet(), select=s=>sheet.querySelector(s), field=select('[readonly]'), opt=select('[data-short-history-note]');
  assert.equal(opt.checked,false);
  assert.equal(field.value,detailed);
  opt.checked=true;opt.onchange();
  select('[data-wishes]').value='Уточни значение.';
  select('[data-wishes]').oninput();
  assert.equal(field.value,promptWithWishes(short,'Уточни значение.'));
  await select('[data-copy]').onclick();
  assert.deepEqual(f.calls,[field.value]);
  opt.checked=false;opt.onchange();
  assert.equal(field.value,promptWithWishes(detailed,'Уточни значение.'));
  select('[data-cancel]').onclick();
  openStudyPrompt('Другой промпт');
  assert.equal(f.getSheet().querySelector('[data-short-history-note]'),null);
});
    
test('built-in assistant exposes the short option only on note creation and copies its current prompt', async t=>{
  const f=mountNoteDialog(t);
  openNoteAssistant({subject:ege,topic,empty:true,apply(){}});
  const sheet=f.getSheet(), select=s=>sheet.querySelector(s), action=select('select');
  const box=select('[data-short-history-note]'), label=select('[data-short-history-option]');
  assert.equal(action.value,'note');assert.equal(label.hidden,false);assert.equal(box.checked,false);
  box.checked=true;sheet.oninput();
  await select('[data-copy]').onclick();
  assert.ok(f.calls.at(-1).includes(prefix));
  action.value='cards';sheet.oninput();
  assert.equal(label.hidden,true);assert.equal(box.checked,false);
  select('[data-count] input').value='2';
  await select('[data-copy]').onclick();
  assert.match(f.calls.at(-1),/Ровно 2 разных карточек/);
  assert.ok(!f.calls.at(-1).includes(prefix));
  action.value='note';sheet.oninput();
  await select('[data-copy]').onclick();
  assert.ok(!f.calls.at(-1).includes(prefix));
  for (const props of [{subject:oge},{subject:math},{subject:ege,image:'fixture-image'}]) {
    openNoteAssistant({topic,empty:true,apply(){},...props});
    assert.equal(f.getSheet().querySelector('[data-short-history-note]'),null);
  }
});

test('built-in generate sends selected detail with the same model and previews the fixture', async t=>{
  const blocks=[{type:'p',html:'В 1480 году произошло стояние на Угре.'},
    {type:'spoiler',title:'Как завершилось стояние?',html:'Хан Ахмат отступил.'}];
  const f=mountNoteDialog(t,{blocks});
  openNoteAssistant({subject:ege,topic,empty:true,apply(){}});
  const sheet=f.getSheet(), select=s=>sheet.querySelector(s), button=select('[data-generate]');
  await button.onclick();
  select('[data-short-history-note]').checked=true;sheet.oninput();
  await button.onclick();
  const expected=short=>noteTaskPrompt('note',ege,topic,source,'',5,short);
  assert.deepEqual(f.requests,[false,true].map(short=>({prompt:expected(short),model:'synthetic-fixture-model'})));
  assert.match(select('[role=status]').textContent,/Проверьте результат/);
  assert.equal(select('[data-save]').hidden,false);
});
