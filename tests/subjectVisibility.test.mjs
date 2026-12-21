import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { draftHasHiddenSubject, draftId, draftTest, reviewCards } from '../src/utils/practice.js';
import { renderActiveTestRunner } from '../src/views/tests.js';

function localStore(workspace=structuredClone(PERSONAL_EMPTY_DATA)) {
  const local=new store.constructor();
  local.mode='personal';
  local.workspace=workspace;
  local.save=()=>{};
  return local;
}
const reload = local=>localStore(JSON.parse(JSON.stringify(local.workspace)));
const subjectInput = name=>({name,color:'#112233'});
const mistake=(key,subjectId)=>({key,subjectId});
function drill(id,subjectId,origin) {
  return {id:draftId(subjectId,id,'practice'),testId:id,subjectId,mode:'practice',answers:{q:'Учебный ответ'},
    session:{id,isMistakeDrill:true,questions:[{id:'q',_originSubjectId:origin}]}};
}

test('hide → reload → restore retains topic IDs, notes, cards, attempts, and saved answers', () => {
  let local = localStore();
  const [subject,other]=local.getSubjects();
  const sid=subject.id, topicId='topic-with-materials';
  subject.topics=[{id:topicId,title:'Тема с материалами',module:'Модуль',completed:true}];
  subject.activeTopicId=topicId;
  local.state.profile.studySubjectId=local.state.profile.lastSubjectId=sid;
  local.state.notesByTopic[topicId]={blocks:[{id:'note',type:'p',html:'Вымышленный конспект'}]};
  local.state.flashcardsByTopic[topicId]=[{id:'card',front:'Вопрос',back:'Ответ'}];
  local.state.customTests=[{id:'source',subjectId:sid,topicId,title:'Тест',questions:[]}];
  local.state.testAttempts=[{id:'attempt',subjectId:sid,topicId,testId:'source',pct:75}];
  local.state.mistakes=[mistake('needs-review',sid)];
  const own={subjectId:sid,id:'own-draft',testId:'source',topicId,answers:{q:'Вариант'}};
  const mixed = drill('mixed',other.id,sid);
  const unrelated = drill('unrelated',other.id,other.id);
  local.state.testDrafts=[own,mixed,unrelated];
  const expected=structuredClone(local.state);
  assert.ok(draftTest(local,own));
  assert.equal(local.hideSubject(sid),subject);
  assert.equal(local.state.profile.studySubjectId,null);
  assert.equal(local.state.profile.lastSubjectId,other.id);
  assert.equal(local.getSubject(sid),undefined);
  assert.equal(draftTest(local,own),null);
  assert.equal(draftTest(local,mixed),null);
  assert.ok(draftTest(local,unrelated));
  assert.equal(local.getVisibleMistakes().length,0);
  assert.equal(reviewCards(local).length,0);
  local=reload(local);
  assert.equal(local.state.hiddenSubjects[0].id,sid);
  const restored=local.restoreHiddenSubject(sid);
  assert.equal(restored.activeTopicId,topicId);
  assert.equal(restored.topics[0].id,topicId);
  assert.equal(local.state.hiddenSubjects,undefined);
  assert.deepEqual(local.state.testDrafts,expected.testDrafts);
  assert.deepEqual(local.state.testAttempts,expected.testAttempts);
  assert.deepEqual(local.getTopicNote(topicId),expected.notesByTopic[topicId]);
  assert.deepEqual(local.getFlashcards(topicId),expected.flashcardsByTopic[topicId]);
  assert.equal(reviewCards(local)[0].topic.id,topicId);
  assert.ok(draftTest(local,local.state.testDrafts[0]));
  assert.ok(draftTest(local,local.state.testDrafts[1]));
  assert.equal(local.getVisibleMistakes()[0].key,'needs-review');
});

