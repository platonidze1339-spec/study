import test from 'node:test';
import assert from 'node:assert/strict';
import { renderHomeView } from '../src/views/home.js';
import { renderTrainersView } from '../src/views/historyLab.js';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { lastMaterial } from '../src/utils/practice.js';

function screen() {
  let markup='', elements=[];
  const surface={
    get innerHTML(){return markup;},
    set innerHTML(html){
      markup=html;
      elements=[...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map(([,tag,attributes])=>{
        const attr=Object.fromEntries([...attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([,name,value])=>[name,value ?? '']));
        const children=new Map();
        const element={tagName:tag.toUpperCase(),attr,style:{},classList:{add(){},toggle(){}},
          dataset:Object.fromEntries(Object.entries(attr).filter(([a])=>a.startsWith('data-')).map(([a,v])=>[a.slice(5),v])),
          querySelector(child){if(!children.has(child))children.set(child,{});return children.get(child);},
          setAttribute(key,value){attr[key]=value;}, scrollIntoView(){},
          focus(){surface.focused=element;},
          addEventListener(type,fn){element['on'+type]=fn;}
        };
        return element;
      });
    },
    querySelector(selector){return this.querySelectorAll(selector)[0] || null;},
    querySelectorAll(selector){
      return elements.filter(({tagName,attr})=>selector.split(',').map(s=>s.trim()).some(s=>{
        if(s[0]==='#')return attr.id===s.slice(1);
        if(s[0]==='.')return (attr.class || '').split(/\s+/).includes(s.slice(1));
        if(s[0]==='[')return Object.hasOwn(attr,s.slice(1,-1));
        return tagName===s.toUpperCase();
      }));
    }
  };
  return surface;
}

function courseFixture(t, subjects, oge=false) {
  const prior={workspace:store.workspace,mode:store.mode};
  t.after(()=>Object.assign(store,prior));
  const workspace=structuredClone(PERSONAL_EMPTY_DATA);
  workspace.subjects=subjects;
  workspace.profile.lastSubjectId=subjects[0]?.id;
  if (oge) {
    workspace.oge=store.createOgeWorkspace(subjects);
    workspace.activeExam='oge';
    workspace.oge.profile.lastSubjectId=subjects[0]?.id;
  }
  Object.assign(store,{workspace,mode:'personal'});
  for(const [key,value] of Object.entries({
    document:{getElementById:()=>null,createElement:()=>({
      content:{textContent:''},set innerHTML(html){this.content.textContent=html.replace(/<[^>]*>/g,'').trim();}
    })},
    window:{scrollTo(){},innerHeight:640},
    fetch:()=>{throw Error('Network access is not allowed in this fixture');}
  })){
    const before=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>before?Object.defineProperty(globalThis,key,before):delete globalThis[key]);
  }
  const save=t.mock.method(store,'save',()=>{});
  const events=[];
  const nav={navigate:(...args)=>events.push(args),openSubject:(...args)=>events.push(args)};
  const root=screen();
  const paint=()=>renderHomeView(root,nav);
  const click=(selector='#continue')=>root.querySelector(selector).onclick();
  return {root,nav,events,save,paint,click};
}

const russian = () => ({id:'russian',name:'Русский язык',color:'#385A9C',icon:'pen',topics:[]});
const history = () => ({id:'history',name:'История России',color:'#385A9C',icon:'landmark',topics:[]});
const unknown = () => ({id:'drawing',name:'Рисование',color:'#385A9C',icon:'pen',topics:[]});
const topic = (id,title) => ({id,title,module:'Модуль',completed:false});

for(const oge of [false,true]) test('fresh '+(oge?'OGE':'EGE')+' opens, solves and finishes the two bundled tasks without saving',t=>{
  const {root,nav,events,save,paint,click}=courseFixture(t,[russian(),history()],oge);
  const before=structuredClone(store.workspace);
  paint();
  assert.match(root.innerHTML,/data-home-step="warmup"/);
  assert.match(root.innerHTML,/<h2>Ударения<\/h2>/);
  assert.equal(root.querySelector('#continue').tagName,'BUTTON');
  assert.equal(root.querySelector('#continue').attr.type,'button');
  click('#hero-plan');
  assert.deepEqual(events.pop(),['russian','plan']);
  click();
  assert.equal(events.at(-1)[0],'trainers');
  const route=events.at(-1)[1];
  assert.deepEqual(route,{subjectId:'russian',homeWarmup:'stress'});
  renderTrainersView(root,nav,route);
  assert.ok(!Object.hasOwn(route,'homeWarmup'));
  assert.equal(root.focused,root.querySelector('[data-trainer-heading]'));
  assert.equal(root.focused.attr.tabindex,'-1');
  assert.match(root.innerHTML,/Разминка · 1 из 2/);
  const answer=(value)=>{
    const choice=root.querySelectorAll('[data-choice]').find(b=>route.tasks[route.index].options[b.dataset.choice]===value);
    choice.onclick();
    root.querySelector('form').onsubmit({preventDefault(){}});
    assert.match(root.querySelector('.hist-result').innerHTML,/Верно!/);
    root.querySelector('form').onsubmit({preventDefault(){}});
  };
  answer('звонИт');
  renderTrainersView(root,nav,route); // Normal redraw must not restart the one-shot route.
  assert.match(root.innerHTML,/Разминка · 2 из 2/);
  answer('каталОг');
  assert.match(root.innerHTML,/>2 из 2</);
  click('[data-back]');
  assert.deepEqual(events.pop(),['home']);
  assert.deepEqual(store.workspace,before);
  assert.equal(save.mock.calls.length,0);
});

