import test from 'node:test';
import assert from 'node:assert/strict';
import { getFipiBlueprintForSubject } from '../src/utils/fipiBlueprint.js';
import { historyMockScoring, convertPrimaryToSecondary } from '../src/utils/egeScale.js';
import { ogeGrade } from '../src/utils/oge.js';
import { store, validateStudyData } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

function setup() {
  const local=new store.constructor();
  local.mode='personal';
  local.workspace=structuredClone(PERSONAL_EMPTY_DATA);
  local.save=()=>{};
  return {local,history:local.getSubject('history')};
}
function full(questions,examYear) {return {fipiKind:'full_mock',questions,...(examYear ? {examYear} : {})};}
function legacy() {return full(Array.from({length:21},(_,n)=>({egeNumber:String(n+1),points:2})));}

test('approved History 2027 uses raw 43/43 in manual entry and a 22-task full attempt', () => {
  const {local,history}=setup();
  const blueprint=getFipiBlueprintForSubject(history);
  assert.equal(blueprint.tasks.length,22);
  assert.equal(blueprint.maxPrimary,43);
  const recent=full(blueprint.tasks.map(t=>({egeNumber:t.num,points:t.points})),2027);
  assert.deepEqual(historyMockScoring(history,recent),{maxPrimary:43,legacy:false});
  assert.deepEqual(historyMockScoring(history),{maxPrimary:43,legacy:false});
  for(const entry of [local.addMockExam({subjectId:'history',primaryScore:43}),
    local.addMockExam({subjectId:'history',primaryScore:43,historyScoring:historyMockScoring(history,recent)})]) {
    assert.equal(entry.primaryScore,43);
    assert.equal(entry.maxPrimary,43);
    assert.equal(entry.secondaryScore,null);
  }
  assert.equal(local.addMockExam({subjectId:'history',primaryScore:55}).primaryScore,43);
});

test('legacy 42 remains intact, including after current raw results and JSON export', async () => {
  const {local,history}=setup();
  const historical={id:'legacy',subjectId:'history',date:'2026-03-19',source:'Исторический архив',
    primaryScore:42,maxPrimary:42,secondaryScore:100,notes:''};
  local.state.mockExams=[historical];
  const snapshot=structuredClone(historical);
  const scale=historyMockScoring(history,legacy());
  assert.deepEqual(scale,{maxPrimary:42,legacy:true});
  const old=local.addMockExam({subjectId:'history',primaryScore:42,historyScoring:scale});
  assert.equal(old.secondaryScore,100);
  assert.equal(old.maxPrimary,42);
  local.addMockExam({subjectId:'history',primaryScore:43});
  assert.deepEqual(local.state.mockExams[0],snapshot);
  const copy=JSON.parse(await local.exportFullBackupJson());
  validateStudyData(copy.workspace);
  assert.deepEqual(copy.workspace.mockExams[0],snapshot);
  assert.deepEqual(copy.workspace.mockExams.map(x=>[x.primaryScore,x.maxPrimary,x.secondaryScore]),
    [[42,42,100],[42,42,100],[43,43,null]]);
});

test('partial, malformed, or ambiguous History formats do not get a projected /100', () => {
  const {local,history}=setup();
  const partial={fipiKind:'block_mock',questions:[{egeNumber:22,points:3}]};
  const scoring=historyMockScoring(history,partial,3);
  assert.deepEqual(scoring,{maxPrimary:3,legacy:false});
  const record=local.addMockExam({subjectId:'history',primaryScore:2,historyScoring:scoring});
  assert.equal(record.maxPrimary,3);
  assert.equal(record.primaryScore,2);
  assert.equal(record.secondaryScore,null);
  assert.equal(historyMockScoring(history,{...legacy(),examYear:2027},42).legacy,false);
  const duplicate=legacy();duplicate.questions[20].egeNumber='12';
  assert.equal(historyMockScoring(history,duplicate,42).legacy,false);
});

test('History helper never overrides ОГЭ or other subjects', () => {
  const {local,history}=setup();
  const math=local.getSubject('math');
  assert.equal(historyMockScoring(math,legacy(),42),null);
  const mathMock=local.addMockExam({subjectId:'math',primaryScore:math.maxPrimary,historyScoring:{maxPrimary:43}});
  assert.equal(mathMock.maxPrimary,math.maxPrimary);
  assert.equal(mathMock.secondaryScore,convertPrimaryToSecondary('math',math.maxPrimary,math.maxPrimary));
  local.workspace.oge=local.createOgeWorkspace([history]);
  local.workspace.activeExam='oge';
  const ogeHistory=local.getSubject('history');
  assert.equal(historyMockScoring(ogeHistory,legacy(),42),null);
  const ogeMock=local.addMockExam({subjectId:'history',primaryScore:25,historyScoring:{maxPrimary:43}});
  assert.equal(ogeMock.maxPrimary,ogeHistory.maxPrimary);
  assert.equal(ogeMock.secondaryScore,ogeGrade(ogeHistory,ogeMock.primaryScore));
});
