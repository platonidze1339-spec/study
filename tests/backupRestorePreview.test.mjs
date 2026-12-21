import test from 'node:test';
import assert from 'node:assert/strict';
import { bindStudyBackupImport } from '../src/views/settings.js';
import { store } from '../src/store/db.js';
import { idb } from '../src/store/idb.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

const subject={id:'history',name:'История',topics:[{id:'one',title:'Тема',module:'Раздел'}]};
const image='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0uUAAAAASUVORK5CYII=';
const incoming=()=>{
  const workspace=structuredClone(PERSONAL_EMPTY_DATA);
  workspace.subjects=[structuredClone(subject)];
  workspace.oge=store.createOgeWorkspace(workspace.subjects);
  workspace.oge.subjects[0].topics=[{id:'oge-one',title:'Тема ОГЭ'}];
  workspace.notesByTopic={one:{blocks:[{html:'Материал',type:'p'},{type:'image',mediaId:'embedded'}]}};
  workspace.oge.notesByTopic={'oge-one':{blocks:[{type:'image',mediaId:'local-only'}]}};
  workspace.flashcardsByTopic={one:[{front:'Вопрос',back:'Ответ'}]};
  workspace.customTests=[{id:'sample-test',title:'Даты',questions:[]}];
  return {backupFormat:'focus-study-idb-v2',exportedAt:'2026-12-10T12:15:00Z',mode:'personal',workspace,media:{embedded:image}};
};

function setup(t,{snapshot='snap_personal_before_restore', hasLocal=true}={}) {
  const keys=['workspace','mode','busy','idbFallbackActive','dirty','change','channel','onStatus','onLocalCommit',
    'onSnapshots','localStatus','saveFailed','lastSavedAt'];
  const previous=keys.map(k=>[k,Object.hasOwn(store,k),store[k]]);
  const shell={inert:false}, previousDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
  const current=structuredClone(PERSONAL_EMPTY_DATA);
  current.subjects=[{id:'other',name:'Моя текущая тема',topics:[]}];
  Object.assign(store,{workspace:current,mode:'personal',busy:false,idbFallbackActive:false,dirty:false,
    change:0,channel:null,onStatus:null,onSnapshots:null,onLocalCommit:null});
  Object.defineProperty(globalThis,'document',{configurable:true,value:{getElementById:id=>id==='app'?shell:null}});
  t.after(()=>{
    for(const [key,had,value] of previous){if(had)store[key]=value;else delete store[key];}
    if(previousDocument)Object.defineProperty(globalThis,'document',previousDocument);
    else delete globalThis.document;
  });
  const calls=[];
  t.mock.method(store,'getImage',async id=>hasLocal && id==='local-only'?new Blob(['local'],{type:'image/png'}):null);
  t.mock.method(idb,'updateSnapshots',async (...args)=>{calls.push(['snapshot',...args]);return snapshot;});
  t.mock.method(idb,'saveWorkspace',async (...args)=>{calls.push(['save',...args]);});
  const chooser={disabled:false,focus(){this.focused=true;}};
  const input={isConnected:true,addEventListener(key,fn){this['on'+key]=fn;},click(){this.clicks=(this.clicks||0)+1;}};
  const status={textContent:''};
  const elements={'#btn-choose-backup':chooser,'#inp-import-json':input,'#backup-file-status':status};
  const container={querySelector:key=>elements[key],contains:node=>node===input};
  const dialogs=[];
  bindStudyBackupImport(container,(render)=>{
    let markup='';
    const buttons=new Map();
    const sheet={isConnected:true,setAttribute(){},
      get innerHTML(){return markup;},
      set innerHTML(html){markup=html;},
      querySelector(key){
        if(!markup.includes(key.slice(1,-1))) return null;
        if(!buttons.has(key))buttons.set(key,{});
        return buttons.get(key);
      }
    };
    dialogs.push(sheet);
    render(sheet,()=>{sheet.isConnected=false;});
  });
  const pick=async (data,name='focus-test.json')=>{
    const file={name,text:()=>typeof data==='string'?data:JSON.stringify(data)};
    input.files=[file];input.value='C:\\fakepath\\'+name;
    await input.onchange();
    assert.equal(input.value,'');
    return dialogs.at(-1);
  };
  return {current,shell,calls,input,chooser,dialogs,status,pick};
}

