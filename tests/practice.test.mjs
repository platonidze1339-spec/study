import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { DEMO_DATA, PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { cardIntervals, gradeCard, reviewCards, studyDay, focusWeek, planMinutes, weakTopics,
  draftId, draftTest, saveTestDraft, dropDrafts } from '../src/utils/practice.js';
import { normalizeQuestionList, warmupTest } from '../src/views/tests.js';

function workspace() {
  const local = new store.constructor();
  local.save = () => {};
  return local;
}

test('existing cards start due and acquire individual, bounded intervals', () => {
  const local=workspace();
  const start=new Date(2026,11,20,23,55);
  const original=reviewCards(local,'history',+start);
  assert.ok(original.length && original.every(row=>row.due && row.subject.id==='history'));
  const card=original[0].card;
  assert.deepEqual(cardIntervals(card).map(x=>x.days),[0,1,3,7]);
  gradeCard(card,0,start);
  assert.equal(reviewCards(local,'history',+start+599999).filter(e=>e.due).length,original.length-1);
  assert.equal(reviewCards(local,'history',+start+600000).filter(e=>e.due).length,original.length);
  gradeCard(card,2,start);
  assert.equal(studyDay(new Date(card.nextReviewAt)),'2026-12-23');
  assert.equal(cardIntervals(card)[2].days,6);
  for(let i=0;i<10;i++) gradeCard(card,3,start);
  assert.equal(card.intervalDays,180);
  assert.throws(()=>gradeCard(card,4,start));
  assert.equal(card.reviews,12);
});

test('practice and exam drafts keep separate snapshots, even across a JSON round trip',()=>{
  const local=workspace();
  const item=local.getTestsForTopic('russian','rus-roots')[0];
  const progress={answers:{q1:0,q2:['1','2'],q3:{draft:'Мой ответ',score:0}},page:2};
  saveTestDraft(local,item,item.subjectId,'practice',progress);
  progress.answers.q2[0]='3';
  saveTestDraft(local,item,item.subjectId,'exam',progress);
  local.state=local.mergeWithDefaults(DEMO_DATA,JSON.parse(JSON.stringify(local.state)));
  const [exam,practice]=local.state.testDrafts;
  assert.equal(exam.answers.q2[0],'3');
  assert.equal(practice.answers.q2[0],'1');
  assert.equal(practice.answers.q1,0);
  assert.equal(practice.answers.q3.score,0);
  assert.equal(draftTest(local,practice).id,item.id);
  dropDrafts(local.state,d=>d.id===draftId(item.subjectId,item.id,'practice'));
  assert.deepEqual(local.state.testDrafts,[exam]);
  local.state=structuredClone(PERSONAL_EMPTY_DATA);
  assert.ok(!local.state.testDrafts?.length);
  assert.equal(reviewCards(local).length,0);
});

test('blitz restores its original question order and clearing errors removes only matching drills',()=>{
  const local=workspace();
  const blitz=local.buildClosedTopicsBlitzTest();
  saveTestDraft(local,blitz,blitz.subjectId,'practice',{page:1});
  for (const subjectId of ['russian','math']) {
    const drill={id:'mistakes_'+subjectId,isMistakeDrill:true,questions:[{id:'q1'}]};
    local.state.mistakes.push({subjectId,key:subjectId});
    saveTestDraft(local,drill,subjectId,'practice',{});
  }
  local.clearMistakes('math');
  assert.equal(local.state.testDrafts.length,2);
  assert.equal(local.state.testDrafts[0].subjectId,'russian');
  local.clearMistakes(null);
  assert.equal(local.state.testDrafts.length,1);
  assert.deepEqual(draftTest(local,local.state.testDrafts[0]).questions,blitz.questions);
});

test('missing and repeated IDs remain stable when reopening a test',()=>{
  const rows=[{id:'q_2'},{},{id:'q_2'},{id:'q_2_'}];
  const ids=()=>normalizeQuestionList(rows).map(q=>q.id);
  assert.equal(new Set(ids()).size,4);
  assert.deepEqual(ids(),ids());
});

test('warmup uses open topics, preserves sources for mistakes and resumes the same sample',()=>{
  const local=workspace();
  const subject=local.getSubject('history');
  const topic=subject.topics.find(t=>!t.completed);
  const tests=[{id:'a',topicId:topic.id,passage:'Текст',questions:[
    {id:'q',prompt:'Вопрос 1'}, {id:'q',prompt:'Вопрос 2'}
  ]},{id:'b',topicId:topic.id,questions:[{id:'q',prompt:'Вопрос 3'}]}];
  assert.equal(warmupTest(subject,[]),null);
  const set=warmupTest(subject,tests);
  assert.equal(set.questions.length,3);
  assert.equal(new Set(set.questions.map(q=>q.id)).size,3);
  assert.equal(new Set(set.questions.map(q=>q._originTestId+':'+q._originQuestionId)).size,3);
  assert.ok(set.questions.every(q=>q._originTopicId===topic.id && q._originSubjectId===subject.id));
  assert.equal(set.questions.find(q=>q.prompt==='Вопрос 1').passage,'Текст');
  saveTestDraft(local,set,subject.id,'practice',{page:1});
  assert.deepEqual(draftTest(local,local.state.testDrafts[0]).questions,set.questions);
  local.recordTestAttempt({testId:set.id,subjectId:subject.id,earned:0,maxPoints:3,wrongQuestions:set.questions});
  assert.equal(local.state.mistakes.filter(m=>m.topicId===topic.id).length,3);
  const large=warmupTest(subject,[{...tests[0],questions:Array.from({length:9},(_,id)=>({id}))}]);
  assert.equal(large.questions.length,5);
  assert.equal(new Set(large.questions.map(q=>q._originQuestionId)).size,5);
});

test('recommendations use the last three topic scores and skip mixed blitz attempts',()=>{
  const local=workspace();
  local.state.testAttempts=[60,80,70,100].map(pct=>({testId:'test',subjectId:'history',topicId:local.getSubject('history').topics[0].id,pct}));
  local.state.testAttempts.unshift({...local.state.testAttempts[0],testId:'blitz_all_1234',pct:0});
  assert.equal(weakTopics(local)[0].pct,70);
  assert.equal(weakTopics(local,'math').length,0);
  local.state.testAttempts.unshift({...local.state.testAttempts[1],pct:100});
  assert.equal(weakTopics(local).length,0);
});

test('the day plan respects a time limit and weekly focus follows local dates',()=>{
  const steps=[{minutes:7},{minutes:12},{minutes:15}];
  assert.deepEqual(planMinutes(steps,15),[{minutes:7},{minutes:8}]);
  assert.deepEqual(planMinutes(steps,0),[]);
  assert.equal(steps[1].minutes,12);
  const week=focusWeek([{date:'2026-12-31',minutes:10},{date:'2026-12-31',minutes:25}],new Date(2027,0,1));
  assert.deepEqual(week.map(day=>day.minutes),[0,0,0,0,0,35,0]);
});
