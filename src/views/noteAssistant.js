import {store} from '../store/db.js';
import {escapeHtml, openModal, showToast} from '../utils/helpers.js';
import {blockText} from '../utils/noteBlocks.js';
import {checkStudyResult,studyGeneration,showStudyProgress} from '../utils/generate.js';
import {requestStudyAI} from '../store/supabase.js';
import {normalizeQuestionList,renderActiveTestRunner} from './tests.js';
import {chronologyPrompt} from '../utils/chronology.js';
import {renderChronology} from './chronology.js';

const noteActions = {
  note:'Составить конспект', short:'Сократить', explain:'Объяснить простыми словами',
  organize:'Структурировать', table:'Превратить в таблицу', key:'Выделить главное',
  example:'Добавить пример', verify:'Найти возможные фактические ошибки и отметить сомнения',
  chain:'Построить причинно-следственную схему', timeline:'Составить ленту времени',
  chronology:'Построить хронологическое дерево', treeScan:'Перенести хронологическое дерево со снимка',
  continue:'Продолжить в том же стиле', cards:'Создать карточки', test:'Создать тест',
  ocr:'Распознать текст с изображения', scan:'Распознать таблицу с изображения'
};

export function noteTaskPrompt(action,subject,topic,source,wishes,count) {
  const format = {
    chronology:'Верни объект с массивом blocks, содержащим одно дерево. Формат одного блока: '+chronologyPrompt,
    treeScan:'Перенеси имена, даты, рамки и стрелки с изображения без домыслов. Верни объект с массивом blocks. Формат одного блока: '+chronologyPrompt,
    table:'{"blocks":[{"type":"table","rows":[["Название","Признаки"],["А","Б"]]}]}. Все строки одной длины.',
    chain:'{"blocks":[{"type":"chain","rows":[["Причина"],["Следствие"],["Другое следствие"]],"levels":[0,1,1]}]}. Уровень означает глубину ветви.',
    timeline:'{"blocks":[{"type":"timeline","rows":[["Год","Событие"]]}]}. Без шапки, от ранних событий к поздним.',
    cards:'Ровно '+count+' разных карточек. {"cards":[{"front":"Вопрос","back":"Ответ"}]}',
    test:'Ровно '+count+' разных вопросов. {"title":"Заголовок","questions":[{"type":"single","prompt":"Вопрос","options":["А","Б","В","Г"],"correctIndex":0,"explanation":"Почему"}]}. Индексы с нуля.'
  };
  return [`ЕГЭ · ${subject.name} · ${topic.title}. ${noteActions[action]}.${source ? ' Используй исходный материал.' : ''}`,
    'Верни только валидный JSON на русском языке, без Markdown. Замени образцы содержанием.',
    format[action === 'scan' ? 'table' : action] ||
    '{"blocks":[{"type":"h2","html":"Раздел"},{"type":"p","html":"Текст"}]}. Для короткого ответа достаточно одного p. Допустимы также блоки formula с latex, spoiler с title и html, check с html. В p можно добавить highlight (amber, blue, rose, green) и label. Используй только простую разметку b, i, u. Экранируй обратные слеши LaTeX.',
    wishes && 'Пожелания: '+wishes,source && 'Исходный материал:\n'+source].filter(Boolean).join('\n');
}

export function parseNoteAnswer(raw,action,count) {
  const json = raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'');
  if (['cards','test'].includes(action)) return checkStudyResult(json,count,action === 'cards');
  let data;
  try { data = JSON.parse(json); } catch { throw Error('Нужен JSON из ответа ИИ. Скопируйте ответ полностью.'); }
  const list = Array.isArray(data) ? data : data?.blocks || [data];
  const required = {table:'table',scan:'table',timeline:'timeline',chain:'chain',chronology:'chronology',treeScan:'chronology'}[action];
  if (!Array.isArray(list) || !list.length || list.some(b => !b || (required ? b.type !== required :
    !['h1','h2','p','formula','check','spoiler','chain','timeline','table','columns','chronology'].includes(b.type))))
    throw Error('Проверьте типы блоков в ответе. Используйте формат из промпта.');
  const blocks = list.map(b => store.normalizeImportedBlock(b));
  if (blocks.some((b,i)=>!b && list[i].type==='chronology')) throw Error('Проверьте дерево. У первой записи parent равен null, у остальных укажите индекс более ранней записи с нуля.');
  if (blocks.some(b => !b || !blockText(b).trim())) throw Error('Проверьте текст и строки таблиц в ответе.');
  return blocks;
}

