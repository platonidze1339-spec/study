// iOS can pan the visual viewport without scrolling the layout viewport.
// Sticky positions and DOM rectangles are relative to the latter.
export function updateNoteViewport(view, reveal = false) {
  const editor = view?.querySelector('#editor-paste-zone');
  if (!editor) {
    view?.classList.remove('notes-view', 'notes-keyboard', 'notes-compact');
    return;
  }

  const viewport = window.visualViewport;
  const top = Math.max(0, Math.round(viewport?.offsetTop || 0));
  const height = Math.round(viewport?.height || window.innerHeight);
  const header = view.querySelector('.ios-topbar');
  const dock = view.parentElement.querySelector('.ios-tabbar');
  const field = document.activeElement;
  const editing = editor.contains(field) && field.matches('[contenteditable], [data-formula-input]');
  const keyboard = editing && window.innerHeight - height > 90;

  view.classList.add('notes-view');
  view.classList.toggle('notes-keyboard', keyboard);
  view.classList.toggle('notes-compact', height < 320);
  view.style.setProperty('--notes-pan', top + 'px');
  view.style.setProperty('--notes-height', height + 'px');
  view.style.setProperty('--notes-header', (header?.offsetHeight || 0) + 'px');
  view.style.setProperty('--notes-dock', (keyboard ? 0 : dock?.offsetHeight || 0) + 'px');

  if (!editing || !reveal || document.hidden) return;
  const toolbar = editor.querySelector('.editor-toolbar');
  const lastBar = editor.classList.contains('editor-side') ? header : toolbar;
  const above = Math.max(top, lastBar?.getBoundingClientRect().bottom || top) + 10;
  const below = Math.min(top + height, keyboard ? Infinity : dock?.getBoundingClientRect().top ?? Infinity) - 14;
  const selection = window.getSelection();
  let caret;
  if (field.isContentEditable && selection?.rangeCount && field.contains(selection.focusNode)) {
    if (!selection.isCollapsed) return;
    caret = selection.getRangeAt(0).getBoundingClientRect();
  }
  if (!caret?.height) caret = field.getBoundingClientRect();
  if (caret.height > below - above) return;
  const dy = caret.top < above ? caret.top - above : Math.max(0, caret.bottom - below);
  if (Math.abs(dy) >= 1) window.scrollBy({top: dy, behavior: 'instant'});
}

export function watchNoteViewport(root) {
  let frame = 0;
  let reveal = false;
  const queue = (showCaret = false) => {
    reveal ||= showCaret;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateNoteViewport(root.querySelector('#view-root'), reveal);
      reveal = false;
    });
  };
  // Keep the bars in place while panning, without pulling the reader back to the caret.
  window.visualViewport?.addEventListener('scroll', () => queue(), {passive:true});
  window.visualViewport?.addEventListener('resize', () => queue(true));
  window.addEventListener('resize', () => queue(true));
  for (const event of ['focusin', 'input', 'focusout']) {
    root.addEventListener(event, e => {
      if (e.target.closest('#editor-canvas')) queue(event !== 'focusout');
    });
  }
}
