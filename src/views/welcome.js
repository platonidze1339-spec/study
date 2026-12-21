import { store } from '../store/db.js';
import { PERSONAL_EMPTY_DATA } from '../store/seed.js';
import { workspaceKey } from '../store/merge.js';
import { signInStudy, signOutStudy, clearStudyDevice, mountSupabase } from '../store/supabase.js';
import { escapeHtml } from '../utils/helpers.js';
import { FIPI_SUBJECT_CATALOG } from '../utils/fipiBlueprint.js';
import { trainerSubject } from '../utils/trainerCatalog.js';
import { ogeSubject } from '../utils/oge.js';

function welcomeSubjects(oge) {
  const subjects = structuredClone(PERSONAL_EMPTY_DATA.subjects);
  for (const [id,name,color] of [
    ['informatics','Информатика','#147AB2'], ['physics','Физика','#775ACF'],
    ['chemistry','Химия','#168678'], ['biology','Биология','#358354'],
    ['literature','Литература','#B04C72'], ['geography','География','#A56622'],
    ['english','Английский язык','#5266BC']
  ]) {
    subjects.push({id,name,shortName:name,color,softBg:color+'1C',icon:'book',targetScore:90,
      maxPrimary:FIPI_SUBJECT_CATALOG[id]?.maxPrimary || 50,activeTopicId:null,topics:[]});
  }
  return oge ? subjects.map(ogeSubject) : subjects;
}

