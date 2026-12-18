import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';
import { buildPlanPrompt, parseStudyPlan } from '../src/utils/studyPlan.js';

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
