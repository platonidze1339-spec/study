import { store } from '../store/db.js';
import { updateNoteViewport } from './noteViewport.js';
import { openNoteSearch } from './noteSearch.js';
import { ICONS, escapeHtml, openModal, showToast, uid } from '../utils/helpers.js';
import { latexToMathML } from '../utils/math.js';
import {
  parseAiJsonLenient,
  salvageObjectsFromBrokenArray
} from '../utils/aiJsonParser.js';

const PARAGRAPH_HIGHLIGHTS = [
  { key: '', label: 'Обычный', badge: '', dot: '#D1D1D6' },
  { key: 'amber', label: 'Определение', badge: 'Определение', dot: '#F59E0B' },
  { key: 'blue', label: 'Правило / Формула', badge: 'Правило', dot: '#007AFF' },
  { key: 'rose', label: 'Важно / Ловушка', badge: 'Важно', dot: '#FF3B30' },
  { key: 'green', label: 'Пример / Аргумент', badge: 'Пример', dot: '#34C759' },
  { key: 'gray', label: 'Врезка', badge: 'Заметка', dot: '#8E8E93' }
];

const FORMULA_SNIPPETS = [
  { label: 'Дробь', tex: '\\frac{a}{b}' },
  { label: 'Корень', tex: '\\sqrt{x}' },
  { label: 'Степень', tex: 'x^{2}' },
  { label: 'Система', tex: '\\begin{cases} x + y = 1 \\\\ x - y = 0 \\end{cases}' },
  { label: 'Триг / π', tex: '\\pm\\frac{\\pi}{3} + 2\\pi k, \\; k \\in \\mathbb{Z}' },
  { label: 'Логарифм', tex: '\\log_{2}(x + 1) \\ge 3' }
];

const NOTE_BLOCK_TOOLS = [
  ['h2', 'Раздел', 'H₂'],
  ['p', 'Абзац', '¶'],
  ['check', 'Чек-лист', ICONS.check],
  ['spoiler', 'Спойлер', ICONS.layers],
  ['formula', 'Формула', '∑']
];

