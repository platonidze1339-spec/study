import assert from 'node:assert/strict';
import test from 'node:test';
import {store,validateStudyData} from '../src/store/db.js';
import {ogeSubject,ogeGrade,fullOgeMatch} from '../src/utils/oge.js';
import {buildPlanPrompt} from '../src/utils/studyPlan.js';
import {buildModulePrompt} from '../src/views/tests.js';
import {buildHistoryPrompt} from '../src/utils/historyTasks.js';
import {noteTaskPrompt} from '../src/views/noteAssistant.js';
import {getFipiBlueprintForSubject,buildFipiVariantPrompt,buildFipiSingleNumberPrompt,resolveVariantTasks} from '../src/utils/fipiBlueprint.js';

test('OGE 2027 task and point totals, blocks and individual numbers',()=>{
  for (const [name,n,max] of [
    ['Русский язык',13,38],['Профильная математика',25,31],['История',23,35],['Обществознание',20,32],
    ['Химия',23,38],['Физика ОГЭ',22,39],['Информатика',16,21],['Биология',26,47],['География',30,31],
    ['Литература',5,40],['Английский язык',38,68],['Немецкий язык',38,68],['Французский',38,68],['Испанский',38,68]
  ]) {
    const subject=ogeSubject({id:'custom',name});
    const plan=getFipiBlueprintForSubject(subject);
    assert.equal(plan.totalTasks,n,name);
    assert.equal(plan.maxPrimary,max,name);
    assert.deepEqual(plan.blocks.flatMap(b=>b.taskNumbers),plan.tasks.map(t=>t.num));
    assert.deepEqual(plan.parts.flatMap((_,i)=>resolveVariantTasks(plan,[],'part'+(i+1))),plan.tasks);
    const prompt=buildFipiVariantPrompt(subject);
    assert.match(prompt,/ОГЭ \(9 класс/);
    assert.doesNotMatch(prompt,/ЕГЭ|undefined/);
    const questions=plan.tasks.map(t=>({egeNumber:String(t.num),points:t.points}));
    assert.ok(fullOgeMatch(subject,questions));
    assert.ok(!fullOgeMatch(subject,questions.slice(1)));
    for (const task of plan.tasks) {
      const drill=buildFipiSingleNumberPrompt(subject,{taskNumber:task.num,count:3});
      assert.ok(drill.includes(task.title));
      assert.ok(drill.includes('Ровно 3'));
      assert.doesNotMatch(drill,/ЕГЭ|undefined/);
    }
  }
  assert.equal(getFipiBlueprintForSubject(ogeSubject({id:'custom',name:'Астрономия'})),null);
});

test('grade boundaries and special conditions',()=>{
  const math=ogeSubject({name:'Математика'}), rus=ogeSubject({name:'Русский язык'});
  assert.equal(ogeGrade(math,22,1),2);
  assert.equal(ogeGrade(math,22,2),5);
  assert.equal(ogeGrade(math,8,2),3);
  assert.equal(ogeGrade(math,15,2),4);
  assert.equal(ogeGrade(rus,26,5),3);
  assert.equal(ogeGrade(rus,33,8),4);
  assert.equal(ogeGrade(rus,33,9),5);
  assert.equal(ogeGrade(rus,33),null);
});

test('legacy data is preserved, prompts follow the exam, both courses survive backup',async()=>{
  store.save=()=>{};
  const before=structuredClone(store.state);
  store.setExam(true);
  assert.equal(store.getSubject('math').name,'Математика');
  assert.equal(store.getMockExams().length,0);
  assert.equal(store.getFipiTestsForSubject('russian').length,0);
  const subject=store.getSubject('history');
  const topic={id:'a',title:'Рюрик',module:'Русь'};
  subject.topics.push(topic);
  for(const prompt of [buildPlanPrompt(subject),buildHistoryPrompt('dates','Русь',subject),
    buildModulePrompt(subject,'Русь'),noteTaskPrompt('cards',subject,topic,'','',5)]) {
    assert.match(prompt,/ОГЭ/);
    assert.match(prompt,/9 класс/);
    assert.doesNotMatch(prompt,/ЕГЭ/);
  }
  store.addMockExam({subjectId:'math',primaryScore:16,componentScore:3});
  const data=JSON.parse(await store.exportFullBackupJson()).workspace;
  validateStudyData(data);
  store.state=store.mergeWithDefaults(before,data);
  assert.equal(store.getMockExams()[0].secondaryScore,4);
  store.setExam(false);
  assert.deepEqual(store.state.subjects,before.subjects);
  assert.deepEqual(store.state.mockExams,before.mockExams);
  assert.match(buildFipiVariantPrompt(store.getSubject('history')), /ЕГЭ/);
  store.setExam(true);
  assert.equal(store.getSubject('history').topics[0].title,'Рюрик');
});
