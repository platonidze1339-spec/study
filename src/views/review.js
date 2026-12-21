import { store } from '../store/db.js';
import { escapeHtml, ICONS, showToast } from '../utils/helpers.js';
import { reviewMinutes, cardIntervals, gradeCard, reviewCards, weakTopics, draftId, draftTest, shortMistakeBatch, shortMistakeMinutes, shortMistakeTest, shortMistakeTitle, resolvePlannedCardBatch } from '../utils/practice.js';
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
  const groups=store.getSubjects().filter(s=>!scope || s===subject).map(s=>{
    const fullDraft=store.state.testDrafts?.find(row=>row.id===draftId(s.id,'mistakes_'+s.id,'practice'));
    return {subject:s,errors:store.getVisibleMistakes(s.id),short:shortMistakeBatch(store,s.id),fullDraft:draftTest(store,fullDraft)};
  }).filter(group=>group.errors.length || group.short?.draft || group.fullDraft);
  const count = groups.reduce((sum,g)=>sum+g.errors.length,0);
  const minutes=reviewMinutes(due.length,count,topics.length);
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
  if (options.shortDrill != null) {
    const short=subject && shortMistakeBatch(store,subject.id,options.shortDrill);
    if (short) return openRunner(short.subject,shortMistakeTest(short));
    showToast('Короткая отработка недоступна. Выберите предмет в банке ошибок.');
  }
  if (options.drill && subject && groups.length) {
    if (groups[0].fullDraft) return openRunner(subject,groups[0].fullDraft);
    if (groups[0].errors.length) return drill(groups[0]);
  }
  const cards=(list,event,fromKeyboard=cardKeyboardActivation(event))=>{
    const source=event?.currentTarget?.dataset.queue;
    renderCardSession(root,list,keyboard=>{
      reset();
      if (keyboard) focusCardKeyboardControl(document.querySelector('.review-page'),
        source ? `[data-queue="${source}"]` : '#review-scope', '#review-scope');
    },fromKeyboard);
  };
  if (options.plannedCards) {
    const {workspace,state,mode,oge,batch,keyboard}=options.plannedCards;
    // The approach is not a draft: background renders cannot silently launch it
    // again, and stale cards never get replaced with a different batch.
    delete options.plannedCards;
    const queue=workspace===store.workspace && state===store.state && mode===store.mode && oge===store.isOge
      && resolvePlannedCardBatch(due,batch);
    if (queue) return cards(queue,null,keyboard);
    showToast('Список карточек изменился. Откройте «План на сегодня» заново.');
  } else if (options.quickCards && entries.length) return cards((due.length ? due : entries).slice(0,10));
  else if (options.cards && due.length) return cards(due);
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
    ${minutes?`<p class="study-muted">На повторение ≈ ${minutes} мин · карточки ${reviewMinutes(due.length,0,0)}, ошибки ${count*3}, темы ${topics.length*5}</p>`:''}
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
      ${groups.map(({subject:s,errors,short,fullDraft},i)=>`<div>
        <strong>${escapeHtml(s.name)}</strong><div class="study-muted">Вопросов · ${errors.length} · С одним верным ответом — ${errors.filter(m=>m.streak===1).length}</div>
        <div class="study-actions">
          ${short?`<button class="btn btn-soft-blue btn-sm" type="button" data-short-drill="${i}" aria-label="${short.draft?'Продолжить короткую отработку · '+short.answered+' из '+short.total:shortMistakeTitle(short.total)} · ${escapeHtml(s.name)}">${short.draft?'Продолжить · '+short.answered+' из '+short.total:shortMistakeTitle(short.total)}</button>`:''}
          ${errors.length || fullDraft?`<button class="btn btn-soft btn-sm" type="button" data-drill="${i}" aria-label="${fullDraft?'Продолжить полную отработку':'Все '+errors.length+' ошибок'} · ${escapeHtml(s.name)}">${fullDraft?'Продолжить полную':'Все '+errors.length}</button>`:''}
        </div>
      </div>`).join('') || '<p class="study-muted">Пока нет ошибок по доступным предметам. Два верных ответа подряд уберут вопрос из банка.</p>'}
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
  root.querySelectorAll('[data-queue]').forEach(btn=>btn.onclick=event=>cards(({due,hard,favorites,all:entries})[btn.dataset.queue],event));
  root.querySelectorAll('[data-short-drill]').forEach(btn=>btn.onclick=()=>{
    const group=groups[btn.dataset.shortDrill];
    nav.navigate('review',{subjectId:group.subject.id,shortDrill:group.short.total*shortMistakeMinutes});
  });
  root.querySelectorAll('[data-drill]').forEach(btn=>btn.onclick=()=>{
    const group=groups[btn.dataset.drill];
    if (group.fullDraft) return openRunner(group.subject,group.fullDraft);
    drill(group);
  });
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

// A native keyboard click has detail=0. Require focus on its trigger so a
// swipe's .click(), pointer activation or remote redraw cannot steal focus.
export function cardKeyboardActivation(event) {
  return !!(event?.isTrusted && !event.pointerType && event.detail===0 &&
    event.currentTarget===document.activeElement);
}

export function focusCardKeyboardControl(root,...selectors) {
  if (!root?.isConnected || document.querySelector('dialog[open]')) return;
  const active=document.activeElement;
  if (active && active!==document.body && active!==document.documentElement) return;
  for (const selector of selectors) {
    const control=root.querySelector(selector);
    if (!control || control.disabled) continue;
    control.focus({preventScroll:true});
    return;
  }
}

