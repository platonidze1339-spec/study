import test from 'node:test';
import assert from 'node:assert/strict';
import { renderCardSession } from '../src/views/review.js';
import { store } from '../src/store/db.js';
import { DEMO_DATA } from '../src/store/seed.js';

function reviewFixture(t, size=2) {
  const priorWorkspace=store.workspace;
  const priorDocument=Object.getOwnPropertyDescriptor(globalThis,'document');
  t.after(()=>{
    store.workspace=priorWorkspace;
    if (priorDocument) Object.defineProperty(globalThis,'document',priorDocument);
    else delete globalThis.document;
  });
  store.workspace=structuredClone(DEMO_DATA);
  Object.defineProperty(globalThis,'document',{configurable:true,value:{getElementById:()=>null}});
  const save=t.mock.method(store,'save',()=>{});
  const subject=store.getSubject('russian');
  const topic=subject.topics.find(row=>row.id==='rus-roots');
  const cards=store.getFlashcards(topic.id);
  const list=cards.slice(0,size).map(card=>({subject,topic,card}));
  let markup='', buttons=[], exits=0;
  const mount={
    get innerHTML(){return markup;},
    set innerHTML(html){
      markup=html;
      buttons=[...html.matchAll(/<button\b([^>]*)>/g)].map(([,attrs])=>({
        attrs,dataset:{grade:attrs.match(/\bdata-grade="(\d+)"/)?.[1]},
        focus(){mount.focused=this;}
      }));
    },
    querySelector(selector){return this.querySelectorAll(selector)[0] || null;},
    querySelectorAll(selector){
      if (selector==='.favorite') return buttons.filter(b=>/\bfavorite\b/.test(b.attrs));
      const key=selector.slice(1,-1);
      const attribute=new RegExp('(?:^|\\s)'+key+'(?=\\s|=|$)');
      return buttons.filter(b=>attribute.test(b.attrs));
    },
    scrollIntoView(){}
  };
  const launch=()=>renderCardSession(mount,list,()=>exits++);
  const find=name=>mount.querySelector('['+name+']');
  const click=name=>find(name).onclick();
  const grade=index=>{click('data-flip');mount.querySelectorAll('[data-grade]')[index].onclick();};
  return {mount, cards, topic, save, launch, find, click, grade, exits:()=>exits};
}

test('undo restores the prior schedule and returns the previous flashcard with its answer visible',t=>{
  const {mount,cards,save,launch,find,click,grade}=reviewFixture(t);
  const card=cards[0];
  const before={
    intervalDays:7, grade:2, nextReviewAt:'2026-12-01T10:00:00.000Z',
    lastReviewedAt:'2026-11-24T10:00:00.000Z', reviews:3
  };
  Object.assign(card,before);
  launch();
  assert.equal(find('data-undo-grade'),null);
  assert.match(mount.innerHTML,/>1 \/ 2</);
  grade(0);
  assert.equal(card.reviews,4);
  assert.notEqual(card.nextReviewAt,before.nextReviewAt);
  assert.match(mount.innerHTML,/>2 \/ 2</);

  card.favorite=true;
  click('data-undo-grade');
  for (const [field,value] of Object.entries(before)) assert.equal(card[field],value);
  assert.equal(card.favorite,true);
  assert.equal(find('data-undo-grade'),null);
  assert.match(mount.innerHTML,/>1 \/ 2</);
  assert.match(mount.innerHTML,/<small>Ответ<\/small>/);
  assert.equal(mount.focused,find('data-flip'));

  mount.querySelectorAll('[data-grade]')[3].onclick();
  assert.equal(card.grade,3);
  assert.equal(card.reviews,4); // Undo and regrade counts as one review, not two.
  click('data-skip');
  assert.match(mount.innerHTML,/Оценено карточек · 1 из 2/);
  assert.equal(find('data-undo-grade'),null);
  assert.deepEqual(save.mock.calls.map(c=>c.arguments),[[true,true],[true,true],[true,true]]);
});

test('the completion view can undo the final grade of a new card, but leaving clears it',t=>{
  const {mount,cards,save,launch,find,click,grade,exits}=reviewFixture(t,1);
  const card=cards[0], before=structuredClone(card);
  launch();grade(2);
  assert.match(mount.innerHTML,/Оценено карточек · 1 из 1/);
  click('data-undo-grade');
  assert.deepEqual(card,before); // Absent schedule fields become absent again.
  assert.match(mount.innerHTML,/>1 \/ 1</);
  assert.match(mount.innerHTML,/<small>Ответ<\/small>/);
  mount.querySelectorAll('[data-grade]')[1].onclick();
  const detachedUndo=find('data-undo-grade').onclick;
  click('data-exit');
  assert.equal(exits(),1);
  detachedUndo();
  assert.equal(card.reviews,1);
  assert.equal(save.mock.calls.length,3);
  launch();
  assert.equal(find('data-undo-grade'),null);
});

test('undo does not alter a newer grade or a card object replaced by sync',t=>{
  const {mount,cards,topic,save,launch,find,click,grade}=reviewFixture(t,1);
  const card=cards[0];
  launch();grade(2);
  const newer='2027-01-03T13:00:00.000Z';
  card.nextReviewAt=newer;
  click('data-undo-grade');
  assert.equal(card.nextReviewAt,newer);
  assert.match(mount.innerHTML,/Оценено карточек · 1 из 1/);
  assert.equal(find('data-undo-grade'),null);
  assert.equal(save.mock.calls.length,1);

  launch();grade(3);
  const replacement={...card,nextReviewAt:newer};
  store.state.flashcardsByTopic[topic.id]=[replacement];
  click('data-undo-grade');
  assert.equal(store.getFlashcards(topic.id)[0],replacement);
  assert.equal(replacement.nextReviewAt,newer);
  assert.equal(find('data-undo-grade'),null);
  assert.equal(save.mock.calls.length,2);
});
