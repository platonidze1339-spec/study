import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { buildPlanPrompt, parseStudyPlan } from '../src/utils/studyPlan.js';
import { promptWithWishes } from '../src/utils/generate.js';

const subject = store.getSubject('math');
for (const id of ['history', 'math', 'russian', 'social', 'custom']) {
  const item = store.getSubject(id) ?? { id, name: 'Физика' };
  const prompt = buildPlanPrompt(item);
  assert.equal(prompt, buildPlanPrompt(item, false));
  assert.doesNotMatch(prompt, /subtopics/);
  assert.equal(prompt.includes('от Рюрика до Святослава'), id === 'history');
  for (const enabled of [false, true]) {
    const text = buildPlanPrompt(item, enabled);
    assert.match(text, /3–5 крупных тем/);
    const [module] = parseStudyPlan(text.split('\n').at(-1), id, enabled);
    assert.equal(module.topics[0].subtopics.length, enabled ? 2 : 0);
  }
}
const example = enabled => buildPlanPrompt(subject, enabled).split('\n').at(-1);
assert.match(buildPlanPrompt(subject, true), new RegExp(subject.name.replace(/[()]/g, '.')));
assert.doesNotMatch(example(false), /subtopics/);
assert.equal(parseStudyPlan(example(false), subject.id, false)[0].topics[0].subtopics.length, 0);
assert.throws(() => parseStudyPlan(example(false), subject.id, true), /subtopics/);
assert.throws(() => parseStudyPlan(example(true), 'history', true), /другого предмета/);
assert.throws(() => parseStudyPlan('{"modules":[]}', subject.id, false), /modules/);

let saves = 0;
store.save = () => saves++;
subject.topics = [];
subject.activeTopicId = null;
const raw = '```json\n' + example(true) + '\n```';
const flat = parseStudyPlan(raw, subject.id, false);
assert.equal(store.importStudyPlan(subject.id, flat), 1);
const first = subject.topics[0];
first.completed = true;
assert.equal(subject.activeTopicId, first.id);

const plan = parseStudyPlan(raw, subject.id, true);
plan[0].title = plan[0].title.toUpperCase();
plan.push({ title: 'Второй модуль', topics: [{ title: first.title, subtopics: [] }] });
assert.equal(store.importStudyPlan(subject.id, plan), 3);
assert.equal(store.importStudyPlan(subject.id, plan), 0);
assert.equal(saves, 2);
assert.equal(subject.topics[0].completed, true);
assert.equal(subject.activeTopicId, first.id);
assert.deepEqual(subject.topics.map(t => t.parentId), [undefined, first.id, first.id, undefined]);
assert.equal(subject.topics[1].module, first.module);

const prompt = buildPlanPrompt(subject, true);
assert.equal(promptWithWishes(prompt, '   '), prompt);
assert.ok(promptWithWishes(prompt, '  Без примеров  ').endsWith('Без примеров\n\n' + prompt));

const [,child,otherChild,otherModule] = subject.topics;
const ids = [first.id,child.id,otherChild.id];
const future = new Date(Date.now()+86400000).toISOString();
first.nextReviewAt = future;
first.reviewStage = 1;
assert.equal(store.setReviewRequested(subject.id, ids, true), 3);
assert.equal(saves, 3);
assert.equal(store.setReviewRequested(subject.id, ids, true), 0);
const due = () => store.getDueReviewTopics(subject.id);
assert.deepEqual(due().map(row=>row.topic.id), ids);
assert.ok(due().every(row=>row.overdueDays===0 && row.nextIntervalDays===null));
assert.equal(store.markTopicReviewed(subject.id,child.id),null);
assert.equal(child.completed,false);
assert.equal(child.nextReviewAt,undefined);
assert.equal(store.markTopicReviewed(subject.id,first.id),null);
assert.equal(first.nextReviewAt,future);
assert.equal(first.reviewStage,1);
store.setReviewRequested(subject.id,ids,false);
assert.equal(due().length,0);

first.nextReviewAt = new Date(0).toISOString();
store.setReviewRequested(subject.id,[first.id],true);
assert.equal(due().length,1);
assert.equal(due()[0].nextIntervalDays,21);
store.setReviewRequested(subject.id,[first.id],false);
assert.equal(due().length,1); // Scheduled reviews survive removal of manual marks.
store.setReviewRequested(subject.id,[first.id],true);
assert.equal(store.markTopicReviewed(subject.id,first.id),21);
assert.equal(due().length,0);

store.state.testDrafts = [{topicId:first.id},{session:{questions:[{_originTopicId:child.id}]}},{topicId:otherModule.id}];
store.setReviewRequested(subject.id,ids,true);
const beforeDelete = saves;
store.deleteModule(subject.id,first.module);
assert.equal(saves,beforeDelete+1);
assert.deepEqual(subject.topics,[otherModule]);
assert.deepEqual(store.state.testDrafts,[{topicId:otherModule.id}]);
assert.equal(subject.activeTopicId,otherModule.id);
assert.equal(due().length,0);
store.deleteModule(subject.id,otherModule.module);
assert.equal(subject.activeTopicId,null);
assert.equal(subject.topics.length,0);
