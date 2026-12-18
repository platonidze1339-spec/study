import { uid, escapeHtml } from './helpers.js';
import { chronologyText } from './chronology.js';

export const noteMarkers = [
  ['yellow','Термины','#fef08a'],['blue','Даты и числа','#bfdbfe'],['green','Примеры','#bbf7d0'],
  ['pink','Ловушки','#fecdd3'],['violet','Личности','#e9d5ff'],['orange','Запомнить','#fed7aa']
];

export function cleanNoteHtml(value) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(value ?? '');
  const allowed = new Set(['B','STRONG','I','EM','U','S','SUB','SUP','BR','SPAN','DIV','P','OL','UL','LI','CODE']);
  for (const el of [...tpl.content.querySelectorAll('*')]) {
    if (!allowed.has(el.tagName) || el.namespaceURI !== 'http://www.w3.org/1999/xhtml') {
      el.replaceWith(document.createTextNode(el.textContent));
      continue;
    }
    const classes = [...el.classList].filter(c => c === 'note-gap' || noteMarkers.some(([k]) => c === 'inline-marker-'+k));
    for (const a of [...el.attributes]) el.removeAttribute(a.name);
    if (classes.length) el.className = classes.join(' ');
  }
  return tpl.innerHTML;
}

export function noteText(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html || '').replace(/<(?:br|\/div|\/p|\/li)\b[^>]*>/gi, '\n');
  return tpl.content.textContent.trim();
}

export function blockText(b) {
  if (b.type==='chronology') return chronologyText(b);
  return [b.title,noteText(b.html),b.latex,b.caption,...(b.rows || []).map(row =>
    row.map(c => noteText(c.html)).join(' | '))].filter(Boolean).join('\n');
}

export function noteGrid(type, rows) {
  const width = Math.max(...rows.map(r => r.length), type === 'timeline' ? 2 : 1);
  return {id:uid('grid'),type,hasHeader:type === 'table',firstColAccent:type === 'table',
    rows:rows.map(r => Array.from({length:width},(_,i) => ({html:escapeHtml(r[i] ?? ''), tint:''})))};
}

export function normalizeStudyGrid(b) {
  if (!['chain','columns','timeline'].includes(b.type) || !Array.isArray(b.rows) || !b.rows.length) return null;
  const width = b.type === 'chain' ? 1 : b.type === 'timeline' ? 2 : b.rows[0]?.length;
  if (!width || (b.type === 'columns' && (![2,3].includes(width) || b.rows.length !== 1)) ||
      !b.rows.every(r => Array.isArray(r) && r.length === width && r.every(v => typeof v === 'string'))) return null;
  const grid = noteGrid(b.type,b.rows);
  if (b.type === 'chain') {
    grid.rows.forEach(([cell],i) => {
      cell.level = i ? Math.min(Math.max(0, Math.trunc(b.levels?.[i]) || 0), grid.rows[i-1][0].level+1, 6) : 0;
    });
  }
  return grid;
}

export function timelineKey(value) {
  const m = value.match(/(\d{1,2})[./](\d{1,2})[./](\d{3,4})/);
  const year = Number(m?.[3] || value.match(/\d+/)?.[0]);
  if (!Number.isFinite(year)) return Infinity;
  return (/до\s*н\.?\s*э/i.test(value) ? -year : year)*10000 + (m ? +m[2]*100 + +m[1] : 0);
}

export function sectionEnd(blocks, start) {
  let end = start+1;
  if (blocks[start]?.type === 'h2') while (end < blocks.length && !['h1','h2'].includes(blocks[end].type)) end++;
  return end;
}

export function moveNoteBlocks(blocks,start,before) {
  if (start < 0 || start >= blocks.length || before < 0 || before > blocks.length) return false;
  const end = sectionEnd(blocks,start);
  if (before >= start && before <= end) return false;
  const group = blocks.splice(start,end-start);
  blocks.splice(before > start ? before-group.length : before,0,...group);
  return true;
}

// Keep one snapshot per editing burst. Structural changes always get their own step.
export function noteHistory(initial) {
  let current = JSON.stringify(initial), group, time = 0;
  const past = [], future = [];
  return {
    record(blocks, key) {
      const next = JSON.stringify(blocks);
      if (current === next) return;
      const now = Date.now();
      if (!key || key !== group || now-time > 800) past.push(current);
      if (past.length > 60) past.shift();
      future.length = 0;
      group = key;
      time = now;
      current = next;
    },
    can(redo) { return Boolean((redo ? future : past).length); },
    step(redo) {
      const source = redo ? future : past;
      if (!source.length) return null;
      (redo ? past : future).push(current);
      current = source.pop();
      group = null;
      return JSON.parse(current);
    }
  };
}
