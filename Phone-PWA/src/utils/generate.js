import { openModal, uid, escapeHtml } from './helpers.js';
import { requestStudyAI } from '../store/supabase.js';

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

export function addStudyButton(anchor, label, configure) {
  if (!anchor) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary btn-sm';
  button.textContent = '✦ ' + label;
  button.disabled = anchor.disabled;
  anchor.before(button);
  button.onclick = () => openModal((sheet,close) => {
    const {prompt, cards, tasks, save, context} = configure();
    sheet.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <h3 style="margin:0">${label}</h3><button class="btn btn-soft btn-sm" data-cancel>Отмена</button>
      </div>
      <p>${escapeHtml(context)}</p>
      <form>
        ${tasks ? '<p>Заданий по выбранным параметрам — '+tasks.length+'</p>' :
        '<label class="form-label">Количество (1–30)<input class="ege-input" type="number" min="1" max="30" value="10" required></label>'}
        <label class="form-label">Дополнительные пожелания
        <textarea class="ege-input" rows="3" maxlength="2500" placeholder="Например, больше заданий на даты"></textarea></label>
        <p style="font-size:13px;color:var(--text-secondary)">Тема, параметры и пожелания отправятся ИИ. Запрос может быть платным. Проверьте ответы перед сохранением.</p>
        <div role="status" style="margin-bottom:10px"></div>
        <div data-preview style="max-height:35vh;overflow:auto;overflow-wrap:anywhere"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;margin-top:12px">Сгенерировать</button>
      </form>`;
    const get = selector => sheet.querySelector(selector);
    const controller = new AbortController();
    const observer = new MutationObserver(() => {
      if (!sheet.isConnected) { controller.abort(); observer.disconnect(); }
    });
    observer.observe(sheet.parentNode.parentNode,{childList:true});
    get('[data-cancel]').onclick = close;
    const submit = get('[type=submit]'), status = get('[role=status]');
    let result;
    get('form').onsubmit = async e => {
      e.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        if (result) { save(result); if (sheet.isConnected) close(); return; }
        const count = tasks?.length || Number(get('input').value);
        const wishes = get('textarea').value.trim();
        sheet.querySelectorAll('input,textarea').forEach(el => el.disabled = true);
        status.textContent = 'Создаю материал… Большой вариант может занять несколько минут.';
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
            q.correctSequence || q.rubric).join(', ')), q.explanation].filter(Boolean).join('\n');
          item.append(summary, answer);
          get('[data-preview]').append(item);
        }
        submit.textContent = 'Сохранить';
      } catch(err) {
        status.textContent = err.message;
        if (!result) sheet.querySelectorAll('input,textarea').forEach(el => el.disabled = false);
      } finally { submit.disabled = false; }
    };
  });
}
