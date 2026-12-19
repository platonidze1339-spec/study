import { openModal, uid, escapeHtml, showToast } from './helpers.js';
import { requestStudyAI, requestStudyModels, getStudyModel, setStudyModel } from '../store/supabase.js';

export function checkStudyResult(raw, count, cards, tasks) {
  let data;
  try { data = JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,'')); }
  catch { throw Error('ИИ вернул неполный JSON. Попробуйте ещё раз или уменьшите объём.'); }
  const list = cards ? (Array.isArray(data) ? data : data?.cards) : data?.questions;
  if (!Array.isArray(list) || list.length !== count)
    throw Error('Ожидалось ' + count + ', получено ' + (list?.length || 0) + '. Повторите генерацию.');
  const str = v => typeof v === 'string' && v.trim().length > 0;
  const lines = a => Array.isArray(a) && a.length && a.every(str);
  const seen = new Set();
  const valid = list.every((q,i) => {
    const key = (cards ? q?.front : q?.prompt);
    if (!str(key) || seen.has(key.trim())) return false;
    seen.add(key.trim());
    if (cards) return str(q.back);
    if (tasks && String(tasks[i].num) !== String(q.egeNumber)) return false;
    q.id = 'q' + (i+1);
    q.points = tasks?.[i].points || (Number.isInteger(q.points) && q.points > 0 ? q.points : 1);
    const option = n => Number.isInteger(n) && n >= 0 && n < q.options.length;
    const order = (arr,len,max) => Array.isArray(arr) && arr.length === len &&
      arr.every(x => Number.isInteger(+x) && +x >= 1 && +x <= max);
    switch(q.type) {
      case 'single': return lines(q.options) && q.options.length > 1 && option(q.correctIndex);
      case 'multiple': return lines(q.options) && Array.isArray(q.correctIndices) &&
        q.correctIndices.length && q.correctIndices.every(option);
      case 'text': return lines(q.acceptedAnswers);
      case 'self_check': return lines(q.rubric);
      case 'matching': return lines(q.leftItems) && lines(q.rightOptions) &&
        order(q.correctOrder,q.leftItems.length,q.rightOptions.length);
      case 'sequence': return lines(q.items) && order(q.correctSequence,q.items.length,q.items.length) &&
        new Set(q.correctSequence.map(Number)).size === q.items.length;
      default: return false;
    }
  });
  if (!valid) throw Error('Проверьте параметры и повторите генерацию. Есть повторы, неверные номера или ошибки в ответах.');
  if (cards) return list.map(({front,back}) => ({front,back}));
  if (!str(data.title)) data.title = 'Тренировка';
  data.id = uid('ai');
  return data;
}

function modelLabel(id) {
  return id.replace(/^openai\/gpt-/, 'GPT-').replace(/-([a-z])/g, (_, c) => ' ' + c.toUpperCase());
}

export function mountStudyModels(root) {
  const select = root.querySelector('select');
  const hint = root.querySelector('[role=status]');
  const refresh = root.querySelector('button');
  let version = 0;
  async function loadModels() {
    const current = ++version;
    select.disabled = refresh.disabled = true;
    select.replaceChildren(new Option('Загрузка…', ''));
    hint.textContent = '';
    try {
      const {models, defaultModel} = await requestStudyModels();
      if (current !== version) return;
      const saved = getStudyModel();
      const selected = saved || defaultModel;
      select.replaceChildren(...models.map(id => new Option(modelLabel(id), id)));
      if (models.includes(selected)) {
        select.value = selected;
      } else {
        const placeholder = new Option(models.length ? 'Выберите модель' : 'Нет доступных моделей', '');
        placeholder.disabled = true;
        select.prepend(placeholder);
        select.value = '';
        hint.textContent = !models.length ? 'В каталоге ProxyAPI нет доступных GPT 5.6 и новее.' :
          saved ? 'Прежняя модель недоступна. Выберите другую.' : 'Выберите модель для генерации.';
      }
      select.disabled = !models.length || (models.length === 1 && !!select.value);
    } catch (error) {
      if (current !== version) return;
      select.replaceChildren(new Option(modelLabel(getStudyModel()) || 'Список недоступен', ''));
      hint.textContent = error.message;
    } finally {
      if (current === version) refresh.disabled = false;
    }
  }
  select.onchange = () => {
    try {
      setStudyModel(select.value);
      hint.textContent = 'Выбор сохранён на этом устройстве.';
    } catch {
      showToast('Браузер заблокировал сохранение настройки');
      loadModels();
    }
  };
  refresh.onclick = loadModels;
  return loadModels;
}

