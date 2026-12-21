import test from 'node:test';
import assert from 'node:assert/strict';
import { renderFlashcardsSubTab } from '../src/views/subject.js';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { gradeCard } from '../src/utils/practice.js';

function setup(t) {
  const prior={workspace:store.workspace,mode:store.mode,busy:store.busy};
  const previousDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
  t.after(()=>{
    Object.assign(store,prior);
    if(previousDocument)Object.defineProperty(globalThis,'document',previousDocument);
    else delete globalThis.document;
  });
  const workspace=structuredClone(PERSONAL_EMPTY_DATA);
  const subject={id:'ru-edit',name:'Русский язык',topics:[{id:'one',title:'Карточки'}]};
  const sibling={id:'another',name:'Другой предмет',topics:[]};
  const first={id:'one-card',front:'Соседняя карточка',back:'Её ответ'};
  const card={id:'current-card',front:'Термн\r\nФормула $x$',back:'  Ответ\r\n  в две строки  ',favorite:true,
    grade:3,reviews:4,nextReviewAt:'2026-12-30T08:00:00.000Z',lastReviewedAt:'2026-12-21T08:00:00.000Z',
    intervalDays:9,extra:{preserved:true}};
  workspace.subjects=[subject,sibling];
  workspace.flashcardsByTopic.one=[first,card];
  Object.assign(store,{workspace,mode:'personal',busy:false});
  const save=t.mock.method(store,'save',()=>{});
  t.mock.method(globalThis,'fetch',()=>{throw Error('Network disabled for the fixture');});
  const body={};let doc;
  function node(tag='div',attributes={}) {
    let value='';
    return {tag,attributes,id:attributes.id,dataset:{},textContent:'title',isConnected:true,style:{},
      get value(){return value;},
      set value(next){value=String(next ?? '').replace(/\r\n?/g,'\n');},
      before(){},focus(){doc.activeElement=this;},click(){this.onclick?.();},
      addEventListener(type,fn){this['on'+type]=fn;},
      getAttribute(key){return this.attributes[key];},
      hasAttribute(key){return Object.hasOwn(this.attributes,key);},
      setAttribute(key,v){this.attributes[key]=v;},
      removeAttribute(key){delete this.attributes[key];}
    };
  }
  function screen() {
    let html='',nodes=[];
    return {...node(),
      get innerHTML(){return html;},
      set innerHTML(markup){
        html=markup;nodes.forEach(n=>n.isConnected=false);
        nodes=[...markup.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map(([,tag,attributes])=>{
          return node(tag,Object.fromEntries([...attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)]
            .map(([,name,value])=>[name,value ?? ''])));
        });
      },
      detach(){this.isConnected=false;nodes.forEach(n=>n.isConnected=false);},
      contains(n){return n===this || nodes.includes(n);},
      querySelector(selector){return this.querySelectorAll(selector)[0] || null;},
      querySelectorAll(selector){
        return nodes.filter(n=>selector.split(',').map(s=>s.trim()).some(s=>{
          if(s[0]==='#')return n.id===s.slice(1);
          if(s[0]==='[')return n.hasAttribute(s.slice(1,-1));
          return n.tag===s;
        }));
      }
    };
  }
  const modal={
    firstElementChild:null,
    set innerHTML(_) {
      const sheet=screen();
      const dlg={...node(),parentElement:this,firstElementChild:{firstElementChild:sheet,addEventListener(){}},
        contains:n=>sheet.contains(n),showModal(){this.open=true;},close(){this.open=false;},
        remove(){sheet.detach();modal.firstElementChild=null;doc.activeElement=body;}};
      this.firstElementChild=dlg;
    }
  };
  doc={activeElement:body,body,createElement:tag=>node(tag),getElementById:id=>id==='modal-root'?modal:null};
  Object.defineProperty(globalThis,'document',{configurable:true,value:doc});
  const mount=screen();
  const fill=()=>renderFlashcardsSubTab(mount,subject,subject.topics[0],1);
  const open=()=>{
    const button=mount.querySelector('#fc-edit');
    button.focus();button.onclick();
    const sheet=modal.firstElementChild.firstElementChild.firstElementChild;
    const get=selector=>sheet.querySelector(selector);
    return {sheet,front:get('#fc-edit-front'),back:get('#fc-edit-back'),save:get('#fc-edit-save'),
      error:get('#fc-edit-error'),cancel:()=>get('#fc-edit-cancel').onclick(),
      apply:()=>get('[data-card-edit]').onsubmit({preventDefault(){}})};
  };
  return {workspace,subject,sibling,first,card,mount,modal,doc,save,fill,open};
}

test('editing selected card front preserves multiline, untouched side bytes, position, grade and focus',t=>{
  const {workspace,first,card,mount,modal,doc,save,fill,open}=setup(t);
  const before=structuredClone(card),prior=structuredClone(workspace.flashcardsByTopic.one[0]);
  fill();mount.querySelector('#flashcard-box').onclick();
  const form=open();
  assert.match(form.sheet.innerHTML,/график повторения и избранное сохранятся/);
  assert.equal(doc.activeElement,form.front);
  assert.equal(form.front.value,'Термн\nФормула $x$');
  assert.equal(form.back.value,'  Ответ\n  в две строки  ');
  form.front.value='Термин\nФормула $x + 2$  ';
  form.apply();
  assert.equal(modal.firstElementChild,null);
  assert.deepEqual(workspace.flashcardsByTopic.one[0],prior);
  assert.equal(workspace.flashcardsByTopic.one[0],first);
  assert.equal(workspace.flashcardsByTopic.one[1],card);
  assert.deepEqual(card,{...before,front:'Термин\nФормула $x + 2$  '});
  assert.equal(doc.activeElement,mount.querySelector('#fc-edit'));
  assert.match(mount.innerHTML,/Ответ \/ Оборот · 2 из 2/);
  assert.deepEqual(save.mock.calls.map(c=>c.arguments),[[true,true]]);
});