export function renderCardSession(mount, list, onExit, focusOnStart = false) {
  const queue=list.slice();
  let flipped=false, graded=0, lastGrade=null, ended=false;
  const reviewFields=['intervalDays','grade','nextReviewAt','lastReviewedAt','reviews'];
  const get=selector=>mount.querySelector(selector);
  const exit=event=>{
    ended=true;
    lastGrade=null;
    onExit(cardKeyboardActivation(event));
  };
  const focusStage=()=>focusCardKeyboardControl(mount,'[data-card-stage]', '[data-exit]');
  const undoMarkup=()=>lastGrade
    ? '<button class="btn btn-soft btn-sm" type="button" data-undo-grade>Отменить прошлую оценку</button>' : '';
  const undoGrade=()=>{
    if (!lastGrade || ended) return;
    const {entry,before,after}=lastGrade;
    const {card,topic}=entry;
    lastGrade=null;
    // Do not revert a removed card or a newer review from sync or another view.
    if (!store.getFlashcards(topic.id).includes(card) ||
        !reviewFields.every((key,i)=>Object.hasOwn(card,key) && Object.is(card[key],after[i]))) {
      draw();
      (get('[data-flip]') || get('[data-exit]'))?.focus({preventScroll:true});
      showToast('Оценка уже изменилась. Отменить её не удалось.');
      return;
    }
    for (const [key,had,value] of before) {
      if (had) card[key]=value;
      else delete card[key];
    }
    queue.unshift(entry);
    graded--;
    flipped=true;
    store.save(true,true);
    draw('reveal');
    mount.scrollIntoView({block:'start'});
    get('[data-flip]')?.focus({preventScroll:true});
  };
  const bindUndo=()=>{
    const undo=get('[data-undo-grade]');
    if (undo) undo.onclick=undoGrade;
  };
  const draw=(motion='steady')=>{
    const entry=queue[0];
    if (!entry) {
      mount.innerHTML=`<section class="page-container" data-review-complete data-card-motion="${motion==='advance'?'done':'steady'}"><div class="card session-end"><h2>Подход завершён</h2>
        <p>Оценено карточек · ${graded} из ${list.length}</p>
        <button class="btn btn-primary" type="button" data-exit>Готово</button>
        ${undoMarkup()}</div></section>`;
      get('[data-exit]').onclick=exit;
      bindUndo();
      return;
    }
    const {card,topic,subject}=entry;
    mount.innerHTML=`<section class="page-container review-session" data-review-session data-card-motion="${motion}">
      <div class="flow-row"><button class="btn btn-soft btn-sm" data-exit>Закрыть</button>
        <strong class="tabular">${list.length-queue.length+1} / ${list.length}</strong>
        <button class="btn btn-soft btn-sm" data-shuffle>Перемешать</button>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${100*(1-queue.length/list.length)}%"></div></div>
      <div class="flow-row"><span class="study-muted">${escapeHtml(subject.name)} · ${escapeHtml(topic.title)}</span>
        <button class="icon-btn favorite" aria-label="В избранное" aria-pressed="${!!card.favorite}">${card.favorite?'★':'☆'}</button>
      </div>
      <button class="flashcard-stage" type="button" data-flip data-card-stage>
        <small>${flipped?'Ответ':'Вопрос'}</small>
        <span>${renderRichTextWithMath(flipped?card.back:card.front)}</span>
        <small>${flipped?'Вернуться к вопросу':'Нажмите, чтобы увидеть ответ'}</small>
      </button>
      ${flipped?`<p class="study-muted">Когда повторить эту карточку?</p>
        <div class="grade-grid">${cardIntervals(card).map(({label,time},i)=>`<button data-grade="${i}">${label}<small>${time}</small></button>`).join('')}</div>`:
        '<button class="btn btn-primary session-answer" data-flip>Показать ответ</button>'}
      <button class="section-link" data-skip>Пропустить без оценки</button>
      ${undoMarkup()}
    </section>`;
    get('[data-exit]').onclick=exit;
    bindUndo();
    get('.favorite').onclick=event=>{
      const keyboard=cardKeyboardActivation(event);
      card.favorite=!card.favorite;
      store.save(true,true);
      draw();
      if (keyboard) focusCardKeyboardControl(mount,'.favorite');
    };
    get('[data-shuffle]').onclick=event=>{
      const keyboard=cardKeyboardActivation(event);
      lastGrade=null;
      for(let i=queue.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [queue[i],queue[j]]=[queue[j],queue[i]];
      }
      const wasFlipped=flipped;
      flipped=false;
      draw(entry!==queue[0]?'advance':wasFlipped?'reveal':'steady');
      if (keyboard) focusCardKeyboardControl(mount,'[data-shuffle]');
    };
    mount.querySelectorAll('[data-flip]').forEach(btn=>btn.onclick=event=>{
      const keyboard=cardKeyboardActivation(event);
      flipped=!flipped;draw('reveal');
      if (keyboard) focusStage();
    });
    const advance=keyboard=>{
      queue.shift();flipped=false;draw('advance');
      mount.scrollIntoView({block:'start'});
      if (keyboard) focusStage();
    };
    get('[data-skip]').onclick=event=>{
      lastGrade=null;
      advance(cardKeyboardActivation(event));
    };
    mount.querySelectorAll('[data-grade]').forEach(btn=>btn.onclick=event=>{
      if (queue[0]!==entry || ended) return;
      const keyboard=cardKeyboardActivation(event);
      const before=reviewFields.map(key=>[key,Object.hasOwn(card,key),card[key]]);
      gradeCard(card,+btn.dataset.grade);
      lastGrade={entry,before,after:reviewFields.map(key=>card[key])};
      store.save(true,true);
      graded++;
      advance(keyboard);
    });
  };
  draw('enter');
  mount.scrollIntoView({block:'start'});
  if (focusOnStart) focusStage();
}