export function renderTopicNotesEditor(mount, subject, topic, nav, noteIndex) {
  let note = store.getTopicNote(topic.id);
  let activeBlockId = note?.blocks?.[0]?.id || null;
  let activeCellCoords = null;
  let editingFormulaId = null;

  const copyAiNotePrompt = () => {
    const promptText = buildAiNotePrompt(subject, topic);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promptText).then(() => {
        showToast('Промпт ИИ для конспекта скопирован');
      });
    } else {
      openPromptReadonlyModal('Промпт ИИ для конспекта', promptText);
    }
  };

  const openPasteAiNote = (appendDefault = false) => {
    openPasteAiNoteModal(subject, topic, appendDefault);
  };

  if (!note) {
    mount.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon" style="background:${subject.softBg}; color:${subject.color};">
          ${ICONS.pen}
        </div>
        <div style="font-size:17px; font-weight:650;">Чистый конспект по теме</div>
        <p style="margin:0; font-size:14px; color:var(--text-secondary); max-width:450px;">
          Тема «${escapeHtml(topic.title)}» пока пуста. Начните вручную (с таблицами, спойлерами, картинками и формулами) или сгенерируйте конспект по тексту учебника через ИИ.
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:8px;">
          <button class="btn btn-primary btn-sm" id="btn-init-note">Начать конспект</button>
          <button class="btn btn-soft btn-sm" id="empty-note-search">Поиск в конспектах</button>
          <button class="btn btn-soft-blue btn-sm" id="btn-ai-note-prompt">Промпт для ИИ</button>
          <button class="btn btn-soft btn-sm" id="btn-ai-note-paste">+ Вставить код конспекта</button>
        </div>
      </div>
    `;

    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelector('#btn-init-note').onclick = () => {
      store.ensureTopicNote(topic.id, topic.title);
      renderTopicNotesEditor(mount, subject, topic, nav);
    };
    mount.querySelector('#empty-note-search').onclick = () => openNoteSearch(nav);
    mount.querySelector('#btn-ai-note-prompt').onclick = copyAiNotePrompt;
    mount.querySelector('#btn-ai-note-paste').onclick = () => openPasteAiNote(false);
    return;
  }

  let blocks = structuredClone(note.blocks || []);

  const persistSilent = () => {
    store.saveTopicNoteBlocks(topic.id, blocks, true);
  };

  const insertImageFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      showToast('Сжатие и сохранение в IndexedDB...');
      const mediaId = await store.saveImageFromFile(file);
      const imgBlock = {
        id: uid('imgb'),
        type: 'image',
        mediaId,
        caption: ''
      };
      const curIdx = blocks.findIndex((b) => b.id === activeBlockId);
      if (curIdx >= 0) blocks.splice(curIdx + 1, 0, imgBlock);
      else blocks.push(imgBlock);
      activeBlockId = imgBlock.id;
      persistSilent();
      redraw();
      showToast('Изображение сохранено в IndexedDB');
    } catch (err) {
      showToast(`Ошибка загрузки: ${err.message}`);
    }
  };

  const redraw = (focusBlockId = null) => {
    const scrollPositions = Array.from(mount.querySelectorAll('.editor-toolbar, .toolbar-row'),
      bar => [bar.scrollLeft, bar.scrollTop]);
    mount.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
        <span style="font-size:12.5px; color:var(--text-secondary);">
          Поддерживается вставка скриншотов/карт из буфера (Ctrl+V / Вставить) прямо в конспект
        </span>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-soft btn-sm" id="btn-top-ai-prompt">
            <span style="width:14px;height:14px;display:inline-flex;">${ICONS.copy}</span>
            <span>Промпт ИИ</span>
          </button>
          <button type="button" class="btn btn-soft-blue btn-sm" id="btn-top-ai-paste">
            <span style="width:14px;height:14px;display:inline-flex;">${ICONS.code}</span>
            <span>+ Код ИИ</span>
          </button>
        </div>
      </div>

      <div class="editor-shell${store.sideNoteTools ? ' editor-side' : ''}" id="editor-paste-zone">
        <div class="editor-toolbar" role="group" aria-label="Инструменты конспекта">
          <div class="toolbar-row">
            <button type="button" class="tool-btn note-tool" id="note-outline" aria-label="План конспекта">
              <span class="rail-symbol" aria-hidden="true">${ICONS.layers}</span>
              <span>План<span class="toolbar-full-label"> конспекта</span></span>
            </button>
            <button type="button" class="tool-btn note-tool" id="note-search" aria-label="Поиск в конспектах">Поиск</button>
            <span class="tool-divider"></span>
            ${NOTE_BLOCK_TOOLS.map(([type, label, icon]) => `
              <button type="button" class="tool-btn" data-add-block="${type}" aria-label="Добавить блок «${label}»">
                <span class="rail-symbol" aria-hidden="true">${icon}</span>
                <span><span class="toolbar-plus">+ </span>${label}</span>
              </button>`).join('')}
            <button type="button" class="tool-btn" data-add-block="table">
              <span style="width:13px;height:13px;display:inline-flex;">${ICONS.table}</span>
              <span>Таблица</span>
            </button>
            <label class="tool-btn" style="cursor:pointer;" title="Добавить карту, чертёж или схему в IndexedDB">
              <span style="width:14px;height:14px;display:inline-flex;">${ICONS.image}</span>
              <span>Фото</span>
              <input type="file" id="note-img-input" accept="image/*" style="display:none;" />
            </label>

            <span class="tool-divider"></span>

            <button type="button" class="tool-btn" data-cmd="bold" title="Жирный"><b>B</b></button>
            <button type="button" class="tool-btn" data-cmd="italic" title="Курсив"><i>I</i></button>
            <button type="button" class="tool-btn" data-cmd="underline" title="Подчёркнутый"><u>U</u></button>

            <span class="tool-divider"></span>

            <button type="button" class="tool-btn" data-inline-hl="inline-marker-yellow" title="Выделить выбранные слова жёлтым">
              <span class="callout-dot" style="background:#FACC15;"></span>
            </button>
            <button type="button" class="tool-btn" data-inline-hl="inline-marker-blue" title="Выделить выбранные слова голубым">
              <span class="callout-dot" style="background:#60A5FA;"></span>
            </button>
            <button type="button" class="tool-btn" data-inline-hl="inline-marker-pink" title="Выделить выбранные слова розовым">
              <span class="callout-dot" style="background:#F472B6;"></span>
            </button>
          </div>

          <!-- Row 2: Whole-Paragraph Highlighting -->
          <div class="toolbar-row">
            <span class="toolbar-heading">
              Абзац<span> целиком</span>
            </span>
            ${PARAGRAPH_HIGHLIGHTS.map(
              (hl) => `
              <button type="button" class="tool-btn" data-para-hl="${hl.key}" data-para-badge="${hl.badge}" title="${hl.label}" aria-label="Абзац — ${hl.label}">
                <span class="callout-dot" style="background:${hl.dot};"></span>
                <span class="toolbar-full-label">${hl.label}</span>
                <span class="rail-label">${hl.key === 'amber' ? 'Термин' : hl.label.split(' / ')[0]}</span>
              </button>
            `
            ).join('')}
          </div>
        </div>

        <!-- Blocks Canvas -->
        <div class="editor-blocks" id="editor-canvas">
          ${blocks.map((b) => renderBlockHtml(b, editingFormulaId)).join('')}
        </div>

        <div class="editor-footer">
          <span>IndexedDB автосохранение · Блоков: ${blocks.length}</span>
          <button type="button" style="color:var(--ios-red); font-size:12.5px; font-weight:500;" id="btn-clear-note">Очистить конспект темы</button>
        </div>
      </div>
    `;

    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelectorAll('.editor-toolbar, .toolbar-row').forEach((bar, i) => {
      if (scrollPositions[i]) bar.scrollTo(...scrollPositions[i]);
    });
    bindEditorEvents(focusBlockId);
  };

  function bindEditorEvents(focusBlockId) {
    mount.querySelector('#note-outline').onclick = () => openNoteSearch(nav, subject, topic, jumpToBlock);
    mount.querySelector('#note-search').onclick = () => openNoteSearch(nav);
    mount.querySelector('#btn-top-ai-prompt').onclick = copyAiNotePrompt;
    mount.querySelector('#btn-top-ai-paste').onclick = () => openPasteAiNote(true);

    mount.querySelector('#note-img-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) insertImageFile(file);
    });

    // Clipboard image paste anywhere inside editor
    mount.querySelector('#editor-paste-zone')?.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) insertImageFile(file);
          return;
        }
      }
    });

    mount.querySelectorAll('button.tool-btn').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') e.preventDefault();
      });
      btn.addEventListener('mousedown', (e) => e.preventDefault());
    });

    mount.querySelectorAll('[data-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.execCommand(btn.getAttribute('data-cmd'), false, null);
        syncActiveDomContent();
      });
    });

    mount.querySelectorAll('[data-inline-hl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cls = btn.getAttribute('data-inline-hl');
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          showToast('Выделите слово в тексте (для целого абзаца используйте кнопки ниже)');
          return;
        }
        document.execCommand(
          'insertHTML',
          false,
          `<span class="${cls}">${escapeHtml(sel.toString())}</span>`
        );
        syncActiveDomContent();
      });
    });

    mount.querySelectorAll('[data-para-hl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = activeBlockId || blocks.find((b) => b.type === 'p' || b.type === 'h2')?.id;
        const blk = blocks.find((b) => b.id === targetId);
        if (!blk || ['table', 'formula', 'image', 'spoiler'].includes(blk.type)) {
          showToast('Поставьте курсор в обычный текстовый абзац для выделения');
          return;
        }
        syncActiveDomContent();
        blk.highlight = btn.getAttribute('data-para-hl');
        blk.label = btn.getAttribute('data-para-badge');
        persistSilent();
        redraw(blk.id);
      });
    });

    // Add blocks (h2, p, check, spoiler, formula, table)
    mount.querySelectorAll('[data-add-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const btype = btn.getAttribute('data-add-block');
        let newBlk;
        if (btype === 'table') {
          newBlk = createDefaultTableBlock();
        } else if (btype === 'check') {
          newBlk = { id: uid('blk'), type: 'check', checked: false, html: '' };
        } else if (btype === 'spoiler') {
          newBlk = {
            id: uid('sp'),
            type: 'spoiler',
            open: true,
            title: 'Вопрос или термин для самопроверки',
            html: ''
          };
        } else if (btype === 'formula') {
          const fid = uid('frm');
          newBlk = { id: fid, type: 'formula', latex: '\\frac{a}{b} = c' };
          editingFormulaId = fid;
        } else {
          newBlk = { id: uid('blk'), type: btype, highlight: '', label: '', html: '' };
        }

        const curIdx = blocks.findIndex((b) => b.id === activeBlockId);
        if (curIdx >= 0) blocks.splice(curIdx + 1, 0, newBlk);
        else blocks.push(newBlk);

        activeBlockId = newBlk.id;
        persistSilent();
        redraw(newBlk.id);
      });
    });

    // Editable text blocks
    mount.querySelectorAll('.note-editable').forEach((ed) => {
      const bid = ed.getAttribute('data-bid');
      const field = ed.getAttribute('data-field') || 'html';

      ed.addEventListener('focus', () => {
        activeBlockId = bid;
        activeCellCoords = null;
      });

      ed.addEventListener('input', () => {
        const blk = blocks.find((b) => b.id === bid);
        if (!blk) return;
        if (field === 'title' || field === 'caption') {
          blk[field] = ed.textContent;
        } else {
          blk.html = ed.innerHTML;
        }
        persistSilent();
      });

      ed.addEventListener('keydown', (e) => {
        if (field !== 'html') return;
        const curBlk = blocks.find((b) => b.id === bid);
        if (curBlk?.type === 'spoiler') return; // Allow multiline inside spoiler body

        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          syncActiveDomContent();
          const curIdx = blocks.findIndex((b) => b.id === bid);
          const nextType = curBlk?.type === 'check' ? 'check' : 'p';
          const created = {
            id: uid('blk'),
            type: nextType,
            checked: false,
            highlight: '',
            label: '',
            html: ''
          };
          blocks.splice(curIdx + 1, 0, created);
          activeBlockId = created.id;
          persistSilent();
          redraw(created.id);
        } else if (e.key === 'Backspace' && ed.textContent.trim() === '' && blocks.length > 1) {
          const curIdx = blocks.findIndex((b) => b.id === bid);
          if (curIdx > 0) {
            e.preventDefault();
            const prevId = blocks[curIdx - 1].id;
            blocks.splice(curIdx, 1);
            activeBlockId = prevId;
            persistSilent();
            redraw(prevId);
          }
        }
      });
    });

    // Spoiler toggle open/collapse
    mount.querySelectorAll('[data-toggle-spoiler]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const bid = btn.getAttribute('data-toggle-spoiler');
        const blk = blocks.find((b) => b.id === bid);
        if (blk) {
          blk.open = !blk.open;
          persistSilent();
          redraw();
        }
      });
    });

    // Formula edit/done/input/snippets
    mount.querySelectorAll('[data-edit-formula]').forEach((el) => {
      el.addEventListener('click', () => {
        syncActiveDomContent();
        editingFormulaId = el.getAttribute('data-edit-formula');
        activeBlockId = editingFormulaId;
        redraw();
      });
    });

    mount.querySelectorAll('[data-close-formula]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        editingFormulaId = null;
        persistSilent();
        redraw();
      });
    });

    mount.querySelectorAll('[data-formula-input]').forEach((inp) => {
      const bid = inp.getAttribute('data-formula-input');
      inp.addEventListener('input', () => {
        const blk = blocks.find((b) => b.id === bid);
        if (blk) {
          blk.latex = inp.value;
          const prev = mount.querySelector(`[data-formula-preview="${bid}"]`);
          if (prev) prev.innerHTML = latexToMathML(blk.latex, true);
          persistSilent();
        }
      });
    });

    mount.querySelectorAll('[data-insert-tex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.getAttribute('data-target-fid');
        const tex = btn.getAttribute('data-insert-tex');
        const inp = mount.querySelector(`[data-formula-input="${bid}"]`);
        const blk = blocks.find((b) => b.id === bid);
        if (inp && blk) {
          inp.value = inp.value ? `${inp.value} ${tex}` : tex;
          blk.latex = inp.value;
          const prev = mount.querySelector(`[data-formula-preview="${bid}"]`);
          if (prev) prev.innerHTML = latexToMathML(blk.latex, true);
          persistSilent();
          inp.focus();
        }
      });
    });

    // Checklist toggle
    mount.querySelectorAll('[data-toggle-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const bid = btn.getAttribute('data-toggle-check');
        const blk = blocks.find((b) => b.id === bid);
        if (blk) {
          blk.checked = !blk.checked;
          persistSilent();
          redraw();
        }
      });
    });

    // Delete block
    mount.querySelectorAll('[data-del-block]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (blocks.length <= 1) {
          showToast('В конспекте должен остаться хотя бы один блок');
          return;
        }
        syncActiveDomContent();
        const bid = btn.getAttribute('data-del-block');
        blocks = blocks.filter((b) => b.id !== bid);
        persistSilent();
        redraw();
      });
    });

    // Table interactions
    mount.querySelectorAll('.cell-editable').forEach((cellEl) => {
      const bid = cellEl.getAttribute('data-tbid');
      const r = Number(cellEl.getAttribute('data-r'));
      const c = Number(cellEl.getAttribute('data-c'));

      cellEl.addEventListener('focus', () => {
        activeBlockId = bid;
        activeCellCoords = { blockId: bid, r, c };
      });

      cellEl.addEventListener('input', () => {
        const tbl = blocks.find((b) => b.id === bid);
        if (tbl?.rows?.[r]?.[c]) {
          tbl.rows[r][c].html = cellEl.innerHTML;
          persistSilent();
        }
      });
    });

    mount.querySelectorAll('[data-tbl-action]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        syncActiveDomContent();
        const bid = btn.getAttribute('data-tbid');
        const action = btn.getAttribute('data-tbl-action');
        const tbl = blocks.find((b) => b.id === bid);
        if (!tbl) return;

        const cols = tbl.rows[0]?.length || 2;
        if (action === 'add-row') {
          tbl.rows.push(Array.from({ length: cols }, () => ({ html: '', tint: '' })));
        } else if (action === 'del-row') {
          if (tbl.rows.length > 2) tbl.rows.pop();
        } else if (action === 'add-col') {
          tbl.rows.forEach((row, idx) =>
            row.push({ html: idx === 0 && tbl.hasHeader ? 'Столбец' : '', tint: '' })
          );
        } else if (action === 'del-col') {
          if (cols > 2) tbl.rows.forEach((row) => row.pop());
        } else if (action === 'toggle-header') {
          tbl.hasHeader = !tbl.hasHeader;
        } else if (action === 'toggle-firstcol') {
          tbl.firstColAccent = !tbl.firstColAccent;
        } else if (action.startsWith('tint:')) {
          const tint = action.split(':')[1];
          if (activeCellCoords && activeCellCoords.blockId === bid) {
            const { r, c } = activeCellCoords;
            if (tbl.rows[r]?.[c]) tbl.rows[r][c].tint = tint;
          } else {
            showToast('Поставьте курсор в ячейку таблицы, которую нужно окрасить');
            return;
          }
        }
        persistSilent();
        redraw();
      });
    });

    mount.querySelector('#btn-clear-note')?.addEventListener('click', () => {
      store.clearTopicNote(topic.id);
      showToast('Конспект темы очищен');
    });

    if (focusBlockId) {
      const targetEl =
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"][data-field="html"]`) ||
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"]`) ||
        mount.querySelector(`[data-formula-input="${focusBlockId}"]`);
      if (targetEl) {
        targetEl.focus();
        if (targetEl.isContentEditable) placeCaretAtEnd(targetEl);
      }
    }
  }

  function syncActiveDomContent() {
    mount.querySelectorAll('.note-editable').forEach((ed) => {
      const bid = ed.getAttribute('data-bid');
      const field = ed.getAttribute('data-field') || 'html';
      const blk = blocks.find((b) => b.id === bid);
      if (!blk) return;
      if (field === 'title' || field === 'caption') blk[field] = ed.textContent;
      else blk.html = ed.innerHTML;
    });
    mount.querySelectorAll('.cell-editable').forEach((ce) => {
      const bid = ce.getAttribute('data-tbid');
      const r = Number(ce.getAttribute('data-r'));
      const c = Number(ce.getAttribute('data-c'));
      const tbl = blocks.find((b) => b.id === bid);
      if (tbl?.rows?.[r]?.[c]) tbl.rows[r][c].html = ce.innerHTML;
    });
  }

  function jumpToBlock(index) {
    const block = blocks[index];
    if (!block) return;
    activeBlockId = block.id;
    if (block.type === 'spoiler' && !block.open) {
      block.open = true;
      redraw();
    }
    requestAnimationFrame(() => {
      if (!mount.isConnected) return;
      const target = mount.querySelector('#editor-canvas')?.children[index];
      if (!target) return;
      const tools = mount.querySelector('.editor-toolbar');
      const top = mount.closest('#view-root').querySelector('.ios-topbar').getBoundingClientRect().bottom;
      const inset = top + (tools.closest('.editor-side') ? 0 : tools.offsetHeight) + 12;
      window.scrollBy({top:target.getBoundingClientRect().top - inset, behavior:'instant'});
      target.classList.add('note-hit');
      setTimeout(() => target.classList.remove('note-hit'), 1800);
    });
  }

  redraw();
  if (Number.isInteger(noteIndex)) jumpToBlock(noteIndex);
}

