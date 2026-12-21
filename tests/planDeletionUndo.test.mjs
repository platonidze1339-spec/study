import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { idb } from '../src/store/idb.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

function setup() {
  const local=new store.constructor(), writes=[];
  local.mode='personal';
  local.workspace=structuredClone(PERSONAL_EMPTY_DATA);
  local.idbFallbackActive=true;
  local.save=(...args)=>writes.push(args);
  const subject=local.getSubject('russian');
  const top=(id,title,extra)=>({id,title,module:'Синтаксис',completed:false,...extra});
  const first=top('first','Сложное предложение',{completed:true,starred:true,reviewRequested:true,
    reviewStage:2,nextReviewAt:'2000-01-03T10:00:00.000Z'});
  const child=top('child','Придаточное',{parentId:first.id});
  const other=top('later','Метафора',{module:'Тропы'});
  subject.topics=[first,child,other];
  subject.activeTopicId=first.id;
  const note={updatedAt:'2026-10-10',blocks:[{id:'p01',type:'p',html:'<strong>Запятая</strong>…'}]};
  const card={id:'fc-01',front:'Когда?',back:'В стыке союзов.',favorite:true,reviews:4};
  const source={id:'s-test',subjectId:subject.id,topicId:first.id,title:'Тест по запятым',
    questions:[{type:'text',prompt:'Тест',answer:'да'}]};
  const mistake={key:'mistake-01',subjectId:subject.id,topicId:first.id,streak:1};
  local.state.notesByTopic[first.id]=note;
  local.state.flashcardsByTopic[first.id]=[card];
  local.state.customTests=[source];
  local.state.mistakes=[mistake];
  const direct={id:'direct',subjectId:subject.id,topicId:first.id,answered:2,total:5,answers:['сохранён']};
  const mixed={id:'mixed',subjectId:subject.id,topicId:other.id,answered:1,total:2,
    session:{questions:[{_originTopicId:first.id,_originSubjectId:subject.id}]}};
  const unrelated={id:'unrelated',subjectId:subject.id,topicId:other.id,answered:1,total:2,answers:['другой']};
  local.state.testDrafts=[direct,unrelated,mixed];
  return {local,subject,first,child,other,note,card,source,mistake,direct,mixed,unrelated,writes,scope:{}};
}

test('deletion removes plan routes just once; undo restores exact topic hierarchy and both forms of drafts', async()=>{
  const {local,subject,first,child,other,note,card,source,mistake,direct,mixed,unrelated,writes,scope}=setup();
  const before=structuredClone(subject);
  assert.equal(local.deleteTopic(subject.id,first.id,scope),true);
  assert.deepEqual(subject.topics,[child,other]);
  assert.equal(child.parentId,undefined);
  assert.equal(subject.activeTopicId,child.id);
  assert.deepEqual(local.state.testDrafts,[unrelated]);
  assert.deepEqual(local.getPlanDeletionUndo(subject.id,scope),{
    kind:'topic',targetId:first.id,count:1,label:first.title
  });
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'restored');
  assert.deepEqual(subject,before);
  assert.equal(subject.topics[0],first);
  assert.equal(subject.topics[1],child);
  assert.equal(local.getTopicNote(first.id),note);
  assert.equal(local.getFlashcards(first.id)[0],card);
  assert.equal(local.state.customTests[0],source);
  assert.equal(local.state.mistakes[0],mistake);
  assert.deepEqual(local.state.testDrafts,[direct,unrelated,mixed]);
  assert.equal(local.state.testDrafts[0],direct);
  assert.equal(local.state.testDrafts[2],mixed);
  assert.equal(local.getPlanDeletionUndo(subject.id,scope),null);
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'stale');
  assert.deepEqual(writes,[[false,true],[false,true]]);
});

