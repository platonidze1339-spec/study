import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { draftTest, saveTestDraft } from '../src/utils/practice.js';
import { evaluateQuestion } from '../src/utils/helpers.js';
import { normalizeQuestionList, parseTestCodeInput, warmupTest } from '../src/views/tests.js';

const fragmentA='Документ А: в 1703 году заложен Санкт-Петербург.';
const fragmentB='Документ Б: в 1709 году произошла Полтавская битва.';
const common='Источник к первому вопросу: между событиями прошло два года.';

function fixture() {
  const local=new store.constructor();
  local.save=()=>{};
  local.workspace=structuredClone(PERSONAL_EMPTY_DATA);
  const completed={id:'probe',title:'Пётр I',completed:true,module:'История'};
  const subject={id:'hist-probe',name:'История',shortName:'История',topics:[completed,
    {id:'unfinished',title:'Не закрыта',completed:false,module:'История'}]};
  const second={id:'rus-probe',name:'Русский язык',topics:[{id:'rus-one',title:'Лексика',completed:true}]};
  local.workspace.subjects=[subject,second];
  return {local,subject,second,completed};
}

function sample() {
  return {
    id:'context-probe',title:'Документы эпохи',subjectId:'hist-probe',topicId:'probe',
    passages:[null,{id:'doc-a',text:fragmentA},{id:'doc-b',text:fragmentB,forQuestions:[3]}],
    questions:[
      {id:'one',type:'radio',prompt:'Выпишите указанный в документе год.',options:['1703','1709'],correctIndex:0,passageId:'doc-a',mediaId:'synthetic-image'},
      {id:'two',type:'input',prompt:'Назовите битву из документа.',answer:'Полтавская',egeNumber:'3'}
    ]
  };
}

test('pasted tests present the same document, media and grading in direct, warmup and closed-lesson tests',t=>{
  t.mock.method(Math,'random',()=>.999);
  const {local,subject}=fixture();
  const inserted=parseTestCodeInput(JSON.stringify(sample()));
  // Exact normalization path used by the normal pasted-test form.
  inserted.questions=normalizeQuestionList(inserted.questions);
  local.addCustomTestFromCode(inserted);
  const test=local.getTestsForTopic(subject.id,'probe')[0];
  const direct=normalizeQuestionList(test.questions,test);
  const warm=warmupTest(subject,[test],10);
  const before=structuredClone(local.state.customTests);
  const blitz=local.buildClosedTopicsBlitzTest(subject.id,7);
  const questions=normalizeQuestionList(blitz.questions,blitz);
  assert.deepEqual(direct.map(q=>q.passage),[fragmentA,fragmentB]);
  assert.deepEqual(warm.questions.map(q=>q.passage),[fragmentB,fragmentA]);
  assert.deepEqual(questions.map(q=>q.passage),[fragmentA,fragmentB]);
  assert.equal(questions[0].mediaId,'synthetic-image');
  assert.deepEqual(questions.map(q=>q._originQuestionId),direct.map(q=>q.id));
  assert.equal(new Set(questions.map(q=>q.id)).size,2);
  assert.ok(evaluateQuestion(questions[0],0).isCorrect);
  assert.ok(evaluateQuestion(questions[1],'Полтавская').isCorrect);
  assert.deepEqual(local.state.customTests,before);
  local.recordTestAttempt({testId:blitz.id,subjectId:subject.id,topicId:'probe',earned:0,maxPoints:2,wrongQuestions:questions});
  const bank=local.getVisibleMistakes(subject.id);
  assert.deepEqual(bank.map(row=>row.question.passage),[fragmentB,fragmentA]);
  assert.equal(bank[1].question.mediaId,'synthetic-image');
});

test('legacy duplicate/missing IDs are stable by source, not by random sample order',t=>{
  t.mock.method(Math,'random',()=>0);
  const {local,subject,second}=fixture();
  const raw=sample();
  raw.questions[0].id='repeat';raw.questions[1].id='repeat';
  raw.questions.push({type:'text',prompt:'Без номера',answer:'Ответ'});
  const other={id:'second-test',subjectId:second.id,topicId:'rus-one',passage:common,
    questions:[{id:'first',type:'text',prompt:'Из общего отрывка',answer:'Два'},{id:'second',type:'text',prompt:'Без отрывка',answer:'Три'}]};
  // Loaded workspace from an older JSON copy, not a recently re-saved test.
  local.workspace.customTests=[raw,other];
  const source=structuredClone(local.workspace.customTests);
  const normal=normalizeQuestionList(raw.questions,raw);
  assert.deepEqual(normal.map(q=>q.id),['repeat','q_2','q_3']);
  const scoped=local.buildClosedTopicsBlitzTest(subject.id,3);
  assert.deepEqual(scoped.questions.map(q=>q._originQuestionId),['q_2','q_3','repeat']);
  const both=local.buildClosedTopicsBlitzTest(null,7);
  assert.equal(both.questions.length,5);
  assert.equal(new Set(both.questions.map(q=>q.id)).size,5);
  assert.equal(both.questions.find(q=>q._originSubjectId===second.id && q._originQuestionId==='first').passage,common);
  assert.equal(both.questions.find(q=>q._originSubjectId===second.id && q._originQuestionId==='second').passage,undefined);
  assert.deepEqual(local.workspace.customTests,source);
  local.recordTestAttempt({testId:both.id,subjectId:subject.id,topicId:'probe',earned:0,maxPoints:5,wrongQuestions:both.questions});
  const bank=local.getVisibleMistakes();
  assert.equal(bank.length,5);
  assert.deepEqual(new Set(bank.filter(row=>row.subjectId===subject.id).map(row=>row.key)),
    new Set(['context-probe::repeat','context-probe::q_2','context-probe::q_3']));
  assert.ok(bank.some(row=>row.subjectId===second.id && row.topicId==='rus-one' && row.question.passage===common));
});

test('unchosen source tests are not materialized, and an old blitz draft is not rewritten',t=>{
  t.mock.method(Math,'random',()=>.999);
  const {local,subject}=fixture();
  let unchosenReads=0;
  const laterQuestion={id:'later',type:'text',prompt:'Другое задание',answer:'Другое'};
  Object.defineProperty(laterQuestion,'probe',{enumerable:true,get(){unchosenReads++;return true;}});
  const oldTest={id:'blitz_old',subjectId:subject.id,topicId:'probe',isReviewBlitz:true,
    questions:[{id:'blitz_old_q',prompt:'Из старой отработки',_originQuestionId:'old'}]};
  saveTestDraft(local,oldTest,subject.id,'practice',{answers:{blitz_old_q:'Ответ'},total:1,answered:1});
  const oldDraft=structuredClone(local.state.testDrafts[0]);
  const later={id:'not-picked',subjectId:subject.id,topicId:'probe',questions:[laterQuestion]};
  const open={id:'open-lesson',subjectId:subject.id,topicId:'unfinished',questions:[laterQuestion]};
  local.workspace.customTests=[sample(),later,open];
  const one=local.buildClosedTopicsBlitzTest(subject.id,1);
  assert.deepEqual(one.questions.map(q=>q._originQuestionId),['one']);
  assert.equal(unchosenReads,0);
  assert.equal(local.buildClosedTopicsBlitzTest(subject.id,0),null);
  assert.deepEqual(local.state.testDrafts,[oldDraft]);
  assert.deepEqual(draftTest(local,local.state.testDrafts[0]),oldTest);
});
