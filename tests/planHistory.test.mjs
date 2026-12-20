import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planOutline,movePlanItem,orderedTopics} from '../src/views/planOrder.js';
import {buildModuleFinal,moduleFinalId,buildModulePrompt,checkModuleSet,moduleFinalFromSet} from '../src/views/tests.js';
import {draftTest,saveTestDraft} from '../src/utils/practice.js';
import {historyModes,historyScopes,historyGroups,buildHistoryPrompt,checkHistorySet,historyRound,historyAnswer,checkHistoryTask} from '../src/utils/historyTasks.js';
import {parseAiJsonLenient} from '../src/utils/aiJsonParser.js';

const topics=[
  {id:'a',module:'I',title:'A',priority:3,difficulty:1,completed:true},
  {id:'b',module:'I',title:'B',parentId:'a',completed:true},
  {id:'c',module:'I',title:'C',parentId:'a',completed:true},
  {id:'d',module:'II',title:'D',completed:false}
];
test('trainers group saved variants by plan order, keeping whole-course and legacy sets distinct',()=>{
  const scopes=historyScopes(topics);
  assert.deepEqual(scopes.map(s=>s.label),['Вся история России','Модуль · I','Тема · A','Тема · B','Тема · C','Модуль · II','Тема · D']);
  const sets=[5,1,3,0].map((i,n)=>({id:i,createdAt:'2026-12-0'+(n+1),studyScope:scopes[i].studyScope}));
  sets.push({id:'old'});
  const groups=historyGroups(topics,sets);
  assert.deepEqual(groups.map(g=>g.label),['I','II','Вся история России','Без модуля']);
  assert.deepEqual(groups[0].items.map(i=>i.set.id),[3,1]);
  assert.equal(groups[0].items[0].topic,'B');
  assert.deepEqual(sets.map(s=>s.id),[5,1,3,0,'old']);
  const changed=topics.map(t=>t.id==='b'?{...t,module:'II',title:'New'}:t);
  assert.equal(historyGroups(changed,[sets[2]])[0].label,'II');
  assert.equal(historyGroups(changed,[sets[2]])[0].items[0].topic,'New');
  assert.equal(historyGroups([],[sets[2]])[0].label,'I');
  assert.deepEqual(historyGroups(topics,[]),[]);
});
test('move modules, siblings and whole families without changing the saved plan',()=>{
  const outline=planOutline(topics);
  const a=outline[0].items,children=a[0].items,b=outline[1].items;
  assert.equal(movePlanItem(children,0,b,0),false);
  assert.equal(movePlanItem(children,0,children,2),true);
  assert.equal(movePlanItem(outline,1,outline,0),true);
  assert.deepEqual(orderedTopics(outline,topics).map(t=>t.id),['d','a','c','b']);
  assert.equal(movePlanItem(a,0,b,0),true);
  const saved=orderedTopics(outline,topics);
  assert.deepEqual(saved.map(t=>t.id),['a','c','b','d']);
  assert.ok(saved.every(t=>t.module==='II'));
  assert.equal(saved[1].parentId,'a');
  assert.equal(saved[0].priority,3);
  assert.equal(saved[0].difficulty,1);
  assert.equal(topics[0].module,'I');
});
test('module final covers every topic, retains passages, sources, card rubrics and the exact draft',()=>{
  const subject={id:'s',topics};
  const source={getTestsForTopic:(_,id)=>id==='a'?[{id:'original',passages:[{id:'x',text:'Excerpt'}],
    questions:Array.from({length:26},(_,i)=>({id:i,prompt:'Question '+i,passageId:'x',options:['A','B'],correctIndex:0}))}]:[],
    getFlashcards:id=>id==='b'?[{id:'card',front:'When?',back:'Now'}]:[],
    getSubject:()=>subject,isFipiTest:()=>false,state:{},save(){}};
  assert.equal(buildModuleFinal(subject,'II',source),null);
  const exam=buildModuleFinal(subject,'I',source);
  assert.equal(exam.id,moduleFinalId({...subject,topics:[...topics].reverse()},'I'));
  assert.equal(exam.questions.length,20);
  assert.equal(new Set(exam.questions.map(q=>q.id)).size,20);
  assert.deepEqual(new Set(exam.questions.map(q=>q._originTopicId)),new Set(['a','b','c']));
  for(const q of exam.questions.filter(q=>q._originTopicId==='a')) {
    assert.equal(q._originTestId,'original');
    assert.equal(q.passage,'Excerpt');
    assert.equal(q.prompt,'Question '+q._originQuestionId);
  }
  assert.deepEqual(exam.questions.find(q=>q._originTopicId==='b').rubric,['Now']);
  assert.equal(exam.questions.find(q=>q._originTopicId==='c').type,'self_check');
  saveTestDraft(source,exam,'s','exam',{answered:1});
  assert.deepEqual(draftTest(source,JSON.parse(JSON.stringify(source.state.testDrafts[0]))),exam);
});
test('AI finals cover exactly the selected module, preserve scoring and isolate errors across variants',()=>{
  const subject={id:'s',name:'Test',topics};
  const prompt=buildModulePrompt(subject,'I');
  for(const t of topics.slice(0,3))assert.ok(prompt.includes(JSON.stringify({topicId:t.id,title:t.title})));
  assert.ok(!prompt.includes('"topicId":"d"'));
  const data={subjectId:'s',title:'Variant',id:'untrusted',questions:[
    {topicId:'a',prompt:'Q1',type:'text',acceptedAnswers:['1'],_originSubjectId:'other',mediaId:'file'},
    {topicId:'b',prompt:'Q2',type:'single',options:['A','B'],correctIndex:0,passage:'Text'},
    {topicId:'c',prompt:'Q3',type:'matching',leftItems:['L'],rightOptions:['R'],correctOrder:['1']}
  ]};
  const check=(payload,count)=>checkModuleSet(subject,'I',payload,count);
  const imported=parseAiJsonLenient('```json\n'+JSON.stringify(data)+'\n```').data;
  const valid=check(imported);
  assert.deepEqual(valid,check(data,3));
  assert.equal(valid.id,undefined);
  assert.equal(valid.questions[0].mediaId,undefined);
  assert.throws(()=>check(data,4));
  assert.throws(()=>check({...data,subjectId:'other'}));
  assert.throws(()=>check({questions:data.questions.slice(1)}),/Нет заданий/);
  assert.throws(()=>check({questions:[...data.questions,{topicId:'d'}]}),/topicId/);
  assert.throws(()=>checkModuleSet(subject,'II',data),/завершите/);
  const bad=structuredClone(data);
  bad.questions[1].correctIndex=7;
  assert.throws(()=>check(bad));
  bad.questions[1].correctIndex=0;
  bad.questions[1].options=['A','A '];
  assert.throws(()=>check(bad),/без повторов/);
  for(const id of ['one','two']) {
    const exam=moduleFinalFromSet(subject,'I',{...check(valid),id});
    assert.equal(exam.id,moduleFinalId(subject,'I'));
    assert.equal(exam.variantId,id);
    assert.equal(exam.questions[1].passage,'Text');
    assert.deepEqual(exam.questions[2].correctOrder,['1']);
    assert.deepEqual(exam.questions.map(q=>q._originTopicId),['a','b','c']);
    assert.ok(exam.questions.every(q=>q._originTestId===id && q._originSubjectId==='s'));
    const source={getSubject:()=>subject,isFipiTest:()=>false,state:{},save(){}};
    saveTestDraft(source,exam,'s','exam',{answered:1});
    assert.deepEqual(draftTest(source,JSON.parse(JSON.stringify(source.state.testDrafts[0]))),exam);
  }
});