test('one visible module including the final topic still offers undo and restores the original plan', async()=>{
  const {local,subject,first,child,scope,writes}=setup();
  subject.topics=[first,child];
  assert.equal(local.deleteModule(subject.id,first.module,scope),true);
  assert.equal(subject.topics.length,0);
  assert.equal(subject.activeTopicId,null);
  assert.deepEqual(local.getPlanDeletionUndo(subject.id,scope),{
    kind:'module',targetId:first.module,count:2,label:first.module
  });
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'restored');
  assert.deepEqual(subject.topics,[first,child]);
  assert.equal(child.parentId,first.id);
  assert.equal(subject.activeTopicId,first.id);
  assert.equal(writes.length,2);
});

test('new unrelated study/review data and explicit selection remain newer during undo', async()=>{
  const {local,subject,first,child,other,scope,unrelated,direct,mixed,card}=setup();
  local.deleteTopic(subject.id,first.id,scope);
  const newerChild={...child,reviewStage:4,reviewRequested:true,completed:true};
  const newerUnrelated={...unrelated,answered:2,answers:['новее','сохранено']};
  const newDraft={...unrelated,id:'another',answered:0,answers:[]};
  const newNote={updatedAt:'2026-10-11',blocks:[{id:'z',type:'p',html:'новый'}]};
  subject.topics=[newerChild,other];
  subject.activeTopicId=other.id;
  card.reviews++;
  local.state.notesByTopic[other.id]=newNote;
  local.state.testDrafts=[newDraft,newerUnrelated];
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'restored');
  assert.deepEqual(local.state.testDrafts,[newDraft,direct,newerUnrelated,mixed]);
  assert.equal(subject.topics[1],newerChild);
  assert.equal(newerChild.parentId,first.id);
  assert.equal(newerChild.reviewStage,4);
  assert.equal(subject.activeTopicId,other.id);
  assert.equal(local.getTopicNote(other.id),newNote);
  assert.equal(local.getFlashcards(first.id)[0].reviews,5);
});

test('unknown deletion leaves the old offer, while a second successful deletion invalidates only previous Undo', async()=>{
  const {local,subject,first,child,other,scope,writes}=setup();
  local.deleteTopic(subject.id,first.id,scope);
  assert.equal(local.deleteTopic(subject.id,'unknown',scope),false);
  assert.equal(local.getPlanDeletionUndo(subject.id,scope).targetId,first.id);
  const nextScope={};
  assert.equal(local.deleteTopic(subject.id,other.id,nextScope),true);
  assert.equal(local.getPlanDeletionUndo(subject.id,scope),null);
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'stale');
  assert.equal(await local.undoPlanDeletion(subject.id,nextScope),'restored');
  assert.deepEqual(subject.topics,[child,other]);
  assert.equal(child.parentId,undefined);
  assert.equal(writes.length,3);
  assert.equal(local.deleteTopic(subject.id,other.id),undefined,'existing unscoped caller contract');
});


test('a detached action for an older generation cannot restore a newer deletion on the same route',async()=>{
  const {local,subject,first,child,other,scope,writes}=setup();
  local.deleteTopic(subject.id,first.id,scope);
  const old=local.getPlanDeletionUndo(subject.id,scope);
  local.deleteTopic(subject.id,other.id,scope);
  const current=local.getPlanDeletionUndo(subject.id,scope);
  assert.equal(await local.undoPlanDeletion(subject.id,scope,()=>true,old),'stale');
  assert.equal(local.getPlanDeletionUndo(subject.id,scope),current);
  assert.deepEqual(subject.topics,[child]);
  assert.equal(await local.undoPlanDeletion(subject.id,scope,()=>true,current),'restored');
  assert.deepEqual(subject.topics,[child,other]);
  assert.equal(writes.length,3);
});

