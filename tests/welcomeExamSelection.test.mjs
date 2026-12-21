import test from 'node:test';
import assert from 'node:assert/strict';
import { renderWelcome } from '../src/views/welcome.js';
import { store } from '../src/store/db.js';
import { PERSONAL_EMPTY_DATA } from '../src/store/seed.js';

// Exercise the real renderWelcome handlers with an isolated form/store fixture, no auth or cloud.
function setup(t, workspace) {
  t.mock.method(store, 'save', () => {});
  t.mock.method(store, 'commitToIndexedDb', async () => true);
  t.mock.method(store, 'notify', () => {});
  const priorWorkspace = store.workspace;
  const priorWindow = globalThis.window;
  store.workspace = workspace;
  globalThis.window = {scrollTo() {}};
  t.after(() => {
    store.workspace = priorWorkspace;
    if (priorWindow === undefined) delete globalThis.window;
    else globalThis.window = priorWindow;
  });

  const elements = {
    exam:{value: workspace.activeExam || 'ege'},
    studentName:{value:'Тест'}, school:{value:'Тестовая школа'}, grade:{value:'9Б'}
  };
  const stageHeading = { focus() {} };
  const queryStage = selector => {
    assert.equal(selector,'h1');
    return stageHeading;
  };
  const display = new Map([
    ['[data-details]', {hidden:true, querySelector:queryStage}], ['[data-next]', {hidden:false}], ['[data-back]', {}],
    ['.btn[hidden]', {hidden:true}], ['[role=alert]', {}], ['[data-hint]', {}], ['[data-course-summary]', {}], ['[data-subjects]', {}]
  ]);
  let boxes = [];
  Object.defineProperty(display.get('[data-subjects]'), 'innerHTML', {
    set(html) {
      boxes = [...html.matchAll(/<input type="checkbox" value="(\d+)" (checked)?>/g)]
        .map(([,value,checked]) => ({value,checked:Boolean(checked)}));
    }
  });
  const course = {
    hidden:false, querySelector:queryStage,
    querySelectorAll(selector) {
      assert.equal(selector,'input[type=checkbox]:checked');
      return boxes.filter(box=>box.checked);
    }
  };
  display.set('[data-course]',course);
  const form = {elements, querySelector(selector) {
    assert.ok(display.has(selector),selector);
    return display.get(selector);
  }};
  const body = {querySelector(selector) {assert.equal(selector,'form'); return form;}};
  const root = {querySelector(selector) {assert.equal(selector,'.welcome-body'); return body;}};
  renderWelcome(root,'profile');
  return {
    select(exam) { elements.exam.value=exam; course.onchange({target:{name:'exam'}}); },
    toggle(index) {
      const box = boxes[index];
      assert.ok(box);
      box.checked = !box.checked;
      course.onchange({target:box});
    },
    checked() {return course.querySelectorAll('input[type=checkbox]:checked').map(box=>Number(box.value));},
    next() {display.get('[data-next]').onclick();},
    back() {display.get('[data-back]').onclick();},
    details: display.get('[data-details]'),
    error: display.get('[role=alert]'),
    submit() {return form.onsubmit({preventDefault() {}});}
  };
}

test('fresh profile keeps start-from-empty defaults and picks subjects only for chosen exam', async t => {
  const workspace = structuredClone(PERSONAL_EMPTY_DATA);
  const sourceEge = structuredClone(workspace.subjects);
  const ui = setup(t,workspace);
  assert.deepEqual(ui.checked(),[]);
  ui.next();
  assert.match(ui.error.textContent,/хотя бы один предмет/);
  ui.toggle(0); // Russian for ЕГЭ.
  ui.select('oge');
  assert.deepEqual(ui.checked(),[], 'ЕГЭ checkbox must not affect ОГЭ defaults');
  ui.toggle(1); // Mathematics for ОГЭ.
  ui.select('ege');
  assert.deepEqual(ui.checked(),[0], 'ЕГЭ choice survives round trip');
  ui.select('oge');
  assert.deepEqual(ui.checked(),[1], 'ОГЭ choice survives round trip');
  ui.next();
  assert.equal(ui.details.hidden,false);
  ui.back();
  assert.equal(ui.details.hidden,true);
  assert.deepEqual(ui.checked(),[1]);
  ui.next();
  await ui.submit();
  assert.equal(workspace.activeExam,'oge');
  assert.deepEqual(workspace.oge.subjects.map(s=>s.id),['math']);
  assert.deepEqual(workspace.subjects,sourceEge, 'only chosen course subject list changes');
  assert.deepEqual(workspace.student,{name:'Тест',school:'Тестовая школа',grade:'9Б'});
});

test('a configured ЕГЭ subject stays eligible after unchecking the same ОГЭ subject', async t => {
  const workspace = structuredClone(PERSONAL_EMPTY_DATA);
  workspace.activeExam = 'oge';
  workspace.subjects[0].topics = [{id:'existing-topic',title:'Сохранённая тема'}];
  workspace.oge = store.createOgeWorkspace([workspace.subjects[0],workspace.subjects[1]]);
  const snapshotOge = structuredClone(workspace.oge);
  const egeIds = workspace.subjects.map(s=>s.id);
  const ui = setup(t,workspace);
  assert.deepEqual(ui.checked(),[0,1]);
  ui.toggle(0);
  ui.select('ege');
  assert.deepEqual(ui.checked(),[0,1,2,3], 'existing ЕГЭ choice still checked');
  ui.select('oge');
  assert.deepEqual(ui.checked(),[1], 'same-exam explicit uncheck is remembered');
  ui.select('ege');
  ui.next();
  await ui.submit();
  assert.equal(workspace.activeExam,'ege');
  assert.deepEqual(workspace.subjects.map(s=>s.id),egeIds);
  assert.equal(workspace.subjects[0].topics[0].id,'existing-topic');
  assert.deepEqual(workspace.oge,snapshotOge);
  assert.equal(workspace.hiddenSubjects,undefined);
});

test('an explicit uncheck is saved as hidden only in the exam ultimately selected', async t => {
  const workspace = structuredClone(PERSONAL_EMPTY_DATA);
  workspace.activeExam = 'ege';
  workspace.subjects[0].topics = [{id:'keep-material',title:'Тема для восстановления'}];
  workspace.oge = store.createOgeWorkspace([workspace.subjects[0],workspace.subjects[1]]);
  const snapshotOge = structuredClone(workspace.oge);
  const ui = setup(t,workspace);
  ui.toggle(0);
  ui.select('oge');
  assert.deepEqual(ui.checked(),[0,1]);
  ui.select('ege');
  assert.deepEqual(ui.checked(),[1,2,3]);
  ui.next();
  await ui.submit();
  assert.equal(workspace.activeExam,'ege');
  assert.deepEqual(workspace.subjects.map(s=>s.id),['math','history','social']);
  assert.deepEqual(workspace.hiddenSubjects.map(s=>s.id),['russian']);
  assert.equal(workspace.hiddenSubjects[0].topics[0].id,'keep-material');
  assert.deepEqual(workspace.oge,snapshotOge);
});
