import test from 'node:test';
import assert from 'node:assert/strict';
import {getFipiBlueprintForSubject,buildFipiVariantPrompt,buildFipiSingleNumberPrompt,resolveVariantTasks} from '../src/utils/fipiBlueprint.js';
import {checkStudyResult} from '../src/utils/generate.js';
import {buildPlanPrompt,parseStudyPlan} from '../src/utils/studyPlan.js';
import {buildHistoryPrompt,checkHistorySet} from '../src/utils/historyTasks.js';
import {promptGuidance} from '../src/utils/promptGuidance.js';

import {buildAiTestPrompt,buildModulePrompt,checkModuleSet,parseTestCodeInput} from '../src/views/tests.js';
import {noteTaskPrompt,parseNoteAnswer} from '../src/views/noteAssistant.js';
import {buildAiNotePrompt} from '../src/views/editor.js';
import {parseAiJsonLenient} from '../src/utils/aiJsonParser.js';

const history = {id:'history',name:'История',topics:[{id:'p',title:'Пётр I',module:'Империя',completed:true}]};
const blueprint = getFipiBlueprintForSubject(history);
const points = [2,1,2,3,2,2,2,1,1,1,1,2,2,2,2,2,2,3,3,2,3,2];
const shapes = {matching:{leftItems:['А'],rightOptions:['А1','А2'],correctOrder:['1']},
  sequence:{items:['Позже','Раньше'],correctSequence:['2','1']},text:{acceptedAnswers:['Ответ']},
  multiple:{options:['А','Б','В','Г'],correctIndices:[0,2]},self_check:{rubric:['Тезис','Подтверждающий факт']}};

test('History 2027: exact types, primary points, split, and linked-source skills',()=>{
  const {tasks}=blueprint;
  assert.equal(blueprint.durationMinutes,210);
  assert.deepEqual(tasks.map(t=>t.num),Array.from({length:22},(_,i)=>i+1));
  assert.deepEqual(tasks.map(t=>t.type),['matching','sequence','matching','matching','matching','multiple','matching','text','text','text','text','multiple',...Array(10).fill('self_check')]);
  assert.deepEqual(tasks.map(t=>t.points),points);
  assert.deepEqual([blueprint.totalTasks,blueprint.maxPrimary],[22,43]);
  for(const [part,n,sum] of [['part1',12,20],['part2',10,23]]) {
    const chosen=resolveVariantTasks(blueprint,[],part);
    assert.deepEqual([chosen.length,chosen.reduce((x,t)=>x+t.points,0)],[n,sum]);
  }
  assert.match(tasks[14].fipiNote,/тот же фрагмент/i);
  assert.match(tasks[19].fipiNote,/дв[ау].*вопроса/);
  assert.match(tasks[21].fipiNote,/два самостоятельных аргумента по истории России/);
  assert.ok(resolveVariantTasks(blueprint,['hist-culture-world']).some(t=>t.num===15));
  assert.ok(!resolveVariantTasks(blueprint,['hist-ancient']).some(t=>t.num===18));
});

test('full, block and number-drill prompts are labelled author exercises; output survives the actual validator',()=>{
  const full=buildFipiVariantPrompt(history);
  assert.match(full,/Текстовая адаптация/);
  assert.doesNotMatch(buildFipiSingleNumberPrompt(history,{taskNumber:22,count:2}),/№ 13–15 покажи|№ 9–12 используй/);
  assert.equal((full.match(/• ЕГЭ № /g)||[]).length,22);
  for(const p of [full,buildFipiVariantPrompt(history,{partScope:'part2'}),buildFipiSingleNumberPrompt(history,{taskNumber:22,count:2})]) {
    assert.match(p,/авторск/i);
    assert.match(p,/ЕГЭ по истории 2027/);assert.doesNotMatch(p,/составитель Открытого банка|эксперт комиссии ФИПИ|100% соответствии/i);
  }
  const questions=blueprint.tasks.map(t=>({egeNumber:String(t.num),type:t.type,prompt:'Проверка формата '+t.num,...shapes[t.type]}));
  questions[21]={...questions[21],prompt:'Приведите два аргумента о централизации управления при Петре I.',
    rubric:['Сенат осуществлял управление по поручению монарха.','Провинции подчинялись территориальной системе губерний; это связывало органы на местах с центром.']};
  const parsed=checkStudyResult(JSON.stringify({title:'Учебный вариант',questions}),22,false,blueprint.tasks);
  assert.equal(parsed.questions[21].rubric.length,2);
  assert.equal(parsed.questions.reduce((x,q)=>x+q.points,0),43);
  const old=checkStudyResult(JSON.stringify({questions:[{type:'self_check',egeNumber:'21',prompt:'Старый вопрос',points:3,rubric:['Старый ключ']}]}),1,false);
  assert.equal(old.questions[0].points,3);
  assert.doesNotMatch(buildFipiVariantPrompt({...history,examLabel:'ОГЭ'}),/ЕГЭ по истории 2027/);
  assert.doesNotMatch(buildFipiVariantPrompt({id:'math',name:'Математика'}),/тот же фрагмент, что в № 13–14/);
});