function renderBlockHtml(b, editingFormulaId) {
  if (b.type === 'table') return renderAdvancedTableHtml(b);
  if (b.type === 'spoiler') return renderSpoilerBlockHtml(b);
  if (b.type === 'formula') return renderFormulaBlockHtml(b, editingFormulaId === b.id);
  if (b.type === 'image') return renderImageBlockHtml(b);

  const hlClass = b.highlight ? `hl-${b.highlight}` : '';
  const placeholder =
    b.type === 'h1'
      ? 'Заголовок конспекта...'
      : b.type === 'h2'
        ? 'Подзаголовок раздела...'
        : b.type === 'check'
          ? 'Пункт для проверки...'
          : 'Введите текст конспекта...';

  if (b.type === 'check') {
    return `
      <div class="note-block ${hlClass}" data-btype="check">
        <div class="checklist-row ${b.checked ? 'is-checked' : ''}">
          <button type="button" class="checklist-circle ${b.checked ? 'checked' : ''}" data-toggle-check="${b.id}">
            <span style="width:12px;height:12px;display:inline-flex;">${b.checked ? ICONS.check : ''}</span>
          </button>
          <div class="note-editable" style="flex:1;" contenteditable="true" data-bid="${b.id}" data-field="html" data-placeholder="${placeholder}">${b.html || ''}</div>
          <button type="button" style="opacity:0.35; padding:3px;" data-del-block="${b.id}" title="Удалить блок">✕</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="note-block ${hlClass}" data-btype="${b.type || 'p'}">
      ${
        b.highlight && b.label
          ? `<div style="display:flex; align-items:center; justify-content:space-between;">
              <span class="callout-badge-label">${escapeHtml(b.label)}</span>
              <button type="button" style="opacity:0.35; font-size:12px;" data-del-block="${b.id}" title="Удалить блок">✕</button>
            </div>`
          : ''
      }
      <div style="display:flex; align-items:flex-start; gap:8px;">
        <div class="note-editable" style="flex:1;" contenteditable="true" data-bid="${b.id}" data-field="html" data-placeholder="${placeholder}">${b.html || ''}</div>
        ${
          !(b.highlight && b.label) && b.type !== 'h1'
            ? `<button type="button" style="opacity:0.28; font-size:12px; padding:4px;" data-del-block="${b.id}" title="Удалить блок">✕</button>`
            : ''
        }
      </div>
    </div>
  `;
}

function renderSpoilerBlockHtml(b) {
  return `
    <div class="note-block spoiler-block ${b.open ? 'is-open' : ''}" data-btype="spoiler">
      <div class="spoiler-header">
        <button type="button" class="spoiler-toggle-btn" data-toggle-spoiler="${b.id}" title="${b.open ? 'Скрыть ответ' : 'Раскрыть ответ'}">
          <span style="display:inline-block; transform:rotate(${b.open ? '90deg' : '0deg'}); transition:transform 0.16s ease;">▸</span>
        </button>
        <div class="note-editable spoiler-title" contenteditable="true" data-bid="${b.id}" data-field="title" data-placeholder="Вопрос / термин под спойлером...">${escapeHtml(b.title || '')}</div>
        <button type="button" class="micro-tag" data-toggle-spoiler="${b.id}" style="cursor:pointer;">
          ${b.open ? 'Скрыть' : 'Показать'}
        </button>
        <button type="button" style="opacity:0.35; font-size:12px; padding:2px 4px;" data-del-block="${b.id}" title="Удалить спойлер">✕</button>
      </div>
      ${
        b.open
          ? `<div class="spoiler-body">
              <div class="note-editable" contenteditable="true" data-bid="${b.id}" data-field="html" data-placeholder="Скрытый ответ для самопроверки...">${b.html || ''}</div>
            </div>`
          : ''
      }
    </div>
  `;
}

function renderFormulaBlockHtml(b, isEditing) {
  return `
    <div class="note-block formula-card" data-btype="formula">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
        <span style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--ios-blue);">Формула</span>
        <div style="display:flex; align-items:center; gap:8px;">
          ${
            isEditing
              ? `<button type="button" class="micro-tag current-tag" data-close-formula="${b.id}">Готово</button>`
              : `<button type="button" class="micro-tag" data-edit-formula="${b.id}">Изменить LaTeX</button>`
          }
          <button type="button" style="opacity:0.35; font-size:12px;" data-del-block="${b.id}" title="Удалить формулу">✕</button>
        </div>
      </div>

      <div class="formula-render-area" data-formula-preview="${b.id}" ${!isEditing ? `data-edit-formula="${b.id}" style="cursor:pointer;"` : ''}>
        ${latexToMathML(b.latex || '', true)}
      </div>

      ${
        isEditing
          ? `
        <div style="margin-top:10px; padding-top:10px; border-top:1px solid var(--border-hairline);">
          <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:8px;">
            ${FORMULA_SNIPPETS.map(
              (sn) => `
              <button type="button" class="tool-btn" style="height:26px; font-size:11.5px; background:#fff;"
                data-target-fid="${b.id}" data-insert-tex="${escapeHtml(sn.tex)}">+ ${escapeHtml(sn.label)}</button>
            `
            ).join('')}
          </div>
          <input class="ege-input" style="font-family:var(--font-mono); font-size:13.5px;"
            data-formula-input="${b.id}" value="${escapeHtml(b.latex || '')}"
            placeholder="Например: \\sin^2 x + \\cos^2 x = 1" />
        </div>
      `
          : ''
      }
    </div>
  `;
}

function renderImageBlockHtml(b) {
  const src = b.mediaId || b.src || '';
  return `
    <figure class="note-block image-card" data-btype="image" style="margin:0;">
      <div style="position:relative;">
        ${
          src
            ? `<img ${b.mediaId ? `data-media="${escapeHtml(b.mediaId)}"` : `src="${escapeHtml(src)}"`} alt="Иллюстрация конспекта" class="note-image" />`
            : `<div style="padding:24px; text-align:center; color:var(--text-tertiary);">Изображение не найдено в кэше</div>`
        }
        <button type="button" class="icon-btn" style="position:absolute; top:10px; right:10px; width:30px; height:30px; background:rgba(29,29,31,0.75); color:#fff;"
          data-del-block="${b.id}" title="Удалить изображение">✕</button>
      </div>
      <figcaption style="padding:8px 12px;">
        <div class="note-editable" style="font-size:13px; color:var(--text-secondary); min-height:20px; text-align:center;"
          contenteditable="true" data-bid="${b.id}" data-field="caption"
          data-placeholder="Добавить подпись к карте, графику или чертежу...">${escapeHtml(b.caption || '')}</div>
      </figcaption>
    </figure>
  `;
}

function renderAdvancedTableHtml(b) {
  const rows = b.rows || [];
  const headRow = b.hasHeader ? rows[0] : null;
  const bodyRows = b.hasHeader ? rows.slice(1) : rows;

  return `
    <div class="note-block" data-btype="table">
      <div class="adv-table-card">
        <div class="adv-table-bar">
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="add-row">+ Строка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="add-col">+ Столбец</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="del-row">− Строка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:#fff;" data-tbid="${b.id}" data-tbl-action="del-col">− Столбец</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:${b.hasHeader ? 'var(--ios-blue-soft)' : '#fff'}; color:${b.hasHeader ? 'var(--ios-blue)' : 'inherit'};" data-tbid="${b.id}" data-tbl-action="toggle-header">Шапка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:${b.firstColAccent ? 'var(--ios-blue-soft)' : '#fff'}; color:${b.firstColAccent ? 'var(--ios-blue)' : 'inherit'};" data-tbid="${b.id}" data-tbl-action="toggle-firstcol">1-й столбец</button>
          </div>

          <div style="display:flex; align-items:center; gap:5px;">
            <span style="font-size:11px; color:var(--text-secondary);">Ячейка:</span>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#fff;border:1px solid #ccc;" data-tbid="${b.id}" data-tbl-action="tint:" title="Очистить цвет"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#A7F3D0;" data-tbid="${b.id}" data-tbl-action="tint:green" title="Зелёная ячейка"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#FDE68A;" data-tbid="${b.id}" data-tbl-action="tint:yellow" title="Жёлтая ячейка"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#FECDD3;" data-tbid="${b.id}" data-tbl-action="tint:rose" title="Розовая ячейка"></button>
            <button type="button" class="callout-dot" style="width:15px;height:15px;background:#BFDBFE;" data-tbid="${b.id}" data-tbl-action="tint:blue" title="Голубая ячейка"></button>
            <button type="button" style="margin-left:6px; color:var(--ios-red); font-size:12px;" data-del-block="${b.id}" title="Удалить таблицу">✕</button>
          </div>
        </div>

        <div class="adv-table-scroll">
          <table class="adv-table ${b.firstColAccent ? 'first-col-accent' : ''}">
            ${
              headRow
                ? `<thead>
                    <tr>
                      ${headRow
                        .map(
                          (cell, cIdx) => `
                        <th class="${cell.tint ? `td-tint-${cell.tint}` : ''}">
                          <div class="cell-editable" contenteditable="true" data-tbid="${b.id}" data-r="0" data-c="${cIdx}">${cell.html || ''}</div>
                        </th>
                      `
                        )
                        .join('')}
                    </tr>
                  </thead>`
                : ''
            }
            <tbody>
              ${bodyRows
                .map((row, rOffset) => {
                  const realR = b.hasHeader ? rOffset + 1 : rOffset;
                  return `
                    <tr>
                      ${row
                        .map(
                          (cell, cIdx) => `
                        <td class="${cell.tint ? `td-tint-${cell.tint}` : ''}">
                          <div class="cell-editable" contenteditable="true" data-tbid="${b.id}" data-r="${realR}" data-c="${cIdx}">${cell.html || ''}</div>
                        </td>
                      `
                        )
                        .join('')}
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function createDefaultTableBlock() {
  return {
    id: uid('tbl'),
    type: 'table',
    hasHeader: true,
    firstColAccent: true,
    rows: [
      [
        { html: 'Критерий / Понятие', tint: '' },
        { html: 'Характеристика 1', tint: '' },
        { html: 'Характеристика 2', tint: '' }
      ],
      [
        { html: 'Суть', tint: '' },
        { html: '', tint: '' },
        { html: '', tint: '' }
      ],
      [
        { html: 'Пример / Исключение', tint: '' },
        { html: '', tint: '' },
        { html: '', tint: '' }
      ]
    ]
  };
}

function buildAiNotePrompt(subject, topic) {
  return `Составь глубокий, структурированный конспект для подготовки к ЕГЭ по предмету «${subject.name}» на тему «${topic.title}».
Верни ТОЛЬКО валидный JSON-массив блоков конспекта (без лишнего текста) строго из следующих типов блоков:

[
  { "type": "h1", "html": "${topic.title}" },
  { "type": "p", "highlight": "amber", "label": "Определение", "html": "<b>Термин</b> — точное определение..." },
  { "type": "p", "highlight": "blue", "label": "Правило", "html": "Ключевая закономерность..." },
  { "type": "p", "highlight": "rose", "label": "Ловушка ЕГЭ", "html": "На чём чаще всего теряют баллы..." },
  { "type": "formula", "latex": "\\\\frac{a}{b} = c" },
  {
    "type": "table",
    "hasHeader": true,
    "firstColAccent": true,
    "rows": [
      [ { "html": "Критерий", "tint": "" }, { "html": "Тип 1", "tint": "" }, { "html": "Тип 2", "tint": "" } ],
      [ { "html": "Главный признак", "tint": "" }, { "html": "...", "tint": "blue" }, { "html": "...", "tint": "green" } ]
    ]
  },
  { "type": "spoiler", "title": "Проверь себя: вопрос по теме?", "html": "Точный ответ под спойлером" },
  { "type": "check", "checked": false, "html": "Что обязательно выучить по теме" }
]

Допустимые highlight у абзаца "p": "" (обычный), "amber" (определение), "blue" (правило), "rose" (ловушка/важно), "green" (пример/аргумент), "gray" (врезка).
Допустимые tint у ячеек таблицы: "", "green", "yellow", "rose", "blue".
ВАЖНО для валидности JSON: внутри полей "html" используй русские кавычки «...» или одинарные '...' в HTML-атрибутах (например <span class='inline-marker-yellow'>...</span>), не забывай запятые между объектами массива.
Исходный материал (если пусто — составь эталонный конспект по кодификатору ЕГЭ):
[ВСТАВЬ СЮДА ТЕКСТ ИЛИ ОСТАВЬ ПУСТЫМ]`;
}

export function openPromptReadonlyModal(title, text) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:18px;">${escapeHtml(title)}</h3>
        <button class="btn btn-soft btn-sm" id="pr-close">Закрыть</button>
      </div>
      <textarea class="ege-input" rows="10" readonly style="font-family:var(--font-mono); font-size:12.5px;">${escapeHtml(text)}</textarea>
    `;
    sheet.querySelector('#pr-close').onclick = close;
  });
}

function openPasteAiNoteModal(subject, topic, hasExisting) {
  openModal((sheet, close) => {
    sheet.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <h3 style="margin:0; font-size:19px;">Вставить код конспекта (JSON)</h3>
        <button class="btn btn-soft btn-sm" id="pn-cancel">Отмена</button>
      </div>
      <p style="margin:0 0 12px; font-size:13.5px; color:var(--text-secondary);">
        Вставьте JSON-массив блоков от ИИ для темы «${escapeHtml(topic.title)}». Мелкие ошибки ИИ (пропущенные запятые, кавычки в HTML, склеенные части ответа) исправляются автоматически.
      </p>
      <textarea class="ege-input" id="pn-area" rows="9" style="font-family:var(--font-mono); font-size:13px;"
        placeholder='[\n  { "type": "h1", "html": "..." },\n  { "type": "p", "highlight": "amber", "label": "Определение", "html": "..." }\n]'></textarea>

      ${
        hasExisting
          ? `<label style="display:flex; align-items:center; gap:8px; font-size:13.5px; margin-top:10px; cursor:pointer;">
              <input type="checkbox" id="pn-append" checked />
              <span>Добавить блоки в конец текущего конспекта (не заменять)</span>
            </label>`
          : ''
      }

      <div id="pn-error-box" style="display:none; margin-top:10px; padding:10px 12px; border-radius:12px; background:var(--ios-red-soft); color:var(--ios-red); font-size:13px; line-height:1.45;"></div>

      <button class="btn btn-primary" id="pn-save" style="width:100%; margin-top:14px;">Загрузить в конспект</button>
    `;

    sheet.querySelector('#pn-cancel').onclick = close;
    sheet.querySelector('#pn-save').onclick = () => {
      const raw = sheet.querySelector('#pn-area').value.trim();
      const errBox = sheet.querySelector('#pn-error-box');
      errBox.style.display = 'none';

      if (!raw) {
        showToast('Вставьте JSON конспекта');
        return;
      }

      const append = hasExisting ? Boolean(sheet.querySelector('#pn-append')?.checked) : false;

      try {
        const { data: parsed, repaired } = parseAiJsonLenient(raw);
        const blocksArr = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.blocks)
            ? parsed.blocks
            : parsed?.type
              ? [parsed]
              : null;

        if (!Array.isArray(blocksArr) || !blocksArr.length) {
          throw new Error('Ожидался непустой JSON-массив блоков [...]');
        }

        const count = store.importNoteBlocksFromAi(topic.id, blocksArr, append);
        close();
        showToast(
          repaired
            ? `Загружено блоков: ${count} (синтаксис JSON автоисправлен)`
            : `Импортировано блоков: ${count}`
        );
      } catch (err) {
        const salvaged = salvageObjectsFromBrokenArray(raw).filter(
          (o) => o && (o.type || o.html || o.rows || o.latex)
        );
        if (salvaged.length > 0) {
          errBox.style.display = 'block';
          errBox.innerHTML = `
            <div><b>В ответе ИИ есть повреждённый фрагмент:</b> ${escapeHtml(err.message)}</div>
            <button type="button" class="btn btn-sm" id="pn-salvage-btn"
              style="margin-top:8px; background:var(--ios-red); color:#fff; width:100%;">
              Восстановить и загрузить все целые блоки (${salvaged.length} шт.)
            </button>
          `;
          errBox.querySelector('#pn-salvage-btn').onclick = () => {
            const count = store.importNoteBlocksFromAi(topic.id, salvaged, append);
            close();
            showToast(`Восстановлено и загружено блоков: ${count}`);
          };
        } else {
          errBox.style.display = 'block';
          errBox.textContent = `Ошибка JSON: ${err.message}`;
          showToast('Не удалось распознать структуру JSON');
        }
      }
    };
  });
}

function placeCaretAtEnd(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}
