import assert from 'node:assert/strict';
import { store } from '../src/store/db.js';

const subject = store.getSubject('history');
const [first, second, third, outside] = subject.topics;
const child = { id: 'child', parentId: second.id, module: second.module, title: 'Подтема' };
subject.topics.push(child);
const test = { id: 'added', subjectId: subject.id, topicId: child.id, questions: [{ id: 'q1' }] };
const drill = { ...test, id: 'drill', fipiKind: 'number_drill' };
const other = { ...test, id: 'other', subjectId: 'math' };
const variant = { ...test, id: 'variant', fipiKind: 'full_mock' };
store.state.customTests = [test, drill, other, variant, { ...test, id: 'out', topicId: outside.id }];
const expected = new Set([first.id, second.id, child.id]);
for (const topic of [first, second, third, child]) {
  const tests = store.getTestsForModule(subject.id, topic.id);
  assert.equal(tests.length, 3);
  assert.deepEqual(new Set(tests.map(t => t.topicId)), expected);
  if (topic !== third) assert.equal(tests[0].topicId, topic.id);
}
assert.deepEqual(store.getTestsForModule(subject.id, 'missing'), []);
assert.deepEqual(store.getTestsForModule(subject.id, outside.id).map(t => t.id), ['out']);
assert.deepEqual(store.getTestsForTopic(subject.id, third.id), []);
subject.topics.forEach(t => { t.completed = t === child; });
const blitz = store.buildClosedTopicsBlitzTest(subject.id);
assert.deepEqual(blitz.questions.map(q => q._originTestId), [test.id]);

const saves = [];
store.save = (...args) => saves.push(args);
store.state.mistakes = [{ subjectId: subject.id, key: 'a' }, { subjectId: other.subjectId, key: 'b' }];
const attempts = structuredClone(store.state.testAttempts);
store.clearMistakes(subject.id);
assert.deepEqual(store.state.mistakes, [{ subjectId: other.subjectId, key: 'b' }]);
assert.equal(store.state.customTests.length, 5);
store.clearMistakes(null, true);
assert.deepEqual(store.state.mistakes, []);
store.clearNumberDrills(subject.id, new Set([drill.id, test.id, variant.id]));
assert.deepEqual(store.state.customTests.map(t => t.id), ['added', 'other', 'variant', 'out']);
assert.deepEqual(store.state.testAttempts, attempts);
assert.deepEqual(saves, [[false, true], [true, true], [false, true]]);