const choice={answers:['A'],options:['A','B','C']};
const pairs={labels:['1','2'],answers:['A','B']};
const two={answers:['A','B'],options:['A','B','C']};
const fixtures={
  sequence:{answers:['A','B','C']},people:choice,peers:two,causes:pairs,wars:pairs,reigns:{answers:[1200,1210]},
  dates:pairs,sources:two,
  tree:{...two,root:'X',sibling:'Y'},map:{...choice,map:{label:'Поход',points:[[20,10],[30,40]],hint:'hint'}},
  culture:{...choice,photo:{hint:'hint',file:'File.jpg'}}
};
const payload=mode=>({mode,questions:[{prompt:'Question',explanation:'Details',...fixtures[mode]}]});
test('all history trainers use supplied tasks, handle wrong answers and shuffle without changing saved sets',()=>{
  assert.deepEqual(new Set(historyModes.map(m=>m[0])),new Set(Object.keys(fixtures)));
  assert.deepEqual(historyRound([]),[]);
  for (const [mode] of historyModes) {
    const prompt=buildHistoryPrompt(mode,'topic');
    assert.ok(prompt.includes('"mode":"'+mode+'"') && prompt.includes('topic'));
    const example=JSON.parse(prompt.split('\n').find(line=>line.startsWith('{')));
    assert.ok(Object.keys(fixtures[mode]).every(field=>field in example.questions[0]));
    const set=checkHistorySet(mode,payload(mode),1);
    assert.deepEqual(checkHistorySet(mode,structuredClone(set)),set);
    assert.throws(()=>checkHistorySet(mode,payload(mode),2));
    assert.throws(()=>checkHistorySet(mode,{mode,questions:[]}));
    const tasks=Array.from({length:25},()=>historyRound(set.questions)[0]);
    assert.deepEqual(set,checkHistorySet(mode,payload(mode)));
    for (const q of tasks) {
      assert.equal(q.prompt,'Question');
      assert.ok(q.explanation && historyAnswer(q).includes(q.answers[0]));
      assert.equal(checkHistoryTask(q,q.answers),true);
      assert.equal(checkHistoryTask(q,[]),false);
      assert.equal(checkHistoryTask(q,q.answers.map(()=>'')),false);
      if(q.answers.length>1) assert.equal(checkHistoryTask(q,q.answers.slice().reverse()),['peers','sources'].includes(mode));
      if(!q.options)continue;
      assert.equal(new Set(q.options).size,q.options.length);
      assert.ok(q.answers.every(a=>q.options.includes(a)));
      if(mode==='sequence')assert.notDeepEqual(q.options,q.answers);
    }
  }
});

test('wrong modes, incomplete keys, invalid routes and repeated pairs cannot start a session',()=>{
  const check=(mode,patch)=>checkHistorySet(mode,{mode,questions:[{...payload(mode).questions[0],...patch}]});
  assert.throws(()=>checkHistorySet('people',payload('map')));
  assert.throws(()=>check('people',{answers:['not an option']}));
  assert.throws(()=>check('peers',{answers:['A','A']}));
  assert.throws(()=>check('causes',{labels:['1']}));
  assert.throws(()=>check('wars',{answers:['A','A']}));
  assert.throws(()=>check('sequence',{answers:['A',' a ']}));
  assert.throws(()=>check('tree',{root:'Y'}));
  assert.throws(()=>check('reigns',{answers:[2020,1980]}));
  assert.throws(()=>check('map',{map:{label:'Поход',hint:'hint',points:[[1,2],[0,92]]}}));
  for(const label of ['Город','Сражение'])assert.ok(check('map',{map:{label,hint:'ok',points:[30,55]}}));
  assert.throws(()=>check('culture',{photo:{}}));
  const safe=check('culture',{photo:{hint:'description',file:'https://example.test/x.jpg'}});
  assert.deepEqual(safe.questions[0].photo,{hint:'description',file:''});
});
