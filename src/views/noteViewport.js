// iOS may pan the visual viewport when the keyboard opens. Move only the
// sticky bars. Scrolling to a focused field here would undo a manual swipe.
function setNotePixels(view, name, value) {
  const pixels = value + 'px';
  if (view.style.getPropertyValue(name) !== pixels) view.style.setProperty(name, pixels);
}

function updateNotePan(view) {
  const viewport = window.visualViewport;
  // Ignore bounce beyond the layout viewport at the ends of the page.
  const top = viewport?.offsetTop > 0
    ? Math.min(viewport.offsetTop, Math.max(0, window.innerHeight - viewport.height))
    : 0;
  setNotePixels(view, '--notes-pan', Math.round(top));
}

// Only an explicit line change may move the page. A split can leave a long
// paragraph below the caret, so reveal one line, never the entire field.
export function revealNoteLine(field, atEnd = false) {
  const viewport = window.visualViewport;
  const style = getComputedStyle(field);
  const dock = parseFloat(style.getPropertyValue('--notes-dock')) || 0;
  const rect = field.getBoundingClientRect();
  const lineHeight = parseFloat(style.lineHeight);
  const top = atEnd ? rect.bottom - lineHeight : rect.top;
  const bottom = (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight) - dock;
  const overflow = top + lineHeight + 12 - bottom;
  if (overflow > 0) {
    window.scrollBy({top: Math.ceil(overflow), behavior: 'instant'});
  } else if (atEnd) {
    const editor = field.closest('.editor-shell');
    const bar = editor.classList.contains('editor-side')
      ? field.closest('#view-root').querySelector('.ios-topbar')
      : editor.querySelector('.editor-toolbar');
    const underBar = top - (bar?.getBoundingClientRect().bottom || 0) - 8;
    if (underBar < 0) window.scrollBy({top: Math.floor(underBar), behavior: 'instant'});
  }
}

export function updateNoteViewport(view, creatingEditor = false) {
  const editor = view?.querySelector('#editor-paste-zone');
  if (!view || (!editor && !creatingEditor)) {
    view?.classList.remove('notes-view', 'notes-keyboard', 'notes-compact');
    return;
  }

  const viewport = window.visualViewport;
  const height = Math.round(viewport?.height || window.innerHeight);
  const field = document.activeElement;
  const editing = editor?.contains(field) && field.matches('[contenteditable], [data-formula-input]');
  // Browser chrome and pinch zoom can also shrink the visual viewport.
  const lostHeight = window.innerHeight - height * (viewport?.scale || 1);
  const keyboard = editing && lostHeight > (view.classList.contains('notes-keyboard') ? 90 : 120);
  const compact = height < (view.classList.contains('notes-compact') ? 336 : 320);

  if (!view.classList.contains('notes-view')) view.classList.add('notes-view');
  view.classList.toggle('notes-keyboard', keyboard);
  view.classList.toggle('notes-compact', compact);

  const header = view.querySelector('.ios-topbar');
  const dock = view.parentElement.querySelector('.ios-tabbar');
  const headerHeight = header?.offsetHeight || 0;
  const dockHeight = keyboard ? 0 : (dock?.offsetHeight || 0);
  setNotePixels(view, '--notes-header', headerHeight);
  setNotePixels(view, '--notes-dock', dockHeight);
  setNotePixels(view, '--notes-height', height);
  updateNotePan(view);

  if (editor?.classList.contains('editor-side')) {
    // At either end of the tool list let the swipe continue on the page.
    const rail = editor.querySelector('.editor-toolbar');
    if (rail && rail.style.overscrollBehaviorY !== 'auto') rail.style.overscrollBehaviorY = 'auto';
  }
}

export function watchNoteViewport(root) {
  let frame = 0;
  let measure = false;
  function schedule(full) {
    measure ||= full;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const view = root.querySelector('#view-root');
      if (measure) updateNoteViewport(view);
      else if (view?.classList.contains('notes-view')) updateNotePan(view);
      measure = false;
    });
  }

  const queueMeasurement = () => schedule(true);
  window.visualViewport?.addEventListener('scroll', () => schedule(false), { passive: true });
  window.visualViewport?.addEventListener('resize', queueMeasurement);
  window.addEventListener('resize', queueMeasurement);
  for (const event of ['focusin', 'focusout']) {
    root.addEventListener(event, e => {
      if (e.target.closest('#editor-canvas')) queueMeasurement();
    });
  }
}