export function openNoteAssistant({subject,topic,source='',image,apply,canReplace=false,empty=false}) {
  openModal((sheet,close) => {
    const get = s => sheet.querySelector(s);
    sheet.classList.add('notebook-dialog');
    const actions = Object.entries(noteActions).filter(([id]) => image ? ['ocr','scan','treeScan'].includes(id) :
      !['ocr','scan','treeScan'].includes(id) && (!empty || ['note','chronology'].includes(id)));
    sheet.innerHTML = `<div class="study-heading"><h3>Помощник ИИ</h3><button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
      <select class="ege-input" aria-label="Действие ИИ">${actions.map(([id,label]) => `<option value="${id}" ${id==='short' && source ? 'selected':''}>${label}</option>`).join('')}</select>
      <label data-count hidden>Количество от 1 до 30<input class="ege-input" type="number" min="1" max="30" value="5"></label>
      ${image ? `<img class="assistant-image" src="${escapeHtml(image)}" alt="Исходный снимок"><p>Для внешнего чата приложите этот снимок к промпту. Для генерации здесь нужна модель с поддержкой изображений.</p>` :
      `<label>Исходный материал<textarea class="ege-input" data-source rows="4" placeholder="Можно оставить пустым и составить конспект по теме">${escapeHtml(source)}</textarea></label>`}
      <textarea class="ege-input" rows="2" data-wishes placeholder="Дополнительные пожелания"></textarea>
      <small>При генерации тема, материал${image ? ', снимок':''} и пожелания уйдут выбранной модели. Тесты и карточки создаются частями. Каждый запрос может быть платным.</small>
      <div class="nb-row"><button class="btn btn-primary btn-sm" data-generate>✦ Сгенерировать</button>
      <button class="btn btn-soft-blue btn-sm" data-copy>Копировать промпт</button>
      <button class="btn btn-soft btn-sm" data-paste>Вставить ответ</button></div>
      <textarea class="ege-input" rows="5" readonly hidden data-prompt></textarea>
      <div data-manual hidden><textarea class="ege-input" data-answer rows="5" placeholder="Вставьте ответ ИИ в формате JSON"></textarea>
      <button class="btn btn-soft-blue btn-sm" data-parse>Посмотреть результат</button></div>
      <div role="status"></div>
      <button class="btn btn-primary" data-start hidden>Начать тест с автосохранением</button><div class="nb-preview" hidden></div>
      <div data-save hidden><div class="nb-row"><button class="btn btn-primary btn-sm" data-insert></button>
      <button class="btn btn-soft btn-sm" data-replace>Заменить выделение</button></div></div>`;
    const select = get('select'), status = get('[role=status]'), answer = get('[data-answer]');
    const controller = new AbortController();
    const observer = new MutationObserver(() => {
      if (!sheet.isConnected) {controller.abort(); observer.disconnect();}
    });
    observer.observe(sheet.parentNode.parentNode,{childList:true});
    get('[data-cancel]').onclick = close;
    let result, pending;
    const start = get('[data-start]');
    start.onclick = () => {
      const job = pending;
      sheet.oninput = null;
      sheet.classList.remove('notebook-dialog');
      const test = {id:job.result.id,title:job.result.title,subjectId:subject.id,topicId:topic.id,questions:job.items};
      renderActiveTestRunner(sheet,subject,topic,test,'practice',{job,controller,
        onExit:close,exitLabel:'В конспект',backResultsLabel:'В конспект'});
      sheet.scrollTop = 0;
    };
    const action = () => select.value;
    const study = () => ['test','cards'].includes(action());
    const count = () => Number(get('input').value);
    function reset() {
      result = pending = null;
      get('[data-generate]').textContent = '✦ Сгенерировать';
      start.hidden = true;
      get('[data-count]').hidden = !study();
      get('[data-save]').hidden = get('.nb-preview').hidden = get('[data-prompt]').hidden = true;
      status.textContent = '';
    }
    sheet.oninput = reset;
    reset();
    function promptText() {
      if (study() && (!Number.isInteger(count()) || count()<1 || count()>30)) throw Error('Введите количество от 1 до 30.');
      return noteTaskPrompt(action(),subject,topic,get('[data-source]')?.value.trim(),get('[data-wishes]').value.trim(),count());
    }
    get('[data-copy]').onclick = async () => {
      try {
        const text = promptText();
        const field = get('[data-prompt]');
        field.value = text;
        try { await navigator.clipboard.writeText(text); status.textContent='Промпт скопирован. Вставьте ответ ниже.'; }
        catch {field.hidden=false;field.select(); status.textContent='Скопируйте выделенный промпт вручную.';}
        get('[data-manual]').hidden=false;
      } catch(e) {status.textContent=e.message;}
    };
    get('[data-paste]').onclick = () => {get('[data-manual]').hidden=false;answer.focus();};
    function preview() {
      reset();
      try {
        result = parseNoteAnswer(answer.value,action(),count());
        const panel = get('.nb-preview');
        panel.textContent = (action()==='test' ? result.questions.map(q=>[q.prompt,...(q.options||[]),
          'Ответ: '+(q.options?.[q.correctIndex] ?? q.acceptedAnswers ?? q.rubric ?? ''),q.explanation].filter(Boolean).join('\n')) :
          action()==='cards' ? result.map(c=>c.front+' → '+c.back) : result.map(blockText)).join('\n\n');
        if (result.length===1 && result[0].type==='chronology') panel.innerHTML=renderChronology(result[0],'read');
        get('[data-insert]').textContent = study() ? 'Сохранить в теме' : empty ? 'Создать конспект' : 'Вставить ниже';
        get('[data-replace]').hidden = study() || !canReplace;
        panel.hidden=get('[data-save]').hidden=false;
        status.textContent='Проверьте результат перед сохранением.';
        get('[data-save]').scrollIntoView({block:'nearest'});
      } catch(e) {status.textContent=e.message;get('[data-manual]').hidden=false;}
    }
    get('[data-parse]').onclick = preview;
    get('[data-generate]').onclick = async () => {
      const retry = pending?.error ? pending : null;
      reset();
      const fields = sheet.querySelectorAll('input,textarea,select,button:not([data-cancel])');
      try {
        const prompt = promptText();
        fields.forEach(x=>x.disabled=true);
        status.textContent='Генерирую…';
        if (study()) {
          const kind = action(), sourceText = get('[data-source]')?.value.trim();
          const wishes = get('[data-wishes]').value.trim();
          const build = size => noteTaskPrompt(kind,subject,topic,sourceText,wishes,size);
          const job = pending = retry || studyGeneration({prompt:build,count:count(),cards:action()==='cards',signal:controller.signal});
          job.update = () => {
            showStudyProgress(status,job);
            if (job.error) get('[data-generate]').textContent = 'Повторить часть';
            start.hidden = !job.items.length || action()!=='test';
            start.disabled = false;
          };
          await job.run();
          if (!start.isConnected || !job.done) return;
          answer.value = JSON.stringify(job.result);
          preview();
          pending = job;
          start.hidden = action()!=='test';
          return;
        }
        const raw = await requestStudyAI(prompt,controller.signal,image);
        if (!sheet.isConnected) return;
        answer.value=raw;
        preview();
      } catch(e) {status.textContent=e.message;}
      finally { fields.forEach(x=>x.disabled=false); }
    };
    function save(replace) {
      if (!result) return;
      try {
        if (action()==='cards') store.importFlashcardsFromAi(topic.id,result);
        else if (action()==='test') store.addCustomTestFromCode({id:result.id,title:result.title,subjectId:subject.id,
          topicId:topic.id,questions:normalizeQuestionList(result.questions,result)});
        else apply(result,replace);
        close();
        showToast(study() ? 'Сохранено в теме' : 'Конспект обновлён');
      } catch(e) {status.textContent=e.message;}
    }
    get('[data-insert]').onclick=()=>save(false);
    get('[data-replace]').onclick=()=>save(true);
  });
}
