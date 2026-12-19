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

export function studyGeneration({prompt, count, tasks, cards, signal, request = requestStudyAI}) {
  const items = [];
  const job = {
    count, items, running:false, error:'', update() {},
    get done() { return items.length === count; },
    async run() {
      if (job.running || signal.aborted || job.done) return;
      job.running = true;
      job.error = '';
      job.update();
      try {
        while (!job.done && !signal.aborted) {
          const offset = items.length;
          const size = Math.min(count-offset, offset ? 5 : 1);
          const subset = tasks?.slice(offset,offset+size);
          const previous = items.map(q => (cards ? q.front : q.prompt).trim());
          const source = subset && tasks[0].num !== tasks.at(-1).num && items.findLast(q=>q.passage);
          const instructions = [
            source && 'Если задания продолжают работу с тем же источником, используй текст из № '+source.egeNumber+': '+source.passage,
            'Работаем по частям. Общий объём — ' + count + '. Сейчас верни ТОЛЬКО часть с позиции ' +
              (offset+1) + ' по ' + (offset+size) + '. Это уточнение заменяет требование выдать весь набор.',
            'Число элементов в ответе — ' + size + (cards ? ' (карточки).' : ' (вопросы). Все необходимые тексты включай в passage самих вопросов.'),
            subset && 'egeNumber строго по порядку: ' + subset.map(t=>t.num).join(', '),
            offset && 'Не повторяй предыдущие формулировки: ' + JSON.stringify(previous.map(p=>p.slice(0,160))),
            'Заголовок и описание относятся ко всему набору. Сохрани структуру JSON. Без повторов и комментариев.'
          ].filter(Boolean).join('\n');
          const base = typeof prompt === 'function' ? prompt(size,subset) : prompt;
          const raw = await request(base+'\n'+instructions,signal);
          if (signal.aborted) return;
          const part = checkStudyResult(raw,size,cards,subset);
          const batch = cards ? part : part.questions;
          if (batch.some(q=>previous.includes((cards ? q.front : q.prompt).trim())))
            throw Error('ИИ повторил задание. Повторите последнюю часть.');
          if (!cards) batch.forEach((q,i)=>q.id='q'+(offset+i+1));
          items.push(...batch);
          if (!offset) job.result = cards ? items : {...part,questions:items};
          if (!job.done) job.update();
        }
      } catch (err) {
        job.error = err.message;
      } finally {
        job.running = false;
        if (!signal.aborted) job.update();
      }
    }
  };
  return job;
}

export function showStudyProgress(status,job) {
  const bar = document.createElement('progress');
  bar.max = job.count;
  bar.value = job.items.length;
  bar.style.cssText = 'display:block;width:100%;height:8px;margin:8px 0;accent-color:var(--ios-blue)';
  bar.setAttribute('aria-label','Готово');
  status.replaceChildren('Готово '+bar.value+' из '+job.count,bar);
  if (job.error) status.append(job.error);
  else if (!job.done) status.append(bar.value ? 'ИИ готовит следующую часть…' : 'ИИ готовит первую часть…');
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
    const {prompt, cards, tasks, save, start, context} = configure();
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
        <p style="font-size:13px;color:var(--text-secondary)">Тема, параметры и пожелания отправятся ИИ. Генерация идёт частями. Каждый запрос может быть платным. Проверьте ответы перед сохранением.</p>
        <div role="status" style="margin-bottom:10px"></div>
        <button type="button" class="btn btn-primary" data-start style="display:none;width:100%;margin-bottom:10px">Начать тест с автосохранением</button>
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
    let job;
    const startButton = get('[data-start]');
    startButton.onclick = () => {
      observer.disconnect();
      close();
      start(job,controller);
    };
    get('form').onsubmit = e => {
      e.preventDefault();
      if (submit.disabled) return;
      if (job?.done) {
        try { save(job.result); close(); } catch(err) { status.textContent = err.message; }
        return;
      }
      if (job?.items.length) return job.run();
      const count = tasks?.length || Number(get('input').value);
      const wishes = get('textarea').value.trim();
      const build = (size,subset) => (typeof prompt === 'function' ? prompt(size,subset) : prompt)+'\n'+wishes;
      job = studyGeneration({prompt:build,count,cards,tasks,signal:controller.signal});
      sheet.querySelectorAll('input,textarea').forEach(el => el.disabled = true);
      const preview = get('[data-preview]');
      job.update = () => {
        if (!sheet.isConnected) return;
        showStudyProgress(status,job);
        submit.disabled = job.running;
        submit.textContent = job.done ? 'Сохранить' : job.running ? 'Генерирую…' : 'Повторить';
        if (job.error && !job.items.length) sheet.querySelectorAll('input,textarea').forEach(el=>el.disabled=false);
        if (start && job.items.length) startButton.style.display = 'block';
        if (job.done && !cards) status.append(job.result.title);
        for (let i=preview.childElementCount;i<job.items.length;i++) {
          const q = job.items[i];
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
      };
      job.run();
    };
  });
}
