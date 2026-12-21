import test from 'node:test';
import assert from 'node:assert/strict';
import { openNoteSearch } from '../src/views/noteSearch.js';
import { store } from '../src/store/db.js';
import { DEMO_DATA } from '../src/store/seed.js';

// Exercise the same modal entry point as Home. Use a minimal in-memory DOM,
// built-in demo records and an explicit scheduler (no wall-time assertions).
function searchFixture(t) {
  const elements = new Map(), attributes = () => new Map();
  const nodes = () => {
    const attrs = attributes(), handlers = new Map();
    return {
      value:'',children:[],innerHTML:'',handlers,
      addEventListener(name, fn){handlers.set(name,fn);}, focus(){doc.activeElement=this;},
      append(item){this.children.push(item);item.parent=this;}, remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);},
      replaceChildren(){this.children=[];}, querySelector:id=>get(id),
      setAttribute(name,value){attrs.set(name,value);}, getAttribute:name=>attrs.get(name) ?? null,
      hasAttribute:name=>attrs.has(name)
    };
  };
  const get = id => { if (!elements.has(id)) elements.set(id,nodes()); return elements.get(id); };
  const parsed = [];
  const doc = {
    getElementById:id=>get('#'+id),
    createElement(tag){
      if (tag !== 'template') return nodes();
      return {content:{textContent:''},set innerHTML(html){parsed.push(html);this.content.textContent=html.replace(/<[^>]*>/g,'');}};
    }
  };
  const timers = new Map();
  let tick=0;
  t.mock.method(globalThis,'setTimeout',fn=>{timers.set(++tick,fn);return tick;});
  t.mock.method(globalThis,'clearTimeout',id=>timers.delete(id));
  const nextSlice=()=>{
    const [item]=timers;
    if (!item) return false;
    const [id,fn]=item;
    timers.delete(id);fn();
    return true;
  };
  const flush=()=>{ for(let i=0;timers.size;i++){assert.ok(i<500,'search did not settle');nextSlice();} };

  const modalRoot = get('#modal-root'), backdrop = get('#active-modal-backdrop'), sheet = get('#active-modal-sheet');
  const dialog = nodes(), heading = {textContent:'Поиск по материалам'};
  backdrop.firstElementChild = sheet;
  dialog.firstElementChild = backdrop;
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false;dialog.handlers.get('close')?.(); };
  dialog.remove = () => { modalRoot.firstElementChild = dialog.parentElement = null; };
  dialog.contains = target => target === dialog || target === backdrop || sheet.contains(target);
  sheet.contains = target => target === sheet || target === get('#note-query');
  sheet.closest = () => dialog;
  sheet.querySelector = id => id === '[autofocus]' ? null : get(id);
  sheet.querySelectorAll = () => [heading];
  Object.defineProperty(sheet,'isConnected',{get:()=>Boolean(dialog.parentElement)});
  Object.defineProperty(modalRoot,'innerHTML',{set(){
    modalRoot.firstElementChild = dialog;
    dialog.parentElement = modalRoot;
    get('#note-query').value='';
    get('#search-subject').value='';
  }});
  const previous = Object.getOwnPropertyDescriptor(globalThis,'document');
  Object.defineProperty(globalThis,'document',{configurable:true,value:doc});
  t.after(()=>previous ? Object.defineProperty(globalThis,'document',previous) : delete globalThis.document);

  const orig = {workspace:store.workspace,mode:store.mode,change:store.change};
  t.after(()=>Object.assign(store,orig));
  store.workspace = structuredClone(DEMO_DATA);
  store.mode = 'demo';
  const subject = store.getSubject('russian'), topic = subject.topics.find(s=>s.id==='rus-roots');
  const demo = store.getTopicNote(topic.id);
  const testsByTopic = new Map();
  const testLookups=t.mock.method(store,'getTestsForTopic',(_,id)=>testsByTopic.get(id) || []);
  t.mock.method(store,'getFlashcards',id=>id===topic.id ? [{front:'Ёж   [x]+',back:'<B> İ титул'}] : []);
  t.mock.method(store,'save',()=>{store.change++;});
  const activated=t.mock.method(store,'setActiveTopic',()=>{});
  const nav = {openSubject(...args){this.opened=args;}};
  const input=get('#note-query'), list=get('#note-matches'), select=get('#search-subject');
  const results=()=>list.children.filter(n=>n.className?.startsWith('note-result'));
  const search = (query,scope='',wait=true) => {
    input.value=query;select.value=scope;input.oninput();
    if(wait) flush();
    return results();
  };
  const close=()=>get('#search-close').onclick();
  return {subject,topic,demo,activated,nav,input,list,select,search,results,close,parsed,nextSlice,flush,doc,dialog,testsByTopic,testLookups};
}