test('same subject ID in ЕГЭ and ОГЭ is independently hidden and the last active subject is protected', () => {
  const local=localStore();
  const [first,second]=local.getSubjects();
  local.workspace.oge=local.createOgeWorkspace([first,second]);
  const egeId=first.id, ogeId=second.id;
  const egeTopics=structuredClone(local.workspace.subjects);
  local.workspace.activeExam='oge';
  assert.equal(local.hideSubject(ogeId).id,ogeId);
  assert.equal(local.getSubjects().length,1);
  assert.equal(local.hideSubject(egeId),null);
  assert.equal(local.hideSubject('not-enrolled'),null);
  local.workspace.activeExam='ege';
  assert.deepEqual(local.getSubjects(),egeTopics);
  assert.equal(local.restoreHiddenSubject(ogeId),null);
  assert.equal(local.hideSubject(egeId).id,egeId);
  local.workspace.activeExam='oge';
  assert.equal(local.restoreHiddenSubject(ogeId).examLabel,'ОГЭ');
  assert.equal(local.restoreHiddenSubject(egeId),null);
  local.workspace.activeExam='ege';
  assert.equal(local.restoreHiddenSubject(egeId).id,egeId);
});

test('case-insensitive name collisions cannot create an empty duplicate, including after reload', () => {
  let local=localStore();
  const subject=local.getSubjects()[0];
  const phrase=subject.name.replace(/\s+/g,'  ').toLocaleUpperCase('ru');
  const alternate='  '+phrase+'  ';
  assert.throws(()=>local.addSubject(subjectInput(alternate)),/уже есть/);
  local.hideSubject(subject.id);
  local=reload(local);
  assert.throws(()=>local.addSubject(subjectInput(alternate)),/Скрытые предметы/);
  assert.equal(local.addSubject(subjectInput('Новый предмет')).startsWith('subj_'),true);
  assert.equal(local.restoreHiddenSubject(subject.id).id,subject.id);
  local.workspace.oge=local.createOgeWorkspace(local.getSubjects());
  local.workspace.activeExam='oge';
  assert.throws(()=>local.addSubject(subjectInput('   МАТЕМАТИКА  огэ  ')),/уже есть/);
});

test('legacy hidden records with same name stay recoverable without merging different IDs', () => {
  const local=localStore();
  const active=local.getSubjects()[0];
  local.state.hiddenSubjects=[{...structuredClone(active),id:'old-duplicate',name:active.name.toUpperCase(),
    topics:[{id:'old-unique-topic',title:'Прежний план',module:'Модуль'}]}];
  assert.equal(local.restoreHiddenSubject('old-duplicate').topics[0].id,'old-unique-topic');
  assert.equal(local.getSubject(active.id),active);
  assert.notEqual(local.getSubject('old-duplicate'),active);
  assert.equal(local.restoreHiddenSubject('old-duplicate'),null);
});

test('clear visible mistakes preserves hidden subject and suspended mixed drafts', () => {
  const local=localStore();
  const [first,second]=local.getSubjects();
  local.hideSubject(first.id);
  const own=drill('hidden-drill',first.id,first.id);
  const mixed=drill('mixed-drill',second.id,first.id);
  const visible=drill('visible-drill',second.id,second.id);
  local.state.mistakes=[mistake('old',first.id),mistake('visible',second.id)];
  local.state.testDrafts=[own,mixed,visible];
  assert.deepEqual(local.getVisibleMistakes().map(m=>m.key),['visible']);
  local.clearMistakes(null,false,true);
  assert.deepEqual(local.state.mistakes.map(m=>m.key),['old']);
  assert.deepEqual(local.state.testDrafts,[own,mixed]);
  local.restoreHiddenSubject(first.id);
  assert.equal(local.getVisibleMistakes()[0].key,'old');
  assert.ok(draftTest(local,mixed));
  local.clearMistakes(null);
  assert.deepEqual(local.state.mistakes,[]);
  assert.deepEqual(local.state.testDrafts,[]);
});

test('direct runner cannot start over a suspended mixed draft', t => {
  const previous = store.workspace;
  const priorDocument = globalThis.document;
  const local=localStore();
  const [first,second]=local.getSubjects();
  local.hideSubject(first.id);
  const mixed=drill('mixed',second.id,first.id);
  local.state.testDrafts=[mixed];
  store.workspace=local.workspace;
  globalThis.document={getElementById:()=>null};
  t.after(() => {
    store.workspace=previous;
    if(priorDocument===undefined) delete globalThis.document;
    else globalThis.document=priorDocument;
  });
  const mount=new Proxy({}, {get(){throw Error('Runner started despite hidden-origin draft');}});
  assert.equal(draftHasHiddenSubject(store,mixed),true);
  assert.equal(renderActiveTestRunner(mount,second,null,{id:'mixed',questions:[]}),false);
  assert.deepEqual(store.state.testDrafts,[mixed]);
});
