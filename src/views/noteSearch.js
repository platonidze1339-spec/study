import { store } from '../store/db.js';
import { escapeHtml, openModal } from '../utils/helpers.js';

const NOTE_SEARCH_PAUSE = 65;
const NOTE_SEARCH_SLICE = 8;
const NOTE_SEARCH_SLICE_ROWS = 384;

function noteWords(value) {
  return foldedNoteWords(value).replace(/\s+/g, ' ').trim();
}

function foldedNoteWords(value) {
  return value.toLowerCase().replace(/ё/g, 'е');
}

function normalizedNoteSearchRow(row) {
  const text = String(row.text ?? '').replace(/\s+/g, ' ').trim();
  return {...row, text, key:foldedNoteWords(text)};
}

function noteSearchTopicCover(subject, topic) {
  return normalizedNoteSearchRow({subject,topic,path:subject.name+' · '+topic.module,text:topic.title,cover:true});
}

function* noteSearchSubjectRows(subject, outline, outlineId) {
  // Parse formatting in an inert template, without loading embedded media.
  let template;
  const plain = html => {
    if (!html) return '';
    const text=String(html);
    // Characters that can change under HTML tokenization still go through
    // the inert parser (tags, references and null characters).
    if(!/[<&\0]/.test(text)) return text;
    template ??= document.createElement('template');
    template.innerHTML = text.replace(/<(?:br|\/div|\/p)\b[^>]*>/gi, ' ');
    return template.content.textContent;
  };
  for (const topic of outline ? [outline] : subject.topics) {
    if (!outline) {
      yield noteSearchTopicCover(subject, topic);
      const label=subject.name+' · '+topic.title;
      for (const test of store.getTestsForTopic(subject.id,topic.id)) {
        yield normalizedNoteSearchRow({subject,topic,path:label+' · Тест',text:test.title || 'Тест',tab:'tests'});
      }
      for(const [cardIndex,card] of store.getFlashcards(topic.id).entries()) {
        yield normalizedNoteSearchRow({subject,topic,path:label+' · Карточка',text:card.front+' — '+card.back,tab:'cards',cardIndex});
      }
    }
    const notebooks=store.topicNotebooks(subject.id,topic.id);
    for(const [number,{id,note}] of notebooks.entries()) {
      if(outline && id!==(outlineId || topic.id)) continue;
      const path=[subject.shortName || subject.name,topic.title,...(notebooks.length>1?['Конспект '+(number+1)]:[])].join(' · ');
      for(const [index,b] of note.blocks.entries()) {
        if (outline && !['h1','h2'].includes(b.type)) continue;
        const cells = b.rows?.flat().map(c => plain(c?.html ?? c)).join(' ');
        const comments = outline ? '' : b.comments?.map(c => c.text).join(' ');
        const tree = b.nodes?.map(n => [n.name,n.dates,n.period,n.note].join(' ')).join(' ');
        const row = normalizedNoteSearchRow({subject,topic,path,
          text:[b.label,b.title,plain(b.html),b.latex,b.caption,cells,comments,tree].filter(Boolean).join(' '),
          index,type:b.type,notebookId:id,blockId:b.id,tab:'notes'});
        if (!row.text || (!outline && index === 0 && row.text === topic.title)) {
          // A series of blank blocks must yield to the same time budget.
          yield null;
          continue;
        }
        yield row;
      }
    }
  }
}

function* noteSearchCachedRows(subjects, cache) {
  for (const subject of subjects) {
    let entry = cache.get(subject.id);
    if (!entry) {
      entry = {rows:[], pending:noteSearchSubjectRows(subject)};
      cache.set(subject.id, entry);
    }
    // A canceled query stops scheduling work. Another query may reuse whatever
    // this subject already parsed, then resume at the next unindexed block.
    yield* entry.rows;
    while (entry.pending) {
      const row = entry.pending.next();
      if (row.done) { entry.pending = null; break; }
      if (row.value) entry.rows.push(row.value);
      yield row.value;
    }
  }
}

// Match every query word in a single result; never join text across note blocks.
function noteHit(key, term, words) {
  const exact = key.indexOf(term);
  if (exact >= 0) return {start:exact, length:term.length};
  if (words.length < 2) return null;
  let start = Infinity, length = 0;
  for (const word of words) {
    const at = key.indexOf(word);
    if (at < 0) return null;
    if (at < start || (at === start && word.length > length)) {
      start = at;
      length = word.length;
    }
  }
  return {start, length};
}

