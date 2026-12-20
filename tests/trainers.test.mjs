import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainerByKey,trainerCourse,trainersFor} from '../src/utils/trainerCatalog.js';
import {trainerWarmups} from '../src/utils/trainerWarmups.js';
import {historyScopes,historyGroups,buildHistoryPrompt,checkHistorySet,historyRound,checkHistoryTask} from '../src/utils/historyTasks.js';

test('custom subject names select only relevant trainers and preserve the course label',()=>{
  const courses=[
    ['ЕГЭ · История России','history'],['Русский язык','russian'],['Математика (профиль)','math'],
    ['Базовая математика','math'],['Обществознание','social'],['Биология ЕГЭ 2027','biology'],
    ['Физика','physics'],['Химия','chemistry'],['Информатика и ИКТ','informatics'],
    ['Литература','literature'],['География','geography'],['Английский язык','english']
  ];
  for(const [name,id] of courses) {
    const subject={name,id:'subj_random'};
    const modes=trainersFor(subject);
    assert.ok(modes.length);
    assert.deepEqual(modes,trainersFor({id}));
    const course=trainerCourse(subject);
    const [scope]=historyScopes([],course);
    assert.equal(scope.label,id==='history'?'Вся история России':'Весь курс · '+name);
    assert.equal(historyGroups([],[{studyScope:scope.studyScope}],course)[0].label,course);
  }
  for(const name of ['Музыка','История искусств','Астрофизика','Литературное чтение',''])
    assert.deepEqual(trainersFor({id:'other',name}),[]);
});

test('each trainer has playable offline exercises, a matching prompt and a stable import format',()=>{
  assert.deepEqual(new Set(Object.keys(trainerWarmups)),new Set(trainerByKey.keys()));
  for(const [mode,descriptor] of trainerByKey) {
    const prompt=buildHistoryPrompt(mode,'выбранная тема');
    assert.ok(prompt.includes(descriptor.course) && prompt.includes('выбранная тема'));
    const example=JSON.parse(prompt.split('\n').find(line=>line.startsWith('{')));
    assert.equal(example.mode,mode);
    const questions=trainerWarmups[mode];
    const original=structuredClone(questions);
    const set=checkHistorySet(mode,{mode,questions},2);
    assert.deepEqual(checkHistorySet(mode,JSON.parse(JSON.stringify(set))),set);
    assert.throws(()=>checkHistorySet(mode,{...set,mode:'other'}));
    for(const task of historyRound(set.questions)){
      assert.equal(task.kind,descriptor.kind);
      assert.ok(task.explanation);
      assert.ok(checkHistoryTask(task,task.answers));
      assert.ok(!checkHistoryTask(task,['']));
      if(task.options)assert.ok(task.answers.every(v=>task.options.includes(v)));
      for(const field of Object.keys(example.questions[0]))assert.ok(field in task,mode+' '+field);
    }
    assert.deepEqual(questions,original);
  }
});

test('numeric and word inputs accept equivalent forms without accepting unrelated answers',()=>{
  const parse=(mode,value)=>checkHistorySet(mode,{mode,questions:[{prompt:'Q',answers:[value],kind:'choice',options:['X']}]}).questions[0];
  const n=parse('equation','-3,5');
  for(const s of ['−03.500','-3,50',' -3.5 '])assert.ok(checkHistoryTask(n,[s]));
  for(const s of ['3.5','-3.501','-3,5 мм','-3,5.0',''])assert.ok(!checkHistoryTask(n,[s]));
  for(const s of ['NaN','1/2','1e2',' ','3 м',null])assert.throws(()=>parse('scale',s));
  assert.ok(checkHistoryTask(parse('oxidation','+6'),['6']));
  assert.ok(checkHistoryTask(parse('grammar','went'),[' WENT ']));
  assert.ok(!checkHistoryTask(parse('spelling','лён'),['лен']));
  assert.throws(()=>parse('grammar','two words'));
  assert.throws(()=>parse('spelling','-'));
  const stress=checkHistorySet('stress',{mode:'stress',questions:trainerWarmups.stress}).questions[0];
  assert.ok(!checkHistoryTask(stress,['звОнит']));
});
