import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

function setup() {
  const local=new store.constructor();
  local.mode='personal';
  local.workspace=structuredClone(PERSONAL_EMPTY_DATA);
  const saves=[];
  local.save=(...args)=>saves.push(args);
  return {local,saves};
}

function topic(id,extra={}) {
  return {id,module:'Модуль',title:'Тема '+id,...extra};
}
function reviewed(id,extra={}) {
  return topic(id,{completed:true,completedAt:'2000-01-01T10:00:00.000Z',
    reviewStage:2,nextReviewAt:'2000-01-03T10:00:00.000Z',lastReviewedAt:'2000-01-02T10:00:00.000Z',...extra});
}

test('complete previous topics leaves a completed current topic unchanged and still due', () => {
  const {local,saves}=setup();
  const subject=local.getSubjects()[0];
  const previous=topic('previous',{completed:false,starred:true,reviewRequested:true});
  const earlierDone=reviewed('earlier-done',{reviewStage:1});
  const current=reviewed('current',{priority:3,reviewRequested:true});
  const later=topic('later',{completed:false,nextReviewAt:'2000-01-03T10:00:00.000Z'});
  subject.topics=[earlierDone,previous,current,later];
  local.setActiveTopic(subject.id,current.id,true);
  saves.length=0;
  const before=structuredClone({earlierDone,current,later});
  assert.equal(local.closePreviousAndFocusTopic(subject.id,current.id),undefined);
  assert.deepEqual({earlierDone,current,later},before,'only unfinished topics before current change');
  assert.equal(previous.completed,true);
  assert.equal(previous.reviewStage,0);
  assert.equal(previous.starred,true);
  assert.equal(previous.reviewRequested,true);
  assert.ok(Number.isFinite(Date.parse(previous.completedAt)));
  assert.ok(Date.parse(previous.nextReviewAt)>Date.parse(previous.completedAt));
  assert.equal(subject.topics.filter(t=>t.completed).length,3);
  const dueCurrent=local.getDueReviewTopics(subject.id).find(row=>row.topic===current);
  assert.ok(Number.isInteger(dueCurrent?.nextIntervalDays),'retains scheduled review, not only manual reminder');
  assert.equal(subject.activeTopicId,current.id);
  assert.equal(local.state.profile.lastSubjectId,subject.id);
  assert.deepEqual(saves,[[false,true]]);
});

test('completing earlier topics preserves an unfinished current topic as-is, including missing flags', () => {
  for(const flag of [false,undefined]) {
    const {local,saves}=setup();
    const subject=local.getSubjects()[0];
    const current=topic('current',{reviewRequested:true,nextReviewAt:'2000-01-03T10:00:00.000Z',reviewStage:4});
    if(flag!==undefined)current.completed=flag;
    const before=structuredClone(current);
    subject.topics=[topic('previous',{completed:false}),current];
    assert.equal(local.closePreviousAndFocusTopic(subject.id,current.id),undefined);
    assert.deepEqual(current,before);
    assert.equal(subject.activeTopicId,current.id);
    assert.equal(subject.topics[0].completed,true);
    assert.deepEqual(saves,[[false,true]]);
  }
});

test('only the active exam and valid subject/topic can be completed', () => {
  const {local,saves}=setup();
  const egeSubject=local.getSubjects()[0];
  egeSubject.topics=[topic('shared-previous',{completed:false}),reviewed('shared-current')];
  local.workspace.oge=local.createOgeWorkspace([egeSubject]);
  local.workspace.activeExam='oge';
  const ogeSubject=local.getSubject(egeSubject.id);
  ogeSubject.topics=[topic('shared-previous',{completed:false}),reviewed('shared-current')];
  const egeBefore=structuredClone(egeSubject);
  const egeProfile=structuredClone(local.workspace.profile);
  const ogeCurrent=structuredClone(ogeSubject.topics[1]);
  assert.equal(local.closePreviousAndFocusTopic('missing-subject','shared-current'),undefined);
  assert.equal(local.closePreviousAndFocusTopic(ogeSubject.id,'missing-topic'),undefined);
  assert.equal(saves.length,0);
  assert.equal(local.closePreviousAndFocusTopic(ogeSubject.id,'shared-current'),undefined);
  assert.equal(ogeSubject.activeTopicId,'shared-current');
  assert.equal(ogeSubject.topics[0].completed,true);
  assert.deepEqual(ogeSubject.topics[1],ogeCurrent);
  assert.deepEqual(egeSubject,egeBefore);
  assert.deepEqual(local.workspace.profile,egeProfile);
  assert.deepEqual(saves,[[false,true]]);
});