test('stale structural edits, recreated draft IDs and new related sessions reject instead of replacing', async()=>{
  for(const modify of [
    ({subject})=>{subject.topics.reverse();},
    ({child})=>{child.title='Новое название';},
    ({child,other})=>{child.parentId=other.id;},
    ({local,direct,other})=>{local.state.testDrafts.unshift({...direct,topicId:other.id,answered:4});},
    ({local,mixed})=>{local.state.testDrafts.unshift({...mixed,id:'new-related'});}
  ]) {
    const f=setup(), {local,subject,first,scope,writes}=f;
    local.deleteTopic(subject.id,first.id,scope);
    modify(f);
    const snapshot=structuredClone(local.state);
    assert.equal(await local.undoPlanDeletion(subject.id,scope),'stale');
    assert.deepEqual(local.state,snapshot);
    assert.equal(writes.length,1);
  }
});

test('navigation, switching exams away and back, exact workspace replacements and subject changes never restore',async()=>{
  for(const leave of [
    ({local,subject})=>{assert.equal(local.getPlanDeletionUndo(subject.id,{}),null);},
    ({local,subject})=>{
      local.setExam(true);
      assert.equal(local.getPlanDeletionUndo(subject.id,{}),null);
      local.setExam(false);
    },
    ({local})=>{local.workspace=structuredClone(local.workspace);},
    ({local})=>{local.mode='demo';},
    ({local,subject})=>{local.state.subjects=local.getSubjects().filter(s=>s!==subject);}
  ]) {
    const f=setup(), {local,subject,first,scope,writes}=f;
    local.deleteTopic(subject.id,first.id,scope);
    leave(f);
    const snapshot=structuredClone(local.state);
    const count=writes.length;
    assert.equal(await local.undoPlanDeletion(subject.id,scope,()=>false),'stale');
    assert.deepEqual(local.state,snapshot);
    assert.equal(writes.length,count);
  }
  const {local,subject,first,scope}=setup();
  local.deleteTopic(subject.id,first.id,scope);
  local.setExam(true);
  assert.equal(await local.undoPlanDeletion(subject.id,{}),'stale');
  local.setExam(false);
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'stale','return to the same EGE object cannot resurrect Undo');
});

test('real store guard awaits pending saves, checks IDB revision and does not change stale disk state',async t=>{
  const {local,subject,first,scope,writes}=setup();
  local.idbFallbackActive=false;
  const storage=t.mock.method(idb,'current',async()=>false);
  local.deleteTopic(subject.id,first.id,scope);
  let resolve;
  const promise=new Promise(ok=>{resolve=ok;});
  local.pendingWorkspaceWrite={mode:'personal',promise};
  const undo=local.undoPlanDeletion(subject.id,scope);
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'busy');
  assert.equal(storage.mock.callCount(),0);
  assert.equal(writes.length,1);
  resolve(true);
  assert.equal(await undo,'storage');
  assert.equal(storage.mock.callCount(),1);
  assert.equal(writes.length,1);
  assert.equal(subject.topics.some(t=>t.id===first.id),false);
  assert.ok(local.getPlanDeletionUndo(subject.id,scope),'unsafe check can be retried if the scope remains valid');
  storage.mock.mockImplementation(async()=>true);
  local.pendingWorkspaceWrite=null;
  assert.equal(await local.undoPlanDeletion(subject.id,scope),'restored');
  assert.equal(writes.length,2);
});

test('route departure or a conflicting change while validating IDB stops undo after the await',async t=>{
  for(const reason of ['navigation','structure','draft']) {
    const {local,subject,first,child,scope,writes,mixed}=setup();
    local.idbFallbackActive=false;
    let resolve,connected=true;
    const current=t.mock.method(idb,'current',()=>new Promise(ok=>{resolve=ok;}));
    local.deleteTopic(subject.id,first.id,scope);
    const undo=local.undoPlanDeletion(subject.id,scope,()=>connected);
    if(reason==='navigation') connected=false;
    if(reason==='structure') child.module='Иной модуль';
    if(reason==='draft') local.state.testDrafts.unshift({...mixed,id:'newer'});
    resolve(true);
    assert.equal(await undo,'stale');
    assert.equal(writes.length,1);
    current.mock.restore();
  }
});
