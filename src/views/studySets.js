import { store } from '../store/db.js';
import { escapeHtml, ICONS, openModal, showToast, uid } from '../utils/helpers.js';
import { blockText } from '../utils/noteBlocks.js';
import { openStudyGenerator } from '../utils/generate.js';

// Give each topic a share of the generator's 8,000-character material budget.
export function studySetNotes(topics) {
  const notes=topics.map(t=>{
    const text=store.getTopicNote(t.id)?.blocks.map(blockText).join('\n').trim();
    return text && t.title+'\n'+text;
  }).filter(Boolean);
  return notes.map(text=>text.slice(0,Math.floor(8000/notes.length)-2)).join('\n\n');
}

// A set has its own identity in the library. Results belong to the whole
// module or trainer so that previous attempts remain comparable.
export function openStudySet({subject,setId,label,description,scopes,configure,validate,run,existing}) {
  let scope=0;
  function menu() {
    // Trainers already show saved variants on their own page.
    const sets=scopes?[]:(store.state.customTests || []).filter(t=>t.subjectId===subject.id && t.studySetId===setId).reverse();
    openModal((sheet,close)=>{
      const get=selector=>sheet.querySelector(selector);
      sheet.innerHTML=`
        <div class="flow-row"><h3>${escapeHtml(label)}</h3>
          <button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
        <p class="study-muted">${escapeHtml(description)}</p>
        ${existing?.resume?'<button class="btn btn-primary" data-existing>Продолжить контрольную</button>':''}
        <div class="action-list">
          ${scopes?.length>1?`<label class="form-label">Материал для генерации
            <select class="ege-input" data-scope>${scopes.map((s,i)=>
              `<option value="${i}" ${i===scope?'selected':''}>${escapeHtml(s.label)}</option>`).join('')}</select>
          </label>`:''}
          <button data-source="ai">Встроенный ИИ</button>
          <button data-source="prompt">Промпт для ИИ</button>
          <button data-source="import">Импортировать ответ</button>
          ${existing && !existing.resume?`<button data-existing>Собрать из материалов модуля
            <small class="study-muted">Тесты, карточки и задания с самопроверкой</small></button>`:''}
        </div>
        ${sets.length?`<h4>Мои варианты</h4>${sets.map((set,i)=>`<div class="saved-study-set">
          <button data-run="${i}">${escapeHtml(set.title)}<small class="study-muted">Заданий · ${set.questions.length}
            · ${new Date(set.createdAt).toLocaleDateString('ru-RU')}</small></button>
          <button class="icon-btn" data-delete="${i}" aria-label="Удалить вариант «${escapeHtml(set.title)}»">${ICONS.trash}</button>
        </div>`).join('')}`:''}`;
      get('[data-cancel]').onclick=close;
      if(existing)get('[data-existing]').onclick=()=>{close();existing.start();};
      if(get('[data-scope]'))get('[data-scope]').onchange=e=>{scope=Number(e.target.value);};
      sheet.querySelectorAll('[data-source]').forEach(btn=>btn.onclick=()=>{
        const method=btn.dataset.source;
        const selected=scopes?.[scope];
        const config=configure(selected);
        openStudyGenerator(label,{
          ...config,validate,
          saveLabel:existing?.resume?'Сохранить вариант':'Сохранить и начать',
          save(data) {
            const set=store.addCustomTestFromCode({...data,id:uid('set'),subjectId:subject.id,studySetId:setId,
              ...(selected && {studyScope:selected.studyScope})},true);
            if(existing?.resume) {
              menu();
              showToast('Вариант сохранён. Начатая контрольная доступна для продолжения.');
            } else run(set);
          }
        },method);
      });
      sheet.querySelectorAll('[data-run]').forEach(btn=>btn.onclick=()=>{
        const set=sets[btn.dataset.run];
        try {
          const checked=validate(set);
          if(run({...checked,id:set.id})!==false)close();
        } catch(error) { showToast(error.message); }
      });
      sheet.querySelectorAll('[data-delete]').forEach(btn=>btn.onclick=()=>{
        const set=sets[btn.dataset.delete];
        if(!confirm('Удалить вариант «'+set.title+'»? Результаты и начатая попытка сохранятся.'))return;
        store.deleteCustomTest(set.id,true);
        menu();
      });
    });
  }
  menu();
}