test('existing material outranks a starter, but blank, deleted and hidden recent topics cannot create a fake resume',t=>{
  const language=russian();
  language.topics=[topic('empty','Пустая тема'),topic('later','Есть карточки')];
  language.activeTopicId='empty';
  const {root,events,save,paint,click}=courseFixture(t,[language]);
  store.state.notesByTopic.empty={blocks:[{type:'h1',html:'Пустая тема'},{type:'p',html:'<br>'}]};
  lastMaterial.set(store.state,{subjectId:'russian',topicId:'empty',tab:'notes'});
  paint();
  assert.match(root.innerHTML,/data-home-step="warmup"/);
  lastMaterial.set(store.state,{subjectId:'russian',topicId:'deleted',tab:'tests'});
  store.state.flashcardsByTopic.later=[{id:'one',front:'Вопрос',back:'Ответ'}];
  lastMaterial.set(store.state,{subjectId:'hidden-subject',topicId:'old',tab:'notes'});
  paint();
  assert.match(root.innerHTML,/data-home-step="material"/);
  assert.match(root.innerHTML,/<h2>Есть карточки<\/h2>/);
  assert.equal(save.mock.calls.length,0);
  click();
  assert.deepEqual(events.pop(),['russian','cards']);
  assert.equal(store.getActiveTopic('russian').id,'later');
  assert.equal(save.mock.calls.length,1);
});

test('a saved draft and an intentional visit to a tab on a real lesson remain resumable',t=>{
  const language=russian();
  language.activeTopicId='saved-topic';
  language.topics=[topic('saved-topic','Свой материал')];
  const {root,events,paint,click}=courseFixture(t,[language]);
  store.state.customTests=[{id:'saved-test',subjectId:'russian',topicId:'saved-topic',
    title:'Вопросы',questions:[{type:'text',prompt:'Вопрос?',answer:'Ответ'}]}];
  lastMaterial.set(store.state,{subjectId:'russian',topicId:'saved-topic',tab:'cards'});
  paint();
  assert.match(root.innerHTML,/Вернуться к карточкам/);
  assert.match(root.innerHTML,/В этой теме ещё нет карточек/);
  click();
  assert.deepEqual(events.pop(),['russian','cards']);
  store.state.testDrafts=[{id:'draft1',testId:'saved-test',topicId:'saved-topic',subjectId:'russian',
    title:'Моя попытка',mode:'practice',answered:1,total:2}];
  paint();
  assert.match(root.innerHTML,/data-home-step="draft"/);
  assert.match(root.innerHTML,/Ответов · 1 из 2/);
  click();
  assert.deepEqual(events.pop(),['review',{draft:'draft1'}]);
});

test('unsupported selected courses and stale cross-course warmup intents fall back without switching subjects',t=>{
  const {root,nav,events,paint,click}=courseFixture(t,[unknown(),russian()]);
  store.state.profile.studySubjectId='drawing';
  paint();
  assert.match(root.innerHTML,/data-home-step="plan"/);
  assert.match(root.innerHTML,/Готовой разминки пока нет/);
  click();
  assert.deepEqual(events.pop(),['drawing','plan']);
  const route={subjectId:'drawing',homeWarmup:'stress'};
  renderTrainersView(root,nav,route);
  assert.ok(!Object.hasOwn(route,'homeWarmup'));
  assert.match(root.innerHTML,/По этому предмету пока нет тренажёров/);
  assert.doesNotMatch(root.innerHTML,/class="card hist-task"/);
  store.state.subjects=[];
  paint();
  assert.match(root.innerHTML,/data-home-step="subject"/);
  assert.match(root.innerHTML,/Добавьте первый предмет/);
});
