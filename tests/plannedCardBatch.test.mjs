import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';
import { gradeCard, plannedCardBatch, plannedCardMinutes, planMinutes, resolvePlannedCardBatch,
  reviewCards, reviewMinutes } from '../src/utils/practice.js';

const now=Date.parse('2026-12-21T09:00:00.000Z');
function fixture(count=83) {
  const local=new store.constructor(), writes=[];
  local.workspace=structuredClone(PERSONAL_EMPTY_DATA);
  local.mode='personal';
  local.save=(...args)=>writes.push(args);
  const subject=local.getSubject('russian');
  const second={...subject,id:'qa-visible',name:'Второй видимый предмет',topics:[]};
  const hidden={...subject,id:'qa-hidden',name:'Скрытый предмет',topics:[]};
  const makeTopic=(id,title)=>({id,title,module:'Повторение',completed:false});
  const first=makeTopic('qa-first','Первая тема'), other=makeTopic('qa-other','Другая тема');
  const cross=makeTopic('qa-cross','Другой предмет'), notVisible=makeTopic('qa-invisible','Скрытая тема');
  subject.topics=[first,other]; second.topics=[cross]; hidden.topics=[notVisible];
  local.state.subjects=[subject,second];
  local.state.hiddenSubjects=[hidden];
  const cards=(topic,items)=>local.workspace.flashcardsByTopic[topic.id]=items;
  const deck=Array.from({length:count},(_,i)=>({
    id:'shared-'+Math.floor(i/3),front:'Вопрос '+i,back:'Ответ '+i,
    // Cards from distinct topics legitimately use matching IDs; their due
    // dates intentionally interleave across subjects/topics.
    nextReviewAt:new Date(Date.UTC(2001,0,i+1)).toISOString(),reviews:1
  }));
  cards(first,deck.filter((_,i)=>i%3===0));
  cards(other,deck.filter((_,i)=>i%3===1));
  cards(cross,deck.filter((_,i)=>i%3===2));
  cards(notVisible,[{id:'hidden-decoy',front:'Скрытая',back:'Не показывать',nextReviewAt:'2000-01-01T00:00:00.000Z'}]);
  cards(first,[...local.getFlashcards(first.id),{id:'future',front:'Будущая',back:'Не сегодня',
    nextReviewAt:'2099-01-01T00:00:00.000Z'}]);
  const oge=local.createOgeWorkspace([subject]);
  oge.subjects[0].topics=[first];
  oge.flashcardsByTopic[first.id]=[{id:'shared-0',front:'Другая подготовка',back:'Только ОГЭ',
    nextReviewAt:'1999-01-01T00:00:00.000Z'}];
  local.workspace.oge=oge;
  const due=()=>reviewCards(local,null,now).filter(row=>row.due);
  return {local,subject,second,hidden,first,other,cross,deck,due,writes};
}

test('83 visible due cards form exactly 30 in 15 minutes or 40 in 20, with stable oldest-due ordering',()=>{
  const {local,due,deck,writes}=fixture();
  const before=structuredClone(local.workspace);
  const entries=due();
  assert.equal(entries.length,83);
  assert.equal(reviewMinutes(entries.length,0,0),42);
  assert.equal(plannedCardMinutes(entries.length),20);
  for (const [minutes,size] of [[15,30],[20,40],[30,40],[90,40]]) {
    const offer=plannedCardBatch(entries,minutes);
    const queue=resolvePlannedCardBatch(entries,offer);
    assert.equal(queue.length,size);
    assert.deepEqual(queue.map(row=>row.card),deck.slice(0,size));
  }
  assert.deepEqual(local.workspace,before);
  assert.deepEqual(writes,[]);
});

