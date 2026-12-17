// A deterministic model of changes in visible size during a finger drag and
// inertial scrolling. The caret remains in a paragraph far above the screen.
function checkNoteScroll() {
  const results = [];
  function check(condition, message) {
    if (!condition) throw new Error(message);
  }
  function target() {
    const handlers = {};
    return {
      addEventListener(type, cb) { (handlers[type] ??= []).push(cb); },
      send(type, field) { for (const fn of handlers[type] || []) fn({ target: field }); }
    };
  }
  function classes(...values) {
    const set = new Set(values);
    return {
      add: x => set.add(x),
      remove: (...names) => names.forEach(x => set.delete(x)),
      contains: x => set.has(x),
      toggle: (x, on) => on ? set.add(x) : set.delete(x)
    };
  }

  for (const side of [false, true]) {
    const frames = [];
    let measures = 0, writes = 0, count = 0, y = 0;
    requestAnimationFrame = cb => frames.push(cb);
    function tick() {
      check(frames.length <= 1, 'Multiple callbacks in one frame');
      if (frames.length) frames.shift()();
    }
    const visible = Object.assign(target(), { height: 932, offsetTop: 0, scale: 1 });
    const field = {
      closest: selector => selector === '#editor-canvas',
      matches: () => true,
      contains: () => true,
      isContentEditable: true,
      getBoundingClientRect: () => ({ top: 295 - y, bottom: 318 - y, height: 23 })
    };
    document = { activeElement: null, hidden: false };
    window = Object.assign(target(), {
      innerHeight: 932, visualViewport: visible,
      getSelection: () => ({ rangeCount: 1, isCollapsed: true, focusNode: field, getRangeAt: () => field }),
      scrollBy({ top }) { count++; y = Math.max(0, y + top); },
      scrollTo() { throw new Error('Unexpected scrollTo'); }
    });
    const header = {
      get offsetHeight() { measures++; return 58; },
      getBoundingClientRect: () => ({ bottom: visible.offsetTop + 58 })
    };
    const dock = { offsetHeight: 102, getBoundingClientRect: () => ({ top: 830 }) };
    const bar = { style: {}, getBoundingClientRect: () => ({ bottom: visible.offsetTop + 153 }) };
    const editor = {
      classList: classes(side ? 'editor-side' : 'editor-shell'),
      contains: el => el === field,
      querySelector: s => s === '.editor-toolbar' ? bar : null
    };
    const values = {};
    let open = true;
    const view = {
      style: { getPropertyValue: k => values[k], setProperty(k, v) { writes++; values[k] = v; } },
      classList: classes(),
      parentElement: { querySelector: s => s === '.ios-tabbar' ? dock : null },
      querySelector: s => s === '.ios-topbar' ? header : (open && s === '#editor-paste-zone' ? editor : null)
    };
    const root = Object.assign(target(), { querySelector: s => s === '#view-root' ? view : null });
    watchNoteViewport(root);
    updateNoteViewport(view);
    check(values['--notes-dock'] === '102px', 'Initial tab bar height');
    document.activeElement = field;
    root.send('focusin', field);
    tick();
    visible.height = 504;
    visible.offsetTop = 52;
    visible.send('resize');
    tick();
    check(view.classList.contains('notes-keyboard'), 'Keyboard open');
    check(values['--notes-pan'] === '52px' && values['--notes-dock'] === '0px', 'Keyboard offsets');
    const start = y;
    for (let i = 0; i < 120; i++) {
      if (i === 0) root.send('input', field);
      if (i < 70) root.send('touchmove', field);
      y += 32;
      visible.height = 504 + i % 17;
      visible.offsetTop = 52 + i % 7;
      visible.send('scroll');
      visible.send('resize');
      window.send('resize');
      window.send('scroll');
      tick();
    }
    results.push((side ? 'side' : 'top') + ': ' + count + ' forced scrolls, travelled ' + (y-start) + '/3840 px');
    if (count !== 0) continue;
    check(y === start + 3840, 'Manual scroll distance changed');
    check(!side || bar.style.overscrollBehaviorY === 'auto', 'Scroll chaining for rail');
    const prevMeasures = measures, prevWrites = writes;
    for (let i = 0; i < 50; i++) { visible.send('scroll'); tick(); }
    check(measures === prevMeasures && writes === prevWrites, 'Unnecessary scroll work');
    visible.offsetTop = 600;
    visible.send('scroll');
    tick();
    check(values['--notes-pan'] === (932 - visible.height) + 'px', 'Rubber-band max');
    visible.offsetTop = -8;
    visible.send('scroll');
    tick();
    check(values['--notes-pan'] === '0px', 'Rubber-band min');
    visible.height = 308;
    visible.send('resize');
    tick();
    check(view.classList.contains('notes-compact'), 'Landscape');
    visible.height = 466; visible.scale = 2;
    visible.send('resize');
    tick();
    check(!view.classList.contains('notes-keyboard'), 'Zoom misdetected as keyboard');
    visible.height = 932; visible.scale = 1; visible.offsetTop = 0;
    document.activeElement = null;
    root.send('focusout', field);
    tick();
    check(values['--notes-dock'] === '102px' && !view.classList.contains('notes-compact'), 'Reset on blur');
    // Safari can collapse its address bar while reading without a keyboard.
    // Check both with the cursor still active and with no focused field.
    for (const active of [null, field]) {
      document.activeElement = active;
      if (active) root.send('focusin', field);
      const readStart = y;
      for (let i = 0; i < 80; i++) {
        y += 14;
        visible.height = 862 + i % 65;
        visible.send('resize');
        visible.send('scroll');
        tick();
        check(!view.classList.contains('notes-keyboard'), 'Toolbar mistaken for keyboard');
      }
      check(y === readStart + 1120, 'Reading scroll interrupted');
    }
    // Closing a note or leaving it before a queued frame must be harmless.
    document.activeElement = null;
    root.send('focusout', field);
    window.visualViewport = undefined;
    window.send('resize');
    tick();
    check(values['--notes-height'] === '932px', 'Fallback without visualViewport');
    window.send('resize');
    open = false;
    tick();
    check(!view.classList.contains('notes-view'), 'Navigation cleanup');
    check(count === 0, 'Unexpected scroll after gesture');
  }
  return results.join('\n');
}
var window, document, requestAnimationFrame;
const noteScrollReport = checkNoteScroll();
if (!noteScrollReport.split('\n').every(s => s.endsWith(': 0 forced scrolls, travelled 3840/3840 px'))) {
  throw new Error(noteScrollReport);
}
noteScrollReport;
