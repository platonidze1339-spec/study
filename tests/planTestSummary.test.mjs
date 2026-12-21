import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { CODE_TESTS } from '../content/tests/manifest.js';
import { DEMO_DATA, PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

function localStore(workspace=PERSONAL_EMPTY_DATA) {
  const local=new store.constructor();
  local.mode = workspace===DEMO_DATA ? 'demo' : 'personal';
  local.workspace=structuredClone(workspace);
  return local;
}
const question={id:'q',type:'single',prompt:'Вымышленный вопрос',options:['Да','Нет'],correctIndex:0};
const fixtureTopic=(id,completed=false)=>({id,completed,title:'Тема '+id,module:'Модуль'});
const fixtureTest=(id,subjectId,topicId,extra={})=>({id,subjectId,topicId,title:'Тест '+id,questions:[question],...extra});

function checkParity(local,subjectId) {
  const topics=local.getSubject(subjectId)?.topics || [];
  const result=local.getTopicPlanTestSummary(subjectId);
  assert.deepEqual(topics.map(({id})=>result.counts.get(id)||0),
    topics.map(({id})=>local.getTestsForTopic(subjectId,id).length));
  assert.equal(result.canBlitz,Boolean(local.buildClosedTopicsBlitzTest(subjectId,1)));
  return result;
}

test('actual starter/demo courses have identical badge counts and blitz eligibility', () => {
  for(const workspace of [PERSONAL_EMPTY_DATA,DEMO_DATA]) {
    const local=localStore(workspace);
    const before=structuredClone(local.workspace);
    for(const subject of local.getSubjects()) checkParity(local,subject.id);
    assert.deepEqual(local.workspace,before);
  }
});

test('plan keeps custom-first per-topic dedup, test order, and all lesson exclusions', t => {
  const length=CODE_TESTS.length;
  t.after(()=>CODE_TESTS.splice(length));
  const local=localStore();
  const [ours,other]=local.getSubjects();
  const closed=fixtureTopic('closed',true), open=fixtureTopic('open');
  ours.topics=[closed,open];
  const cod=(id,subjectId,topicId,extra)=>CODE_TESTS.push(fixtureTest(id,subjectId,topicId,extra));
  cod('shadowed',ours.id,closed.id); // The only built-in with questions on a completed topic.
  cod('other-course',ours.id,closed.id,{examLabel:'ОГЭ'});
  cod('fipi-full',ours.id,closed.id,{fipiKind:'full_mock'});
  cod('other-subject',other.id,closed.id);
  cod('open',ours.id,open.id,{examLabel:'ЕГЭ'});
  local.state.customTests=[
    fixtureTest('shadowed',ours.id,closed.id,{questions:[]}),
    fixtureTest('shadowed',ours.id,closed.id), // later duplicate can't contribute questions or count
    fixtureTest('shadowed',ours.id,open.id), // same ID in another topic gets its own topic badge
    fixtureTest('study-set',ours.id,closed.id,{studySetId:'set'}),
    fixtureTest('fipi-drill',ours.id,closed.id,{fipiKind:'number_drill'}),
    fixtureTest('sentinel',ours.id,'__fipi__'),
    fixtureTest('foreign',other.id,closed.id)
  ];
  const stats=checkParity(local,ours.id);
  assert.deepEqual(local.getTestsForTopic(ours.id,open.id).map(item=>[item.id,item.source]),
    [['shadowed','custom'],['open','code']]);
  assert.equal(stats.counts.get(closed.id),1);
  assert.equal(stats.counts.get(open.id),2);
  assert.equal(stats.canBlitz,false);
  assert.equal(checkParity(local,other.id).counts.size,0);

  local.state.customTests.splice(0,1);
  assert.equal(checkParity(local,ours.id).canBlitz,true);
  assert.equal(local.buildClosedTopicsBlitzTest(ours.id,1).questions[0]._originTestId,'shadowed');
});

test('each exam keeps its own custom tests and only its labelled built-ins', t => {
  const length=CODE_TESTS.length;
  t.after(()=>CODE_TESTS.splice(length));
  const local=localStore();
  const ege=local.getSubjects()[0], tid='shared';
  ege.topics=[fixtureTopic(tid,true)];
  local.workspace.oge=local.createOgeWorkspace([ege]);
  const oge=local.workspace.oge.subjects[0];
  oge.topics=[fixtureTopic(tid,true)];
  CODE_TESTS.push(fixtureTest('ege-code',ege.id,tid,{questions:[]}),
    fixtureTest('oge-code',ege.id,tid,{examLabel:'ОГЭ'}));
  local.workspace.customTests=[fixtureTest('ege-custom',ege.id,tid,{questions:[]})];
  local.workspace.oge.customTests=[fixtureTest('oge-custom',oge.id,tid),fixtureTest('oge-custom-2',oge.id,tid)];
  assert.deepEqual(local.getTestsForTopic(ege.id,tid).map(item=>item.id),['ege-custom','ege-code']);
  assert.deepEqual([...checkParity(local,ege.id).counts.values()],[2]);
  assert.equal(checkParity(local,ege.id).canBlitz,false);
  local.workspace.activeExam='oge';
  assert.deepEqual(local.getTestsForTopic(oge.id,tid).map(item=>item.id),['oge-custom','oge-custom-2','oge-code']);
  assert.deepEqual([...checkParity(local,oge.id).counts.values()],[3]);
  assert.equal(checkParity(local,oge.id).canBlitz,true);
  const hidden=local.getSubjects().pop();
  local.state.hiddenSubjects=[hidden];
  assert.equal(checkParity(local,hidden.id).canBlitz,false);
});

test('reading Plan test badges neither samples a question nor mutates the active state', t => {
  const local=localStore();
  const subject=local.getSubjects()[0], tid='current';
  subject.topics=[fixtureTopic(tid,true)];
  local.state.customTests=[fixtureTest('ready',subject.id,tid)];
  const before=structuredClone(local.workspace);
  t.mock.method(Math,'random',()=>{throw Error('Plan should not sample');});
  t.mock.method(local,'buildClosedTopicsBlitzTest',()=>{throw Error('Plan should not build a test');});
  assert.equal(local.getTopicPlanTestSummary(subject.id).canBlitz,true);
  assert.equal(local.getTopicPlanTestSummary(subject.id).counts.get(tid),1);
  assert.deepEqual(local.workspace,before);
});