export function renderWelcome(root, stage) {
  window.scrollTo(0,0);
  root.innerHTML = `<main class="card welcome">
    <div class="welcome-brand"><img src="./assets/icons/icon.svg" width="36" height="36" alt="">Фокус</div>
    <div class="welcome-body"></div>
  </main>`;
  const body = root.querySelector('.welcome-body');
  if (stage === 'loading') {
    body.innerHTML = '<h1>Загрузка профиля</h1><section></section>';
    mountSupabase(body.querySelector('section'), store);
    return;
  }
  if (stage === 'login') {
    body.innerHTML = `<h1>Вход в аккаунт</h1>
      <p class="study-muted" id="login-help">Здесь можно составить план подготовки к ЕГЭ или ОГЭ и повторять темы. Для входа нужен существующий аккаунт. Регистрации в приложении нет.</p>
      <form id="study-login" aria-describedby="login-help">
        <label>Электронная почта<input class="ege-input" name="email" type="email" autocomplete="username" placeholder="name@example.com" required></label>
        <label>Пароль<input class="ege-input" name="password" type="password" autocomplete="current-password" placeholder="Введите пароль" required></label>
        <p role="alert"></p>
        <button class="btn btn-primary">Войти</button>
      </form>
      <details>
        <summary class="section-link">Очистка данных на этом устройстве</summary>
        <p class="study-muted">При очистке несинхронизированные изменения будут потеряны. Аккаунт и данные в облаке сохранятся.</p>
        <button type="button" class="section-link" data-clear-device>Очистить данные на устройстве</button>
      </details>
      <button class="section-link" data-install-focus>Установить «Фокус»</button>`;
    const form = body.querySelector('form');
    const clear = body.querySelector('[data-clear-device]');
    clear.onclick = clearStudyDevice;
    const button = form.querySelector('button');
    form.onsubmit = async event => {
      event.preventDefault();
      if (button.disabled) return;
      clear.disabled = button.disabled = true;
      button.textContent = 'Входим…';
      const error = form.querySelector('[role=alert]');
      error.textContent = '';
      try {
        await signInStudy(form.elements.email.value.trim(), form.elements.password.value);
      } catch (e) {
        error.textContent = e.status === 429 ? 'Слишком много попыток. Попробуйте позже.' :
          e.status === 400 || e.status === 401 ? 'Проверьте почту и пароль.' :
          e.status || e.name === 'TimeoutError' || e instanceof TypeError ?
            'Не удалось подключиться. Проверьте интернет и повторите вход.' : e.message;
        clear.disabled = button.disabled = false;
        button.textContent = 'Войти';
      }
    };
    return;
  }

  const workspace = store.workspace;
  const {oge,activeExam,...ege} = workspace;
  const existing = {
    ege: workspaceKey(ege) === workspaceKey(PERSONAL_EMPTY_DATA) ? [] : ege.subjects,
    oge: oge?.subjects || []
  };
  body.innerHTML = `<form id="study-profile">
    <div data-course>
      <p class="study-muted">Шаг 1 из 2 · Учебный план</p><h1 tabindex="-1">К чему готовишься?</h1>
      <div class="welcome-grid">${['ege','oge'].map(id=>`<label><input type="radio" name="exam" value="${id}" ${(activeExam || 'ege')===id?'checked':''}>${id==='ege'?'ЕГЭ':'ОГЭ'}</label>`).join('')}</div>
      <h2 class="section-title">Предметы</h2>
      <p class="study-muted" data-hint></p>
      <div class="welcome-grid" data-subjects></div>
    </div>
    <div data-details hidden>
      <p class="study-muted">Шаг 2 из 2 · Профиль</p><h1 tabindex="-1" aria-describedby="welcome-course-summary">Как тебя представить?</h1>
      <p class="study-muted" id="welcome-course-summary" data-course-summary></p>
      <p class="study-muted">Имя, школа и класс сохраняются в профиле и синхронизируются между устройствами.</p>
      <label>Имя<input class="ege-input" name="studentName" autocomplete="given-name" maxlength="60" placeholder="Как тебя зовут?" required disabled></label>
      <label>Школа<input class="ege-input" name="school" maxlength="120" placeholder="Например, школа № 15" required disabled></label>
      <label>Класс<input class="ege-input" name="grade" maxlength="12" placeholder="Например, 9Б" required disabled></label>
    </div>
    <p role="alert"></p>
    <button class="btn btn-primary" type="button" data-next>Далее: профиль</button>
    <button class="btn btn-primary" hidden>Начать подготовку</button>
    <button class="section-link" type="button" data-back>Выйти</button>
  </form>`;
  const form = body.querySelector('form');
  const course = form.querySelector('[data-course]');
  const details = form.querySelector('[data-details]');
  const next = form.querySelector('[data-next]');
  const back = form.querySelector('[data-back]');
  const finish = form.querySelector('.btn[hidden]');
  const error = form.querySelector('[role=alert]');
  const selected = {ege:new Map(), oge:new Map()};
  let choices;
  function showSubjects() {
    const exam = form.elements.exam.value;
    const kept = existing[exam];
    choices = kept.concat(welcomeSubjects(exam==='oge').filter(s =>
      !kept.some(old => old.id === s.id || trainerSubject(old) === s.id)));
    form.querySelector('[data-hint]').textContent = kept.length ?
      'Сними галочки с ненужных предметов. Их можно вернуть в настройках вместе с материалами.' : 'Для начала достаточно одного предмета. Остальные можно добавить позже.';
    form.querySelector('[data-subjects]').innerHTML = choices.map((s,i)=>
      `<label><input type="checkbox" value="${i}" ${(selected[exam].get(s.id) ?? (i<kept.length))?'checked':''}>${escapeHtml(s.name)}</label>`).join('');
    error.textContent = '';
  }
  showSubjects();
  course.onchange = e => {
    if (e.target.name === 'exam') return showSubjects();
    const id = choices[e.target.value].id;
    selected[form.elements.exam.value].set(id, e.target.checked);
    error.textContent = '';
  };
  const picked = () => Array.from(course.querySelectorAll('input[type=checkbox]:checked'), el=>choices[el.value]);
  const profileFields = ['studentName','school','grade'].map(name => form.elements[name]);
  function step(second) {
    if (second) {
      const examLabel = form.elements.exam.value === 'oge' ? 'ОГЭ' : 'ЕГЭ';
      form.querySelector('[data-course-summary]').textContent = `${examLabel} · Выбрано предметов: ${picked().length}`;
    }
    course.hidden = next.hidden = second;
    details.hidden = finish.hidden = !second;
    for (const field of profileFields) field.disabled = !second;
    back.textContent = second ? 'Назад к предметам' : 'Выйти';
    error.textContent = '';
    window.scrollTo(0,0);
    (second ? details : course).querySelector('h1').focus({preventScroll:true});
  }
  next.onclick = () => {
    if (!picked().length) error.textContent = 'Выбери хотя бы один предмет.';
    else step(true);
  };
  back.onclick = () => details.hidden ? signOutStudy() : step(false);
  form.onsubmit = async event => {
    event.preventDefault();
    if (details.hidden || finish.disabled || store.busy || store.workspace !== workspace) return;
    const {studentName,school,grade,exam} = form.elements;
    const student = {name:studentName.value.trim(),school:school.value.trim(),grade:grade.value.trim()};
    const missing = profileFields.find(field => !field.value.trim());
    if (missing) {
      error.textContent = 'Заполни имя, школу и класс.';
      missing.focus();
      return;
    }
    const subjects = picked();
    finish.disabled = back.disabled = true;
    if (exam.value === 'oge' && !workspace.oge) workspace.oge = store.createOgeWorkspace(subjects);
    workspace.activeExam = exam.value;
    const hidden = existing[exam.value].filter(s => !subjects.includes(s));
    if (hidden.length) store.state.hiddenSubjects = hidden;
    store.state.subjects = subjects;
    if (!store.getSubject(store.state.profile.studySubjectId)) store.state.profile.studySubjectId = null;
    if (!store.getSubject(store.state.profile.lastSubjectId)) store.state.profile.lastSubjectId = subjects[0].id;
    workspace.student = student;
    store.save(true);
    if (await store.commitToIndexedDb()) store.notify();
    else {
      error.textContent = 'Не удалось сохранить профиль. Повтори попытку.';
      finish.disabled = back.disabled = false;
    }
  };
}