test('today allocates only remaining minutes behind earlier tasks; odd and empty decks stay honest',()=>{
  const {due}=fixture(7);
  const entries=due();
  assert.equal(plannedCardMinutes(7),4);
  const agenda=planMinutes([{title:'Незавершённый тест',minutes:13},
    {title:'Карточки',minutes:plannedCardMinutes(entries.length)},{title:'Занятие',minutes:10}],15);
  assert.deepEqual(agenda.map(t=>t.minutes),[13,2]);
  assert.equal(plannedCardBatch(entries,agenda[1].minutes).length,4);
  assert.equal(plannedCardBatch(entries,4).length,7);
  assert.equal(plannedCardBatch(entries,1).length,2);
  assert.equal(plannedCardBatch(entries.slice(0,1),1).length,1);
  assert.equal(plannedCardMinutes(0),0);
  assert.deepEqual(plannedCardBatch(entries,0),[]);
  assert.deepEqual(plannedCardBatch(entries,Number.NaN),[]);
  assert.equal(resolvePlannedCardBatch([],plannedCardBatch(entries,4)),null);
});

test('equal raw IDs in different topics/subjects are kept apart and only current exam entries can resolve',()=>{
  const {local,due}=fixture();
  const ege=due(), offer=plannedCardBatch(ege,2);
  assert.equal(ege[0].card.id,ege[1].card.id);
  assert.equal(ege[0].card.id,ege[2].card.id);
  assert.equal(new Set(offer.map(row=>row.key)).size,4);
  assert.deepEqual(resolvePlannedCardBatch(ege,offer),ege.slice(0,4));
  local.setExam(true);
  const oge=due();
  assert.equal(oge.length,1);
  assert.equal(oge[0].card.id,ege[0].card.id);
  assert.equal(resolvePlannedCardBatch(oge,offer),null);
  const ogeOffer=plannedCardBatch(oge,1);
  assert.equal(resolvePlannedCardBatch(oge,ogeOffer)[0].card.front,'Другая подготовка');
});

test('reviewing, rescheduling, replacing or changing selected identity rejects the whole batch',()=>{
  for (const action of [
    ({entries})=>gradeCard(entries[0].card,3,new Date(now)),
    ({entries})=>{entries[0].card.reviews++;},
    ({entries})=>{entries[0].card.lastReviewedAt='2000-01-01T10:00:00.000Z';},
    ({entries})=>{entries[0].card.nextReviewAt='2000-01-01T00:00:00.000Z';},
    ({entries,local,first})=>{local.state.flashcardsByTopic[first.id][0]={...entries[0].card};},
    ({entries})=>{entries[0].card.id='renamed-card';},
    ({local,second})=>{local.state.subjects=local.state.subjects.filter(s=>s!==second);},
    ({first})=>{first.id='renamed-topic';}
  ]) {
    const f=fixture(), entries=f.due();
    const offer=plannedCardBatch(entries,15);
    action({...f,entries});
    assert.equal(resolvePlannedCardBatch(f.due(),offer),null);
    assert.deepEqual(f.writes,[]);
  }
});

test('same-day legacy due cards and immutable row redraws match without touching grade or favorite',()=>{
  const {local,due,first,writes}=fixture(1);
  const card=local.getFlashcards(first.id)[0];
  delete card.nextReviewAt;
  delete card.reviews;
  const offer=plannedCardBatch(due(),1);
  card.favorite=true;
  const refreshed=due();
  assert.equal(resolvePlannedCardBatch(refreshed,offer)[0].card,card);
  assert.equal(card.favorite,true);
  assert.equal(Object.hasOwn(card,'reviews'),false);
  assert.deepEqual(writes,[]);
});

test('new oldest due card invalidates an already offered prefix, unseen later card never changes it',()=>{
  const {local,due,first,writes}=fixture();
  const sample=due(), offer=plannedCardBatch(sample,15);
  const cards=local.getFlashcards(first.id);
  cards.push({id:'later',front:'Позже',back:'Ответ',nextReviewAt:'2010-01-01T00:00:00.000Z'});
  assert.deepEqual(resolvePlannedCardBatch(due(),offer).map(row=>row.card),sample.slice(0,30).map(row=>row.card));
  cards.push({id:'earlier',front:'Раньше',back:'Ответ',nextReviewAt:'2000-01-01T00:00:00.000Z'});
  assert.equal(resolvePlannedCardBatch(due(),offer),null);
  assert.deepEqual(writes,[]);
});