export function addModelPicker(host) {
  const picker=document.createElement('details');
  picker.className='model-picker';
  picker.innerHTML=`<summary>Модель · ${escapeHtml(modelLabel(getStudyModel()) || 'по умолчанию')}</summary>
    <div><select class="ege-input" aria-label="Модель ИИ"></select>
    <button type="button" class="section-link">Обновить</button><div role="status" class="study-muted"></div></div>`;
  host.before(picker);
  picker.ontoggle=()=>{
    if (!picker.open || picker.dataset.loaded) return;
    picker.dataset.loaded='1';
    mountStudyModels(picker.querySelector('div'))();
    picker.querySelector('select').addEventListener('change',()=>{
      picker.querySelector('summary').textContent='Модель · '+(modelLabel(getStudyModel()) || 'по умолчанию');
    });
  };
  return picker;
}

export function promptWithWishes(text, wishes) {
  const extra = wishes.trim();
  return extra ? `Пожелания к содержанию (сохрани формат ответа и идентификаторы из задания ниже):\n${extra}\n\n${text}` : text;
}

export const copyStudyPrompt = async (field) => {
  try {
    await navigator.clipboard.writeText(field.value);
    showToast('Промпт скопирован');
  } catch {
    const details = field.closest('details');
    if (details) details.open = true;
    field.focus();
    field.select();
    showToast('Скопируйте выделенный промпт вручную');
  }
};

export function openStudyPrompt(text, title = 'Промпт для ИИ') {
  openModal((sheet, close) => {
    sheet.innerHTML = `<div class="flow-row"><h3>${escapeHtml(title)}</h3>
      <button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
      <div class="generation-form">
        <label>Дополнительные пожелания
          <textarea class="ege-input" rows="3" data-wishes placeholder="Что добавить, убрать или разобрать подробнее?"></textarea>
        </label>
        <details data-preview><summary>Посмотреть промпт</summary>
          <textarea class="ege-input" rows="7" readonly aria-label="Готовый промпт"></textarea>
        </details>
        <button class="btn btn-primary" data-copy>Скопировать промпт</button>
      </div>`;
    const wishes = sheet.querySelector('[data-wishes]');
    const field = sheet.querySelector('[readonly]');
    field.value = text;
    wishes.oninput = () => { field.value = promptWithWishes(text, wishes.value); };
    sheet.querySelector('[data-cancel]').onclick = close;
    sheet.querySelector('[data-copy]').onclick = () => copyStudyPrompt(field);
  });
}

