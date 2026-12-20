import { store } from '../store/db.js';
import { escapeHtml, ICONS, showToast } from '../utils/helpers.js';
import { cardIntervals, gradeCard, reviewCards, weakTopics, draftTest } from '../utils/practice.js';
import { renderRichTextWithMath } from '../utils/math.js';
import { renderActiveTestRunner, bindClearMistakes, warmupTest } from './tests.js';

export function renderReviewView(root, nav, options = {}) {
  const subject = store.getSubject(options.subjectId);
  const scope = subject?.id;
  const reset = () => nav.navigate('review',{subjectId:scope});
  const entries = reviewCards(store,scope);
  const due = entries.filter(row=>row.due);
  const favorites = entries.filter(row=>row.card.favorite);
  const hard = entries.filter(row=>row.card.grade<=1);
  const topics = store.getDueReviewTopics(scope).sort((a,b)=>{
    if (a.topic.reviewRequested) return b.topic.reviewRequested ? 0 : -1;
    return b.topic.reviewRequested ? 1 : b.overdueDays-a.overdueDays;
  });
  const weak = weakTopics(store,scope);
  const groups = store.getSubjects().filter(s=>!scope || s===subject).map(s=>({
    subject:s, errors:store.state.mistakes.filter(m=>m.subjectId===s.id)
  })).filter(group=>group.errors.length);
  const count = groups.reduce((sum,g)=>sum+g.errors.length,0);
  const draft = store.state.testDrafts?.find(d=>d.id===options.draft);
  const test = draftTest(store,draft);
  const openRunner = (s, item, mode='practice')=>{
    root.innerHTML='<div class="page-container"></div>';
    const origin = s.topics.find(t=>t.id===item.topicId);
    renderActiveTestRunner(root.firstElementChild,s,origin,item,mode,{
      exitLabel:'К повторению', backResultsLabel:'К повторению',
      onExit:reset,onDrillMistakes:()=>nav.navigate('review',{subjectId:s.id,drill:true})
    });
  };
  if (test) return openRunner(store.getSubject(draft.subjectId),test,draft.mode);
  if (subject && options.warmup) {
    const tests=store.getTestsForTopics(scope,new Set(subject.topics.map(t=>t.id)));
    const set=warmupTest(subject,tests);
    if (set) return openRunner(subject,set);
  }
  const drill = group=>openRunner(group.subject,{
    id:'mistakes_'+group.subject.id, subjectId:group.subject.id, isMistakeDrill:true,
    title:'Работа над ошибками · '+group.subject.name,
    questions:group.errors.map(m=>({...m.question,_mistakeKey:m.key}))
  });
  if (options.drill && subject && groups.length) return drill(groups[0]);
  const cards = list=>renderCardSession(root,list,reset);
  if (options.quickCards && entries.length) return cards((due.length ? due : entries).slice(0,10));
  if (options.cards && due.length) return cards(due);
  const blitz = store.buildClosedTopicsBlitzTest(scope,7);
  const later = entries.find(e=>!e.due);
  root.innerHTML=`<div class="page-container review-page">
    <button class="btn btn-soft btn-sm" data-nav="home">${ICONS.chevronLeft}Главная</button>
    <header class="flow-row large-header">
      <h1 class="large-title">Повторение</h1>
      <select class="ege-input scope-select" aria-label="Предмет" id="review-scope">
        <option value="">Все предметы</option>
        ${store.getSubjects().map(s=>`<option value="${escapeHtml(s.id)}" ${s===subject?'selected':''}>${escapeHtml(s.name)}</option>`).join('')}
      </select>
    </header>
    <section class="card review-deck">
      <div class="flow-row">
        <div><h2 class="section-title">Карточки · ${due.length} к повторению</h2>
          <div class="study-muted">${!entries.length?'Добавьте карточки в разделе «Обучение».':due.length?'Включая новые карточки':later?'Ближайшее повторение · '+new Date(later.card.nextReviewAt).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Всё повторено'}</div>
        </div>
      </div>
      ${entries.length?`<div class="study-actions">
        ${due.length?'<button class="btn btn-primary btn-sm" data-queue="due">Повторить</button>':''}
        ${entries.length>due.length?`<button class="btn btn-soft btn-sm" data-queue="all">Все · ${entries.length}</button>`:''}
        ${hard.length?`<button class="btn btn-soft btn-sm" data-queue="hard">Сложные · ${hard.length}</button>`:''}
        ${favorites.length?`<button class="btn btn-soft btn-sm" data-queue="favorites">Избранные · ${favorites.length}</button>`:''}
      </div>`:''}
    </section>
    <div class="section-header"><h2 class="section-title">Банк ошибок · ${count}</h2>
      ${count?'<button class="section-link" data-clear-mistakes>Очистить отработки</button>':''}
    </div>
    <section class="card flow-list">
      ${groups.map(({subject:s,errors},i)=>`<div class="flow-row">
        <div><strong>${escapeHtml(s.name)}</strong><div class="study-muted">Вопросов · ${errors.length} · С одним верным ответом — ${errors.filter(m=>m.streak===1).length}</div></div>
        <button class="btn btn-soft-blue btn-sm" data-drill="${i}">Отработать</button>
      </div>`).join('') || '<p class="study-muted">Здесь появятся задания с ошибками. Два верных ответа подряд уберут вопрос из списка.</p>'}
    </section>
    <div class="section-header"><h2 class="section-title">Повторить темы · ${topics.length}</h2>
      ${blitz?'<button class="btn btn-soft-blue btn-sm" id="review-blitz">Блиц · '+blitz.questions.length+'</button>':''}
    </div>
    <section class="card flow-list">
      ${topics.map(({subject:s,topic,nextIntervalDays},i)=>`<div class="flow-row">
        <button class="flow-title" data-topic="${i}"><small>${escapeHtml(s.name)} · ${escapeHtml(topic.module || 'Основной план')}</small>${escapeHtml(topic.title)}
          <small>${topic.reviewRequested?'Из плана · ':''}Открыть конспект</small></button>
        <button class="btn btn-soft btn-sm" data-reviewed="${i}">Повторил${nextIntervalDays?' · +'+nextIntervalDays+' дн.':''}</button>
      </div>`).join('') || '<p class="study-muted">На сегодня всё. Здесь появятся темы по расписанию и те, которые вы отметите в плане.</p>'}
    </section>
    ${weak.length?`<div class="section-header"><h2 class="section-title">Стоит подтянуть</h2></div>
      <section class="card flow-list">
        <p class="study-muted">Средний результат ниже 80% за последние три попытки или меньше. Нажмите на тему, чтобы открыть тесты.</p>
        ${weak.map(({subject:s,topic,pct,count},i)=>`<button class="flow-row flow-link" data-weak="${i}">
          <span class="flow-title"><small>${escapeHtml(s.name)} · Попыток · ${count}</small>${escapeHtml(topic.title)}</span><b>${pct}%</b></button>`).join('')}
      </section>`:''}
  </div>`;
  root.querySelector('#review-scope').onchange=e=>nav.navigate('review',{subjectId:e.target.value});
  root.querySelectorAll('[data-queue]').forEach(btn=>btn.onclick=()=>cards(({due,hard,favorites,all:entries})[btn.dataset.queue]));
  root.querySelectorAll('[data-drill]').forEach(btn=>btn.onclick=()=>drill(groups[btn.dataset.drill]));
  root.querySelector('#review-blitz')?.addEventListener('click',()=>openRunner(store.getSubject(blitz.subjectId),blitz));
  const open = ({subject:s,topic},tab)=>{
    store.setActiveTopic(s.id,topic.id,true);
    nav.openSubject(s.id,tab);
  };
  root.querySelectorAll('[data-weak]').forEach(btn=>btn.onclick=()=>open(weak[btn.dataset.weak],'tests'));
  root.querySelectorAll('[data-topic]').forEach(btn=>btn.onclick=()=>open(topics[btn.dataset.topic],'notes'));
  root.querySelectorAll('[data-reviewed]').forEach(btn=>btn.onclick=()=>{
    const row=topics[btn.dataset.reviewed];
    const days=store.markTopicReviewed(row.subject.id,row.topic.id);
    showToast(days?'Следующее повторение через '+days+' дн.':'Тема повторена');
  });
  bindClearMistakes(root,subject,reset);
}

