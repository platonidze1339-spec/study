import { ICONS, escapeHtml } from '../utils/helpers.js';
import { noteText } from '../utils/noteBlocks.js';

function compactTopicNoteText(text, limit) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length <= limit ? clean : clean.slice(0, limit - 1).replace(/\s+\S*$/, '') + '…';
}

function titleAndPreviewForTopicNote(note, index) {
  const label = 'Конспект ' + (index + 1);
  let title = '', preview = '';
  for (const block of note?.blocks || []) {
    if (!title && ['h1', 'h2', 'h3'].includes(block.type)) {
      title = compactTopicNoteText(noteText(block.html), 90);
    }
    if (!preview && block.type === 'p') {
      preview = compactTopicNoteText(noteText(block.html), 108);
    }
    if (title && preview) break;
  }
  return { label, title: title === label ? '' : title, preview };
}

export function topicNoteEditorActionMarkup() {
  return '<button type="button" class="topic-note-editor-action" data-notes-add><span aria-hidden="true">' + ICONS.plus + '</span>Добавить конспект</button>';
}

export function topicNoteStickyBackMarkup() {
  return '<button type="button" class="topic-note-sticky-back" data-notes-back aria-label="Все конспекты" title="Все конспекты">'
    + '<span class="topic-note-sticky-icon" aria-hidden="true">' + ICONS.book + '</span>'
    + '<span class="topic-note-sticky-label">Все конспекты</span></button>';
}

export function renderTopicNoteChooser(mount, notes, { onOpen, onAdd, focusId } = {}) {
  mount.innerHTML = '<section class="topic-notes-list" aria-labelledby="topic-note-chooser-title">'
    + '<header class="topic-notes-list-header"><h2 class="topic-notes-list-title" id="topic-note-chooser-title">Конспекты по теме</h2>'
    + '<button type="button" class="btn btn-soft-blue topic-notes-list-add" data-notes-add><span aria-hidden="true">' + ICONS.plus
    + '</span>Добавить конспект</button></header>'
    + '<ul class="topic-notes-list-items">'
    + notes.map((note, i) => {
        const { label, title, preview } = titleAndPreviewForTopicNote(note.note, i);
        const name = title ? title + ', ' + label : label;
        return '<li><button type="button" class="topic-note-choice" data-notebook-id="' + escapeHtml(note.id)
          + '" aria-label="' + escapeHtml(name) + '"><span class="topic-note-choice-icon" aria-hidden="true">' + ICONS.book
          + '</span><span class="topic-note-choice-copy"><span class="topic-note-choice-name">' + escapeHtml(title || label)
          + '</span>' + (title || preview ? '<span class="topic-note-choice-preview">'
              + (title ? escapeHtml(label) + (preview ? ' · ' : '') : '')
              + escapeHtml(preview) + '</span>' : '')
          + '</span><span class="topic-note-choice-chevron" aria-hidden="true">' + ICONS.chevronRight + '</span></button></li>';
      }).join('')
    + '</ul></section>';
  const items = [...mount.querySelectorAll('[data-notebook-id]')];
  for (const item of items) item.onclick = event => onOpen?.(item.dataset.notebookId, event);
  mount.querySelector('[data-notes-add]').onclick = event => onAdd?.(event);
  if (focusId != null) {
    const target = items.find(item => item.dataset.notebookId === focusId);
    if (target) {
      target.focus({ preventScroll: true });
      // The route restores its scroll after mounting; keep a keyboard return visible.
      queueMicrotask(() => {
        if (target.isConnected && document.activeElement === target) {
          target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        }
      });
    }
  }
}
