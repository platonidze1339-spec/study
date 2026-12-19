import { store } from '../store/db.js';
import { escapeHtml, openModal } from '../utils/helpers.js';

function noteWords(value) {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
}

function indexNotes(subjects, outline) {
  // Parse formatting in an inert template, without loading embedded media.
  const template = document.createElement('template');
  const plain = html => {
    if (!html) return '';
    template.innerHTML = String(html).replace(/<(?:br|\/div|\/p)\b[^>]*>/gi, ' ');
    return template.content.textContent;
  };
  const rows = [];
  for (const subject of subjects) {
    for (const topic of subject.topics) {
      if (outline && outline.id !== topic.id) continue;
      const note = store.getTopicNote(topic.id);
      if (!outline) {
        const label=subject.name+' · '+topic.title;
        rows.push({subject,topic,path:subject.name+' · '+topic.module,text:topic.title,index:0,tab:note?'notes':'plan',cover:true});
        for (const test of store.getTestsForTopic(subject.id,topic.id)) {
          rows.push({subject,topic,path:label+' · Тест',text:test.title || 'Тест',tab:'tests'});
        }
        for(const [cardIndex,card] of store.getFlashcards(topic.id).entries()) {
          rows.push({subject,topic,path:label+' · Карточка',text:card.front+' — '+card.back,tab:'cards',cardIndex});
        }
      }
      if (!note) continue;
      const path = [subject.shortName || subject.name, topic.title].join(' · ');
      note.blocks.forEach((b,index) => {
        if (outline && !['h1','h2'].includes(b.type)) return;
        const cells = b.rows?.flat().map(c => plain(c?.html ?? c)).join(' ');
        const comments = outline ? '' : b.comments?.map(c => c.text).join(' ');
        const tree = b.nodes?.map(n => [n.name,n.dates,n.period,n.note].join(' ')).join(' ');
        const text = [b.label, b.title, plain(b.html), b.latex, b.caption, cells, comments, tree]
          .filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (!text || (!outline && index === 0 && text === topic.title)) return;
        rows.push({subject, topic, path, text, index, type:b.type});
      });
    }
  }
  return rows.map(row => ({...row, key:noteWords(row.text)}));
}

function noteSnippet(text, start, length) {
  if (start < 0 || !length) return escapeHtml(text);
  const from = Math.max(0, start - 42);
  const end = start + length;
  return (from ? '…' : '') + escapeHtml(text.slice(from, start)) +
    '<mark>' + escapeHtml(text.slice(start, end)) + '</mark>' +
    escapeHtml(text.slice(end, end + 80)) + (end + 80 < text.length ? '…' : '');
}

export function openNoteSearch(nav, scope = null, outline = null, jump = null) {
  const subjects = store.getSubjects();
  const rows = indexNotes(outline ? [scope] : subjects, outline);
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div class="study-heading"><h3>${outline ? 'План конспекта' : 'Поиск по материалам'}</h3>
        <button class="btn btn-soft btn-sm" id="search-close">Готово</button></div>
      <input class="ege-input" id="note-query" type="search" aria-label="Поиск" placeholder="${outline ? 'Найти заголовок' : 'Темы, конспекты, тесты, карточки'}">
      ${outline ? '' : `<select id="search-subject" class="ege-input" aria-label="Где искать">
        <option value="">Все предметы</option>
        ${subjects.map(s => `<option value="${escapeHtml(s.id)}" ${scope === s ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
      </select>`}
      <p class="study-muted" id="search-info" role="status"></p>
      <div class="study-list" id="note-matches"></div>`;
    const input = sheet.querySelector('#note-query');
    const filter = sheet.querySelector('#search-subject');
    const list = sheet.querySelector('#note-matches');
    const info = sheet.querySelector('#search-info');
    const refresh = () => {
      const term = noteWords(input.value);
      const hits = rows.filter(r => (!filter?.value || filter.value === r.subject.id) &&
        (term ? r.key.includes(term) : outline || r.cover));
      info.textContent = hits.length ? `Найдено · ${hits.length}` : term ? 'Совпадений нет'
        : outline ? 'Добавьте заголовок кнопкой «Раздел» на панели.' : 'Здесь пока нет материалов.';
      list.replaceChildren();
      let offset = 0;
      const more = () => {
        const part = hits.slice(offset, offset + 50);
        for (const row of part) {
          const btn = document.createElement('button');
          btn.className = 'note-result' + (outline && row.type === 'h2' ? ' note-section' : '');
          btn.innerHTML = (outline ? '' : `<small>${escapeHtml(row.path)}</small>`) +
            `<span>${noteSnippet(row.text, row.key.indexOf(term), term.length)}</span>`;
          btn.onclick = () => {
            close();
            if (jump) return jump(row.index);
            store.setActiveTopic(row.subject.id, row.topic.id, true);
            nav.openSubject(row.subject.id, row.tab || 'notes', {noteIndex:row.index,cardIndex:row.cardIndex});
          };
          list.append(btn);
        }
        offset += part.length;
        if (offset < hits.length) {
          const next = document.createElement('button');
          next.className = 'btn btn-soft-blue';
          next.textContent = 'Ещё результаты';
          next.onclick = () => { next.remove(); more(); };
          list.append(next);
        }
      };
      more();
      list.scrollTop = 0;
    };
    sheet.querySelector('#search-close').onclick = close;
    input.oninput = refresh;
    if (filter) filter.onchange = refresh;
    refresh();
    if (!outline) input.focus({preventScroll:true});
  });
}