export function renderCardSession(mount, list, onExit) {
  const queue=list.slice();
  let flipped=false, graded=0;
  const draw=()=>{
    const entry=queue[0];
    if (!entry) {
      mount.innerHTML=`<section class="page-container"><div class="card session-end"><h2>Подход завершён</h2>
        <p>Оценено карточек · ${graded} из ${list.length}</p>
        <button class="btn btn-primary">Готово</button></div></section>`;
      mount.querySelector('button').onclick=onExit;
      return;
    }
    const {card,topic,subject}=entry;
    mount.innerHTML=`<section class="page-container review-session" data-review-session>
      <div class="flow-row"><button class="btn btn-soft btn-sm" data-exit>Закрыть</button>
        <strong class="tabular">${list.length-queue.length+1} / ${list.length}</strong>
        <button class="btn btn-soft btn-sm" data-shuffle>Перемешать</button>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${100*(1-queue.length/list.length)}%"></div></div>
      <div class="flow-row"><span class="study-muted">${escapeHtml(subject.name)} · ${escapeHtml(topic.title)}</span>
        <button class="icon-btn favorite" aria-label="В избранное" aria-pressed="${!!card.favorite}">${card.favorite?'★':'☆'}</button>
      </div>
      <button class="flashcard-stage" data-flip>
        <small>${flipped?'Ответ':'Вопрос'}</small>
        <span>${renderRichTextWithMath(flipped?card.back:card.front)}</span>
        <small>${flipped?'Вернуться к вопросу':'Нажмите, чтобы увидеть ответ'}</small>
      </button>
      ${flipped?`<p class="study-muted">Когда повторить эту карточку?</p>
        <div class="grade-grid">${cardIntervals(card).map(({label,time},i)=>`<button data-grade="${i}">${label}<small>${time}</small></button>`).join('')}</div>`:
        '<button class="btn btn-primary session-answer" data-flip>Показать ответ</button>'}
      <button class="section-link" data-skip>Пропустить без оценки</button>
    </section>`;
    const get=s=>mount.querySelector(s);
    get('[data-exit]').onclick=onExit;
    get('.favorite').onclick=()=>{card.favorite=!card.favorite;store.save(true,true);draw();};
    get('[data-shuffle]').onclick=()=>{
      for(let i=queue.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [queue[i],queue[j]]=[queue[j],queue[i]];
      }
      flipped=false;draw();
    };
    mount.querySelectorAll('[data-flip]').forEach(btn=>btn.onclick=()=>{flipped=!flipped;draw();});
    const advance=()=>{queue.shift();flipped=false;draw();mount.scrollIntoView({block:'start'});};
    get('[data-skip]').onclick=advance;
    mount.querySelectorAll('[data-grade]').forEach(btn=>btn.onclick=()=>{
      gradeCard(card,+btn.dataset.grade);
      store.save(true,true);
      graded++;
      advance();
    });
  };
  draw();
  mount.scrollIntoView({block:'start'});
}