test('offline material search: terms in any order stay within one result', t => {
  const {subject,topic,demo,activated,nav,list,search}=searchFixture(t);
  openNoteSearch(nav);

  let rows=search('  КОРНЕ  гласные ',subject.id);
  assert.equal(rows.length,1);
  assert.ok(rows[0].innerHTML.includes('<mark>гласные</mark>'));
  rows[0].onclick();
  assert.deepEqual(activated.mock.calls[0].arguments,[subject.id,topic.id,true]);
  assert.deepEqual(nav.opened,[subject.id,'notes',{noteIndex:0,cardIndex:undefined,noteTopicId:topic.id,noteBlockId:demo.blocks[0].id}]);
  assert.ok(demo.blocks[0].html.includes('гласные в корне'));
  openNoteSearch(nav);
  assert.ok(search('гласные в корне')[0].innerHTML.includes('<mark>гласные в корне</mark>'));
  assert.deepEqual(search('корне гласные','math'),[]);
  assert.deepEqual(search('гласные примирять'),[]); // distinct blocks in the same note
  assert.deepEqual(search('корне абракадабра'),[]);
  assert.ok(search('гласн').length>0); // Keep single-term substring matches.
  assert.equal(search('еж [x]+').length,1); // Literal punctuation, case, ё/е, repeated spaces.
  assert.ok(search('[x]+ еж')[0].innerHTML.includes('<mark>Ёж</mark>'));
  assert.ok(search('титул')[0].innerHTML.includes('<mark>титул</mark>')); // after expanding İ
  assert.ok(search('титул')[0].innerHTML.includes('&lt;B&gt;'));
  const allTopics=DEMO_DATA.subjects.reduce((sum,s)=>sum+s.topics.length,0);
  assert.equal(search('   ').length,Math.min(50,allTopics)); // default first page of topic covers
  const jump=[];
  openNoteSearch(nav,subject,topic,index=>jump.push(index));
  const headings=demo.blocks.map((block,index)=>({block,index})).filter(x=>['h1','h2'].includes(x.block.type));
  assert.equal(list.children.length,headings.length);
  list.children[0].onclick();assert.deepEqual(jump,[headings[0].index]);
});