function noteSnippet(text, key, start, length) {
  if (start < 0 || !length) return escapeHtml(text);
  let end = start + length;
  // A few Unicode uppercase letters expand during case folding. Map the
  // match back to the original display positions only on those rare rows.
  if (text.length !== key.length) {
    const foldedStart = start;
    let source = 0, folded = 0;
    for (const char of text) {
      const next = folded + char.toLowerCase().length;
      if (folded <= foldedStart && foldedStart < next) start = source;
      source += char.length;
      folded = next;
      if (folded >= end) { end = source; break; }
    }
  }
  const from = Math.max(0, start - 42);
  return (from ? '…' : '') + escapeHtml(text.slice(from, start)) +
    '<mark>' + escapeHtml(text.slice(start, end)) + '</mark>' +
    escapeHtml(text.slice(end, end + 80)) + (end + 80 < text.length ? '…' : '');
}

export function openNoteSearch(nav, scope = null, outline = null, jump = null, outlineId = null, onResult = null) {
  const {state, workspace, mode} = store;
  const scopeCurrent = () => store.state === state && store.workspace === workspace && store.mode === mode;
  const subjects = store.getSubjects();
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div class="study-heading"><h3>${outline ? 'План конспекта' : 'Поиск по материалам'}</h3>
        <button class="btn btn-soft btn-sm" id="search-close">Готово</button></div>
      <input class="ege-input" id="note-query" type="search" aria-label="Поиск" title="Слова можно вводить в любом порядке" placeholder="${outline ? 'Найти заголовок' : 'Темы, конспекты, тесты, карточки'}">
      ${outline ? '' : `<select id="search-subject" class="ege-input" aria-label="Где искать">
        <option value="">Все предметы</option>
        ${subjects.map(s => `<option value="${escapeHtml(s.id)}" ${scope?.id === s.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
      </select>`}
      <p class="study-muted" id="search-info" role="status"></p>
      <div class="study-list" id="note-matches" aria-busy="false"></div>`;
    const input = sheet.querySelector('#note-query');
    const filter = sheet.querySelector('#search-subject');
    const list = sheet.querySelector('#note-matches');
    const info = sheet.querySelector('#search-info');
    const dialog = sheet.closest('dialog');
    const cache = new Map();
    let pending = null, sliceTask = null, generation = 0, cachedChange = store.change;
    const connected = () => sheet.isConnected && dialog.open;
    const busy = value => list.setAttribute('aria-busy',String(value));
    const cancel = () => {
      if (pending !== null) clearTimeout(pending);
      sliceTask?.abort();
      pending = sliceTask = null;
      return ++generation;
    };
    const stopSearch = () => { cancel(); cache.clear(); };
    const closeSearch = () => { stopSearch(); close(); };
    dialog.addEventListener('close', stopSearch, {once:true});

    function refresh() {
      const run = cancel(), change = store.change;
      list.replaceChildren();
      list.scrollTop = 0;
      busy(false);
      if (!scopeCurrent()) {
        info.textContent = 'Курс изменился. Откройте поиск заново.';
        return;
      }
      if (cachedChange !== change) {
        cache.clear();
        cachedChange = change;
      }
      // A subject becomes unavailable as soon as it is hidden. Re-check the
      // visible list for each search after an in-place plan change.
      const currentSubjects = store.getSubjects();
      const selected = filter?.value ? currentSubjects.filter(s => s.id === filter.value) : currentSubjects;
      const term = noteWords(input.value);
      const words = [...new Set(term.split(' '))];
      const hits = [];
      const collect = row => {
        if (!row) return;
        const match = noteHit(row.key, term, words);
        if (match) hits.push({row, ...match});
      };

      const finish = () => {
        busy(false);
        info.textContent = hits.length ? `Найдено · ${hits.length}` : term ? 'Совпадений нет'
          : outline ? 'Добавьте заголовок кнопкой «Раздел» на панели.' : 'Здесь пока нет материалов.';
        let offset = 0;
        const more = () => {
          if (run !== generation || !connected()) return;
          const part = hits.slice(offset, offset + 50);
          for (const {row, start, length} of part) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'note-result' + (outline && row.type === 'h2' ? ' note-section' : '');
            btn.innerHTML = (outline ? '' : `<small>${escapeHtml(row.path)}</small>`) +
              `<span>${noteSnippet(row.text, row.key, start, length)}</span>`;
            btn.onclick = event => {
              if (run !== generation || !connected()) return;
              if (!scopeCurrent() || change !== store.change) return refresh();
              if (!store.getSubject(row.subject.id)?.topics.some(t => t.id === row.topic.id)) return refresh();
              const keyboard = !!(event?.isTrusted && !event.pointerType &&
                event.detail === 0 && event.currentTarget === document.activeElement);
              let {index, notebookId} = row;
              let tab = row.tab || 'notes', available;
              if (row.cover || notebookId) {
                available = store.topicNotebooks(row.subject.id,row.topic.id);
                if (row.cover) {
                  tab = available.length ? 'notes' : 'plan';
                  if (available.length === 1) { notebookId = available[0].id; index = 0; }
                } else {
                  const notebook = available.find(item => item.id === notebookId);
                  if (!notebook) return refresh();
                  const blocks = notebook.note.blocks;
                  if (row.blockId && blocks[index]?.id !== row.blockId) {
                    index = blocks.findIndex(block => block.id === row.blockId);
                    if (index < 0) return refresh();
                  }
                }
              }
              closeSearch();
              if (jump) return jump(index,{keyboard});
              if (onResult?.({...row, tab, index, notebookId},{keyboard})) return;
              const opts={noteIndex:index,cardIndex:row.cardIndex};
              if (notebookId && (available.length>1 || notebookId!==row.topic.id)) {
                opts.noteId=notebookId;opts.noteTopicId=row.topic.id;
              }
              if (row.blockId) {
                opts.noteBlockId=row.blockId;opts.noteTopicId=row.topic.id;
                if (keyboard) opts.noteJumpKeyboard=true;
              }
              store.setActiveTopic(row.subject.id, row.topic.id, true);
              nav.openSubject(row.subject.id, tab, opts);
            };
            list.append(btn);
          }
          offset += part.length;
          if (offset < hits.length) {
            const next = document.createElement('button');
            next.type = 'button';
            next.className = 'btn btn-soft-blue';
            next.textContent = 'Ещё результаты';
            next.onclick = () => { next.remove(); more(); };
            list.append(next);
          }
        };
        more();
      };

      if (outline) {
        for (const row of noteSearchSubjectRows(scope, outline, outlineId)) collect(row);
        finish();
      } else if (!term) {
        // The default result list needs titles only, not a notebook/test scan.
        for (const subject of selected) for (const topic of subject.topics) collect(noteSearchTopicCover(subject,topic));
        finish();
      } else {
        const rows = noteSearchCachedRows(selected, cache);
        busy(true);
        info.textContent = 'Ищем по материалам…';
        const step = () => {
          pending = null;
          if (run !== generation || !connected()) return;
          if (!scopeCurrent() || change !== store.change) return refresh();
          const until = performance.now() + NOTE_SEARCH_SLICE;
          for (let count = 0; count < NOTE_SEARCH_SLICE_ROWS; count++) {
            const next = rows.next();
            if (next.done) return finish();
            collect(next.value);
            if (performance.now() >= until) break;
          }
          // Keep the 8 ms slice limit but avoid the nested timer clamp when
          // the browser offers cooperative, cancelable task scheduling.
          if (typeof globalThis.scheduler?.postTask === 'function' && typeof globalThis.AbortController === 'function') {
            const task = new AbortController();
            sliceTask = task;
            globalThis.scheduler.postTask(() => {
              if (sliceTask === task) sliceTask = null;
              step();
            }, {priority:'user-visible', signal:task.signal}).catch(error => {
              if (task.signal.aborted || run !== generation || !connected()) return;
              busy(false);
              info.textContent = 'Не удалось выполнить поиск. Попробуйте ещё раз.';
              console.error(error);
            });
          } else {
            pending = setTimeout(step,0);
          }
        };
        pending = setTimeout(step,NOTE_SEARCH_PAUSE);
      }
    }
    sheet.querySelector('#search-close').onclick = closeSearch;
    input.oninput = refresh;
    if (filter) filter.onchange = refresh;
    if (!outline) input.focus({preventScroll:true});
    refresh();
  });
}