test('both Cancel and Escape leave card and storage unchanged and return to Edit',t=>{
  const {card,mount,modal,doc,save,fill,open}=setup(t);
  const before=structuredClone(card);
  fill();let form=open();form.back.value='выбросить';form.cancel();
  assert.deepEqual(card,before);assert.equal(doc.activeElement,mount.querySelector('#fc-edit'));
  form=open();form.front.value='выбросить';
  modal.firstElementChild.oncancel({preventDefault(){}});
  assert.equal(modal.firstElementChild,null);
  assert.deepEqual(card,before);assert.equal(doc.activeElement,mount.querySelector('#fc-edit'));
  assert.equal(save.mock.calls.length,0);
});

test('blanks and unchanged textarea values cannot create writes',t=>{
  const {card,modal,doc,save,fill,open}=setup(t);
  const before=structuredClone(card);
  fill();let form=open();
  form.front.value=' \n ';form.apply();
  assert.notEqual(modal.firstElementChild,null);
  assert.equal(form.front.getAttribute('aria-invalid'),'true');
  assert.equal(doc.activeElement,form.front);
  assert.match(form.error.textContent,/Заполните обе стороны/);
  assert.deepEqual(card,before);
  form.cancel();
  form=open();form.apply(); // textarea LF is equivalent to the original CRLF
  assert.equal(modal.firstElementChild,null);
  assert.deepEqual(card,before);
  assert.equal(save.mock.calls.length,0);
});

test('same-object concurrent review and favorite updates survive, but newer text cannot be overwritten',t=>{
  const {card,modal,save,fill,open}=setup(t);
  fill();let form=open();
  gradeCard(card,0,new Date('2026-12-22T09:30:00Z'));card.favorite=false;
  const reviewed=structuredClone(card);
  form.back.value='Новый оборот';form.apply();
  assert.deepEqual(card,{...reviewed,back:'Новый оборот'});
  assert.equal(save.mock.calls.length,1);
  form=open();
  card.front='Текст уже обновлён';
  form.back.value='Мой несохранённый вариант';form.apply();
  assert.notEqual(modal.firstElementChild,null);
  assert.equal(form.save.disabled,true);
  assert.match(form.error.textContent,/закройте окно и откройте карточку заново/);
  assert.equal(form.back.value,'Мой несохранённый вариант');
  assert.equal(card.front,'Текст уже обновлён');
  assert.equal(card.back,'Новый оборот');
  assert.equal(save.mock.calls.length,1);
});

test('a same-title card in the other exam does not inherit edits from a stale session',t=>{
  const {workspace,subject,card,save}=setup(t);
  workspace.oge=store.createOgeWorkspace([subject]);
  const otherSubject=workspace.oge.subjects[0];
  const otherCard={...structuredClone(card),front:'Текст ОГЭ'};
  otherSubject.topics=structuredClone(subject.topics);
  workspace.oge.flashcardsByTopic.one=[otherCard];
  const original=store.beginFlashcardTextEdit(subject.id,'one',card);
  workspace.activeExam='oge';
  assert.equal(store.updateFlashcardText(original,'Неверный экзамен',card.back),'stale');
  assert.equal(otherCard.front,'Текст ОГЭ');
  const current=store.beginFlashcardTextEdit(otherSubject.id,'one',otherCard);
  assert.equal(store.updateFlashcardText(current,'Исправление ОГЭ',otherCard.back),'saved');
  assert.equal(otherCard.front,'Исправление ОГЭ');
  assert.equal(card.front,'Термн\r\nФормула $x$');
  assert.equal(save.mock.calls.length,1);
});

test('deleted/replaced card, hidden subject, replaced workspace or busy store never redirect a text edit',t=>{
  const {workspace,subject,sibling,first,card,save}=setup(t);
  const original=store.beginFlashcardTextEdit(subject.id,'one',card);
  const apply=()=>store.updateFlashcardText(original,'Не сохранять','Не сохранять');
  workspace.flashcardsByTopic.one=[first];
  assert.equal(apply(),'stale');
  const replacement=structuredClone(card);
  workspace.flashcardsByTopic.one=[first,replacement];
  assert.equal(apply(),'stale');
  assert.equal(replacement.front,card.front);
  workspace.flashcardsByTopic.one=[first,card];
  workspace.subjects=[sibling];
  assert.equal(apply(),'stale');
  workspace.subjects=[subject,sibling];
  store.busy=true;
  assert.equal(apply(),'busy');
  store.busy=false;store.mode='demo';
  assert.equal(apply(),'stale');
  store.mode='personal';store.workspace=structuredClone(workspace);
  assert.equal(apply(),'stale');
  assert.equal(save.mock.calls.length,0);
});