export function addStudyButton(anchor, label, configure, actions = {}) {
  if (!anchor) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary btn-sm';
  button.textContent = '+ ' + label;
  anchor.before(button);
  const choices = [
    ['Встроенный ИИ',()=>generate(),anchor.disabled],
    ['Промпт для ИИ',()=>openStudyPrompt(actions.prompt ? actions.prompt() : configure().prompt),anchor.disabled],
    ['Импортировать ответ',actions.paste && (()=>actions.paste.click())],
    ['Вручную',actions.manual]
  ].filter(([,action])=>action);
  for (const el of [anchor,actions.paste]) if (el) el.hidden=true;
  button.onclick = () => openModal((sheet,close)=>{
    sheet.innerHTML=`<div class="flow-row"><h3>${escapeHtml(label)}</h3>
      <button class="btn btn-soft btn-sm" data-cancel>Закрыть</button></div>
      ${anchor.disabled?'<p class="study-muted">Выберите задания для генерации.</p>':''}
      <div class="action-list">${choices.map(([name,,disabled],i)=>`<button data-create="${i}" ${disabled?'disabled':''}>${name}</button>`).join('')}</div>`;
    sheet.querySelector('[data-cancel]').onclick=close;
    sheet.querySelectorAll('[data-create]').forEach(btn=>btn.onclick=()=>{
      close();choices[btn.dataset.create][1]();
    });
  });
  const generate = () => openModal((sheet,close) => {
    const {prompt, cards, tasks, save, context, note, errors} = configure();
    let countDefault=10;
    try { countDefault=Math.min(30,Math.max(1,Number(localStorage.getItem('focus.count.'+label)) || 10)); } catch {}
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <h3 style="margin:0">${label}</h3><button class="btn btn-soft btn-sm" data-cancel>Отмена</button>
      </div>
      <p>${escapeHtml(context)}</p>
      <form class="generation-form">
        ${tasks ? '<p>Заданий по выбранным параметрам — '+tasks.length+'</p>' :
        `<label class="form-label">Количество (1–30)<input class="ege-input" type="number" min="1" max="30" value="${countDefault}" required></label>
        <div class="study-actions">${[5,10,15,20].map(n=>`<button class="btn btn-soft btn-sm" type="button" data-n="${n}">${n}</button>`).join('')}</div>
        <label class="form-label">Сложность<select class="ege-input" data-level>
          <option value="">По теме</option><option>Базовая</option><option>Средняя</option><option>Высокая</option>
        </select></label>
        ${note?'<label><input type="checkbox" data-material> Использовать текст конспекта (до 8 000 знаков)</label>':''}
        ${errors?'<label><input type="checkbox" data-errors> Похожие задания по ошибкам темы (до 2 000 знаков)</label>':''}`}
        <label class="form-label">Дополнительные пожелания
        <textarea class="ege-input" rows="3" maxlength="2500" placeholder="Например, больше заданий на даты"></textarea></label>
        <p style="font-size:13px;color:var(--text-secondary)">Тема, выбранные материалы и пожелания отправятся ИИ. Запрос может быть платным. Проверьте ответы перед сохранением.</p>
        <div role="status" style="margin-bottom:10px"></div>
        <div data-preview style="max-height:35vh;overflow:auto;overflow-wrap:anywhere"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;margin-top:12px">Сгенерировать</button>
      </form>`;
    const get = selector => sheet.querySelector(selector);
    const picker=addModelPicker(get('form'));
    sheet.querySelectorAll('[data-n]').forEach(btn=>btn.onclick=()=>get('input[type=number]').value=btn.dataset.n);
    let timer;
    const controller = new AbortController();
    const observer = new MutationObserver(() => {
      if (!sheet.isConnected) { clearInterval(timer); controller.abort(); observer.disconnect(); }
    });
    observer.observe(sheet.parentNode.parentNode,{childList:true});
    get('[data-cancel]').onclick = close;
    const submit = get('[type=submit]'), status = get('form [role=status]');
    let result;
    get('form').onsubmit = async e => {
      e.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        if (result) {
          const revised = checkStudyResult(JSON.stringify(result),cards?result.length:result.questions.length,cards,tasks);
          save(revised);
          if (sheet.isConnected) close();
          return;
        }
        const count = tasks?.length || Number(get('input[type=number]').value);
        const level=get('[data-level]')?.value;
        const wishes = [
          get('textarea').value.trim(), level && 'Сложность — '+level,
          get('[data-material]')?.checked && 'Составь по конспекту:\n'+note.slice(0,8000),
          get('[data-errors]')?.checked && 'Дай новые задания по образцу ошибок:\n'+errors.slice(0,2000)
        ].filter(Boolean).join('\n');
        if (!tasks) try {localStorage.setItem('focus.count.'+label,count);} catch {}
        picker.hidden=true;
        sheet.querySelectorAll('form input,form textarea,form select,[data-n]').forEach(el => el.disabled = true);
        const start=Date.now();
        status.classList.add('waiting-ai');
        const tick=()=>status.textContent='Создаю материал · '+Math.floor((Date.now()-start)/1000)+' с';
        tick();timer=setInterval(tick,1000);
        const raw = await requestStudyAI(prompt + '\n' + wishes + '\nСоздай ровно ' + count +
          (cards ? ' карточек.' : ' заданий.') + ' Без повторов. Верни только JSON.', controller.signal);
        if (!sheet.isConnected) return;
        result = checkStudyResult(raw,count,cards,tasks);
        const list = cards ? result : result.questions;
        status.textContent = (cards ? 'Карточки' : result.title) + ' · ' + count;
        for (const [i,q] of list.entries()) {
          const item = document.createElement('details');
          const summary = document.createElement('summary');
          summary.textContent = (i+1)+'. '+(cards ? q.front : q.prompt);
          const answer = document.createElement('p');
          answer.style.whiteSpace = 'pre-line';
          answer.textContent = cards ? q.back : [q.passage,...(q.options || q.items || q.leftItems || []),
            ...(q.rightOptions || []), 'Ответ — '+ (q.type === 'single' ? q.options[q.correctIndex] :
            q.correctIndices?.map(n=>q.options[n]).join(', ') || (q.acceptedAnswers || q.correctOrder ||
            q.correctSequence || q.rubric).join(', '))].filter(Boolean).join('\n');
          item.append(summary);
          const edit=(key,caption)=>{
            const label=document.createElement('label');
            label.textContent=caption;
            const input=document.createElement('textarea');
            input.className='ege-input';
            input.rows=2;
            input.value=q[key] || '';
            input.oninput=()=>{
              q[key]=input.value.trim();
              summary.textContent=(i+1)+'. '+(cards?q.front:q.prompt);
            };
            label.append(input);
            item.append(label);
          };
          edit(cards?'front':'prompt','Вопрос');
          if (cards) edit('back','Ответ');
          else {
            item.append(answer);
            edit('explanation','Объяснение');
          }
          get('[data-preview]').append(item);
        }
        submit.textContent = 'Сохранить';
        status.scrollIntoView({block:'nearest'});
      } catch(err) {
        status.textContent = err.message;
        if (!result) {
          picker.hidden=false;
          sheet.querySelectorAll('form input,form textarea,form select,[data-n]').forEach(el=>el.disabled=false);
        }
      } finally { clearInterval(timer);status.classList.remove('waiting-ai');submit.disabled = false; }
    };
  });
}