test('material dialog opens before parsing, scopes work, and cancels obsolete queries and courses', t => {
  const f=searchFixture(t);
  const math=store.getSubject('math'), mt=math.topics[0];
  store.ensureTopicNote(mt.id,mt.title);
  const extra=store.addTopicNotebook(math.id,mt.id);
  store.saveTopicNoteBlocks(extra,[{id:'precise-extra',type:'p',html:'<strong>Отдельный материал</strong> для поиска'}]);
  f.demo.blocks.push(...Array.from({length:750},(_,i)=>({id:'stale-'+i,type:'p',html:'<strong>Устаревший материал</strong> '+i})));
  f.testsByTopic.set(mt.id,[{title:'Проверочный тест'}]);
  const opener={isConnected:true,focus(){f.doc.activeElement=this;}};
  opener.focus();
  openNoteSearch(f.nav,math);
  assert.equal(f.doc.activeElement,f.input);
  assert.deepEqual(f.parsed,[]);
  assert.equal(f.testLookups.mock.callCount(),0);
  assert.ok(f.results().length>0); // title covers are already available
  assert.deepEqual(f.search('устаревший',f.subject.id,false),[]);
  assert.equal(f.list.getAttribute('aria-busy'),'true');
  assert.equal(f.nextSlice(),true);
  assert.ok(f.parsed.some(x=>x.startsWith('<strong>Устаревший материал</strong>')));
  const stopAt=f.parsed.length;
  assert.equal(f.list.getAttribute('aria-busy'),'true');
  assert.deepEqual(f.search('отдельный материал',math.id,false),[]);
  f.flush();
  assert.equal(f.list.getAttribute('aria-busy'),'false');
  assert.ok(!f.parsed.slice(stopAt).some(x=>x.startsWith('<strong>Устаревший материал</strong>')));
  const rows=f.results();
  assert.equal(rows.length,1);
  assert.ok(rows[0].innerHTML.includes('<mark>Отдельный материал</mark>'));
  assert.equal(f.search('проверочный тест',math.id).length,1);
  rows[0].onclick(); // Old generation must never launch a new route.
  assert.equal(f.nav.opened,undefined);
  f.results()[0].onclick();
  assert.deepEqual(f.nav.opened,[math.id,'tests',{noteIndex:undefined,cardIndex:undefined}]);

  openNoteSearch(f.nav,math);
  const success=f.search('отдельный материал',math.id);
  success[0].onclick();
  assert.deepEqual(f.nav.opened,[math.id,'notes',{noteIndex:0,cardIndex:undefined,noteId:extra,noteTopicId:mt.id,noteBlockId:'precise-extra'}]);

  openNoteSearch(f.nav,math);
  f.search('устаревший',f.subject.id,false);
  const closing=f.parsed.length;
  f.close();
  f.flush();
  assert.equal(f.parsed.length,closing);
  assert.equal(f.doc.activeElement,opener);
  openNoteSearch(f.nav,math);
  f.search('устаревший',f.subject.id,false);f.nextSlice();
  const beforeExamSwap=f.parsed.length;
  store.workspace.oge=store.createOgeWorkspace(store.getSubjects());
  store.workspace.activeExam='oge';
  f.flush();
  assert.equal(f.parsed.length,beforeExamSwap);
  assert.equal(f.list.getAttribute('aria-busy'),'false');
  assert.deepEqual(f.results(),[]);
});

test('material search uses stable notebook and block IDs, and offers the current editor first', t => {
  const f=searchFixture(t);
  const id=store.addTopicNotebook(f.subject.id,f.topic.id);
  store.saveTopicNoteBlocks(id,[{type:'p',id:'block-with-result',html:'Подходящее место для перехода'}]);
  const argumentsSeen=[];
  openNoteSearch(f.nav,null,null,null,null,(row,activation)=>{
    assert.equal(f.dialog.open,false);
    argumentsSeen.push([row.notebookId,row.blockId,row.index,activation.keyboard]);
    return true;
  });
  const result=f.search('подходящее место',f.subject.id)[0];
  result.focus();
  result.onclick({isTrusted:true,detail:0,currentTarget:result});
  assert.deepEqual(argumentsSeen,[[id,'block-with-result',0,true]]);
  assert.equal(f.nav.opened,undefined);
});

test('search skips HTML parsing only for simple text and still normalizes its visible text', t => {
  const f=searchFixture(t);
  const tm=f.subject.topics[1];
  store.saveTopicNoteBlocks(tm.id,[
    {id:'plain-row',type:'p',html:'  Ёлка\r\n  СНЕГ  '},
    {id:'markup-row',type:'p',html:'<strong>Чай</strong><br>лимон'},
  ]);
  openNoteSearch(f.nav,f.subject);
  const [plain]=f.search('елка снег',f.subject.id);
  assert.ok(plain.innerHTML.includes('<mark>Ёлка СНЕГ</mark>'));
  assert.ok(!f.parsed.some(value=>value.includes('Ёлка')));
  const [markup]=f.search('чай лимон',f.subject.id);
  assert.ok(markup.innerHTML.includes('<mark>Чай лимон</mark>'));
  assert.ok(f.parsed.includes('<strong>Чай</strong> лимон'));
});