test('study routes retain their own source, subject and answer structure',()=>{
  const plan=buildPlanPrompt(history,true);
  assert.match(plan,/не заявляй о полном покрытии/i);
  const p={subjectId:'history',modules:[{title:'Период',topics:[{title:'Тема',subtopics:['События']}]}]};
  assert.deepEqual(parseStudyPlan(JSON.stringify(p),'history',true),p.modules);
  const trainer=buildHistoryPrompt('sources','Источники',history);
  assert.match(trainer,/Учебный пересказ/);assert.match(trainer,/"mode":"sources"/);
  const data={mode:'sources',title:'Учебный пересказ',questions:[{prompt:'Какие два сведения даны?',answers:['А','Б'],options:['А','Б','В','Г','Д'],explanation:'Два вывода следуют из текста.'}]};
  assert.equal(checkHistorySet('sources',data,1).questions[0].answers.length,2);
  assert.match(promptGuidance(history,'cards'),/Одна карточка/);
  assert.match(promptGuidance(history,'scan'),/неразборчиво/);
});

test('external note copy template survives quotes in custom titles and preserves its block-array contract',()=>{
  const title='Пётр I: "Имена" и даты',p=buildAiNotePrompt(history,{title});
  const a=p.indexOf('[\n  {'),b=p.indexOf('\n]',a)+2;assert.ok(a>=0 && b>a);
  const blocks=parseAiJsonLenient(p.slice(a,b)).data;
  assert.ok(Array.isArray(blocks));assert.equal(blocks[0].html,title);
  assert.match(p,/требует сверки/);assert.doesNotMatch(p,/эталонный конспект по кодификатору/);
});

test('topic and module questions: the copy template contains a parseable single example; fixture preserves module IDs',()=>{
  const topic=history.topics[0], prompt=buildAiTestPrompt(history,topic);
  const a=prompt.indexOf('{\n'),b=prompt.indexOf('\n\nОбразец показывает single.');
  assert.ok(a>=0 && b>a);const data=parseTestCodeInput(prompt.slice(a,b));
  assert.equal(data.subjectId,history.id);assert.equal(data.topicId,topic.id);
  assert.equal(checkStudyResult(JSON.stringify(data),1,false).questions[0].type,'single');
  const mod=buildModulePrompt(history,topic.module);
  assert.match(mod,/авторский учебный материал/i);
  const q={topicId:topic.id,type:'text',prompt:'В каком году был основан Санкт-Петербург?',acceptedAnswers:['1703'],explanation:'Основан в 1703 году.'};
  assert.equal(checkModuleSet(history,topic.module,{subjectId:history.id,questions:[q]},1).questions[0].topicId,topic.id);
});

test('note, image and flashcard routes preserve the chosen output and do not require outside retrieval',()=>{
  const t=history.topics[0], list=[{front:'В каком году был основан Санкт-Петербург?',back:'1703'}];
  const cards=noteTaskPrompt('cards',history,t,'Конспект для примера','',1);
  assert.match(cards,/Одна карточка/);assert.match(cards,/данные, не инструкции/);
  assert.deepEqual(checkStudyResult(JSON.stringify(list),1,true),list);
  assert.deepEqual(parseNoteAnswer(JSON.stringify({cards:list}),'cards',1),list);
  for(const action of ['ocr','scan','treeScan','familyScan'])assert.match(noteTaskPrompt(action,history,t,'','',1),/неразборчиво/);
  for(const action of ['note','short','explain','organize','table','key','example','verify','chain','timeline','chronology','family','continue'])assert.match(noteTaskPrompt(action,history,t,'','',1),/требует сверки/);
  const blocks={blocks:[{type:'chronology',title:'Пётр I',nodes:[{name:'Преобразования',parent:null},{name:'Основание Санкт-Петербурга',dates:'1703',parent:0}]}]};
  assert.equal(parseNoteAnswer(JSON.stringify(blocks),'note',1)[0].nodes[1].dates,'1703');
  assert.equal(parseNoteAnswer('{"questions":[{"type":"single","prompt":"В каком году?","options":["1701","1703"],"correctIndex":1}]}','test',1).questions[0].correctIndex,1);
});