test('preview is read-only and both exams/media can be restored after cancel and same-file reselection',async t=>{
  const {current,shell,calls,chooser,input,pick}=setup(t);
  const bytes=JSON.stringify(incoming());
  chooser.onclick();assert.equal(input.clicks,1);
  const draft=await pick(bytes,'<файл>.json');
  assert.match(draft.innerHTML,/&lt;файл&gt;\.json/);
  assert.match(draft.innerHTML,/Личный режим/);
  assert.match(draft.innerHTML,/ЕГЭ.*Карточек: 1/s);
  assert.match(draft.innerHTML,/ОГЭ.*Конспектов: 1/s);
  assert.match(draft.innerHTML,/Изображений в файле: 1 из 2.*устройстве уже есть: 1/);
  assert.match(draft.innerHTML,/заменит, а не объединит/);
  assert.match(draft.innerHTML,/автофокус|autofocus/);
  assert.match(draft.innerHTML,/других устройствах/);
  const staleApply=draft.querySelector('[data-backup-apply]').onclick;
  draft.querySelector('[data-backup-cancel]').onclick();
  await staleApply();
  assert.equal(store.workspace,current);
  assert.deepEqual(calls,[]);
  const confirm=await pick(bytes,'<файл>.json');
  assert.notEqual(confirm,draft);
  const apply=confirm.querySelector('[data-backup-apply]').onclick;
  const first=apply(), second=apply();
  await Promise.all([first,second]);
  assert.deepEqual(calls.map(x=>x[0]),['snapshot','save']);
  assert.deepEqual(calls[0],['snapshot','personal','Перед импортом JSON']);
  assert.equal(calls[1][2].oge.subjects[0].topics[0].id,'oge-one');
  assert.equal(calls[1][3].embedded.type,'image/png');
  assert.ok(calls[1][3].embedded.size>0);
  assert.equal(Object.hasOwn(calls[1][3],'local-only'),false);
  assert.equal(store.workspace.subjects[0].id,'history');
  assert.equal(store.workspace.oge.notesByTopic['oge-one'].blocks[0].mediaId,'local-only');
  assert.equal(shell.inert,false);
});

test('missing pre-import snapshot prevents replacement even after an explicit confirm',async t=>{
  const {current,shell,calls,status,pick}=setup(t,{snapshot:null});
  const sheet=await pick(incoming());
  await sheet.querySelector('[data-backup-apply]').onclick();
  assert.deepEqual(calls.map(x=>x[0]),['snapshot']);
  assert.equal(store.workspace,current);
  assert.equal(store.busy,false);
  assert.equal(shell.inert,false);
  assert.match(status.textContent,/не восстановлена/);
});

test('unreadable, malformed, incompatible and wrong-mode files never offer restore',async t=>{
  const {current,calls,input,dialogs,pick}=setup(t);
  input.files=[{name:'bad.json',async text(){throw Error('read');}}];await input.onchange();
  assert.match(dialogs.at(-1).innerHTML,/Не удалось прочитать файл/);
  for(const [data,err] of [
    ['{bad JSON',/Не удалось прочитать JSON/],
    [{...incoming(),backupFormat:'other'},/формат не поддерживается/],
    [{...incoming(),mode:'demo'},/переключитесь в демо-режим/],
    [{...incoming(),workspace:{subjects:[{id:'bad',name:'Повреждён',topics:[null]}]}},/несовместимая копия/],
    [{...incoming(),media:{embedded:'не изображение'}},/повреждённое изображение/],
  ]){
    const sheet=await pick(data);
    assert.match(sheet.innerHTML,err);
    assert.equal(sheet.querySelector('[data-backup-apply]'),null);
  }
  assert.equal(store.workspace,current);
  assert.deepEqual(calls,[]);
});

test('missing attached media or an unavailable local database blocks restore before selection',async t=>{
  const {current,calls,pick}=setup(t,{hasLocal:false});
  let sheet=await pick(incoming());
  assert.match(sheet.innerHTML,/Недоступных изображений: 1/);
  assert.equal(sheet.querySelector('[data-backup-apply]'),null);
  store.idbFallbackActive=true;
  const legacy={subjects:[structuredClone(subject)]};
  sheet=await pick(legacy);
  assert.match(sheet.innerHTML,/Локальная база недоступна/);
  assert.equal(sheet.querySelector('[data-backup-apply]'),null);
  assert.equal(store.workspace,current);
  assert.deepEqual(calls,[]);
});

test('legacy workspace JSON is restorable, but a stale preview cannot replace current work',async t=>{
  const {current,calls,status,pick}=setup(t);
  const legacy={subjects:[structuredClone(subject)]};
  let sheet=await pick(legacy);
  assert.match(sheet.innerHTML,/в старом файле не указан/);
  assert.match(sheet.innerHTML,/Дата копии: Не указана/);
  assert.match(sheet.innerHTML,/ОГЭ: нет данных в файле/);
  store.change++;
  await sheet.querySelector('[data-backup-apply]').onclick();
  assert.equal(store.workspace,current);
  assert.deepEqual(calls,[]);
  assert.match(status.textContent,/Выберите файл ещё раз/);
  sheet=await pick(legacy);
  await sheet.querySelector('[data-backup-apply]').onclick();
  assert.deepEqual(calls.map(x=>x[0]),['snapshot','save']);
  assert.equal(store.workspace.subjects[0].id,'history');
});

test('a late read of an older selection never replaces the latest preview',async t=>{
  const {input,dialogs,pick}=setup(t);
  let deliver;
  input.files=[{name:'old.json',text:()=>new Promise(resolve=>{deliver=resolve;})}];
  const waiting=input.onchange();
  const newest=await pick(incoming(),'new.json');
  deliver(JSON.stringify(incoming()));
  await waiting;
  assert.equal(dialogs.length,1);
  assert.match(newest.innerHTML,/new.json/);
});
