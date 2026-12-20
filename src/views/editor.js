import { examContext, examLabel } from '../utils/oge.js';
import {noteHistory,noteText,cleanNoteHtml,sectionEnd,moveNoteBlocks,blockText} from '../utils/noteBlocks.js';
import {openNoteAssistant} from './noteAssistant.js';
import {openStudyMenu,openStudyPrompt} from '../utils/generate.js';
import {editNoteImage} from './noteImage.js';
import {startChronology,renderChronology,openChronologyNode,watchChronologySize} from './chronology.js';
import {chronologyPrompt} from '../utils/chronology.js';
import {startFamilyTree} from './familyTree.js';
import {notebookModes,notebookTools,notebookSettings,editNotebookSettings,notebookDialog,
  noteTemplates,noteCollection,notebookScratch,renderStudyBlock,updateStudyBlock,createStudyBlock} from './noteTools.js';
import { store } from '../store/db.js';
import { revealNoteLine, updateNoteViewport } from './noteViewport.js';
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

// Pick the higher-contrast foreground for each user-defined sRGB marker.
function noteMarkerStyle([key,,color]) {
  const [r,g,b] = color.slice(1).match(/../g).map(hex => {
    const v = parseInt(hex,16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126*r + 0.7152*g + 0.0722*b;
  const ink = (luminance + 0.05) ** 2 >= 0.0525 ? '#000' : '#fff';
  return '--mark-'+key+':'+color+';--ink-'+key+':'+ink;
}

export function renderTopicNotesEditor(mount, subject, topic, nav, noteIndex) {
  let note = store.getTopicNote(topic.id);
  let activeBlockId = note?.blocks?.at(-1)?.id || null;
  let activeCellCoords = null;
  let editingFormulaId = null;

  const openNotePrompt = () => openStudyPrompt(buildAiNotePrompt(subject, topic), 'Промпт для конспекта');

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
          Тема «${escapeHtml(topic.title)}» пока пуста. Напишите конспект вручную или составьте его с помощью ИИ.
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:8px;">
          <button class="btn btn-primary btn-sm" id="btn-init-note">+ Создать конспект</button>
          <button class="btn btn-soft btn-sm" id="empty-note-search">Поиск в конспектах</button>
        </div>
      </div>
    `;

    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelector('#btn-init-note').onclick = () => openStudyMenu('Создать конспект',{
      ai:()=>openNoteAssistant({subject,topic,empty:true,
        apply:result=>store.saveTopicNoteBlocks(topic.id,result,false)}),
      prompt:openNotePrompt,
      paste:()=>openPasteAiNote(false),
      manual:()=>{
        store.ensureTopicNote(topic.id, topic.title);
        renderTopicNotesEditor(mount, subject, topic, nav, noteIndex);
      }
    });
    mount.querySelector('#empty-note-search').onclick = () => openNoteSearch(nav);
    return;
  }


  let blocks=structuredClone(note.blocks);
  const history=noteHistory(blocks);
  const folded=new Set(), revealed=new Set(), hiddenColumns=new Map();
  const fittedTrees=new Set();
  const treeSizes=new ResizeObserver(entries=>{
    for(const {target} of entries) {
      if(!target.isConnected) continue;
      const b=blocks[+target.closest('.nb-block').dataset.index];
      if(b) watchChronologySize(target,fittedTrees.has(b.id));
    }
  });
  let mode='write', settings=notebookSettings(), savedRange=null, dragIndex=-1;
  let reader=false, fontSize=17, savedBlock;
  const positionKey='focus.position.'+store.mode+'.'+topic.id;
  try {
    fontSize=Math.max(15,Math.min(23,Number(localStorage.getItem('focus.readerSize')) || 17));
    savedBlock=localStorage.getItem(positionKey);
  } catch {}
  const bookmark=()=>blocks.findIndex(b=>b.id===savedBlock);
  let outline=false, reference=null, slash=null;
  const get=s=>mount.querySelector(s);
  const active=()=>blocks.find(b=>b.id===activeBlockId);
  const index=()=>blocks.findIndex(b=>b.id===activeBlockId);
  const canvas=()=>get('#editor-canvas');
  const writing=()=>mode==='write';
  const fields='.cell-editable,.note-editable[data-field="html"]';
  const scratchPanel=()=>get('.nb-scratch');
  const button=(key,label,title=label)=>`<button type="button" class="tool-btn" data-tool="${key}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">${label}</button>`;
  const markers=()=>settings.markers.map(([k,label,color])=>button('mark-'+k,
    `<span class="callout-dot" style="background:${color}"></span>`,label)).join('');
  const formatting=()=>button('bold','<b>B</b>','Жирный')+button('italic','<i>I</i>','Курсив')+
    button('underline','<u>U</u>','Подчеркнуть')+button('erase','T×','Очистить форматирование')+markers();
  const selectionTools=()=>button('assistant','✦ ИИ')+button('gap','Пропуск')+button('comment','На поля')+formatting();

  function updateHistory() {
    for(const k of ['undo','redo']) {
      const btn=get('[data-tool="'+k+'"]');
      if(btn) btn.disabled=!history.can(k==='redo');
    }
  }
  let readingTimer;
  function readingTime() {
    const words=blocks.reduce((sum,b)=>sum+(blockText(b).match(/[\p{L}\p{N}]+/gu)?.length || 0),0);
    return words ? 'Чтение ≈ '+Math.ceil(words/180)+' мин' : 'Чтение · 0 мин';
  }
  function persistSilent(key) {
    history.record(blocks,key);
    store.saveTopicNoteBlocks(topic.id,blocks,true);
    clearTimeout(readingTimer);
    readingTimer=setTimeout(()=>{
      if(mount.isConnected && get('.reading-time')) get('.reading-time').textContent=readingTime();
    },450);
    updateHistory();
  }
  function commit(focus) {
    persistSilent();
    redraw(focus);
  }
  function undo(redo=false) {
    const next=history.step(redo);
    if(!next) return;
    blocks=next;
    if(!active()) activeBlockId=blocks[0]?.id;
    editingFormulaId=null;
    store.saveTopicNoteBlocks(topic.id,blocks,true);
    redraw(activeBlockId);
  }
  function insert(items) {
    syncActiveDomContent();
    const at=index();
    const replace=slash && slash===activeBlockId;
    if(replace) slash=null;
    if(active()?.type==='h2') folded.delete(activeBlockId);
    blocks.splice(at<0?blocks.length:at+Number(!replace),Number(replace),...items);
    activeBlockId=items[0].id;
    commit(activeBlockId);
  }
  async function insertImageFile(file) {
    if(!file?.type.startsWith('image/')) return;
    try {
      const mediaId=await store.saveImageFromFile(file);
      if(mount.isConnected && writing()) insert([{id:uid('imgb'),type:'image',mediaId,caption:''}]);
    } catch(e) {showToast(e.message);}
  }

  function toolbar() {
    if(!writing()) return '<div class="editor-toolbar" hidden></div>';
    return `<div class="editor-toolbar" role="group" aria-label="Инструменты конспекта">
      <div class="toolbar-row">
        ${button('insert','＋ Вставить','Вставить блок или команду /')}${button('undo','↶','Отменить')}${button('redo','↷','Повторить действие')}
        ${button('assistant','✦ ИИ')}${settings.pins.map(k=>button(k,notebookTools[k].split(' · ')[0],notebookTools[k])).join('')}
        <span class="tool-divider"></span>${formatting()}${button('gap','Пропуск')}${button('comment','На поля')}
      </div>
      <div class="toolbar-row">
        ${button('outline','План')}${button('search','Поиск')}${button('collection','Подборка')}
        <span class="tool-divider"></span>
        ${PARAGRAPH_HIGHLIGHTS.map(hl=>button('hl-'+hl.key,`<span class="callout-dot" style="background:${hl.dot}"></span><span class="toolbar-full-label">${hl.label.split(' / ')[0]}</span><span class="rail-label">${hl.label.split(' / ')[0]}</span>`,hl.label)).join('')}
        ${button('settings','⚙','Настроить панель и маркеры')}
      </div>
      <input type="file" id="note-img-input" accept="image/*" hidden>
    </div>`;
  }

  function sectionLayout() {
    let collapsed=false;
    const counters=[];
    return blocks.map((b,i)=>{
      const heading=['h1','h2'].includes(b.type);
      if(heading) collapsed=false;
      const hidden=collapsed || (mode==='brief' && !heading && !b.highlight && b.type!=='formula' &&
        !/inline-marker-|note-gap/.test(JSON.stringify(b)));
      if(b.type==='h2') collapsed=folded.has(b.id);
      const depth=b.indent||0;
      counters.length=b.list?depth+1:0;
      if(b.list) counters[depth]=b.list==='ol'?(counters[depth]||0)+1:0;
      const bullet=b.list==='ol'?counters[depth]+'.':'•';
      return {b,i,hidden,collapsed,bullet};
    });
  }

  function renderSection({b,i,hidden,collapsed,bullet}) {
    const view=b.type==='spoiler' && !writing()?{...b,open:revealed.has(b.id)}:b;
    const content=b.type==='chronology' ? renderChronology(b,mode,hiddenColumns.get(b.id)) :
      ['timeline','chain','columns'].includes(b.type) ? renderStudyBlock(b,mode,hiddenColumns.get(b.id)) :
      renderBlockHtml(view,editingFormulaId);
    return `<section class="nb-block${b.list?' nb-list':''}" data-index="${i}" ${hidden?'hidden':''} style="--indent:${b.indent||0}">
        ${writing()?`<button class="nb-handle" draggable="true" data-move title="Переместить блок" aria-label="Переместить блок">⠿</button>`:''}
        ${b.type==='h2'?`<button class="nb-fold" aria-expanded="${!collapsed}" data-fold title="Свернуть или раскрыть раздел">${collapsed?'▸':'▾'}</button>`:''}
        ${b.list?`<span class="nb-bullet">${bullet}</span>`:''}
        ${content}
        ${(b.comments||[]).map((c,n)=>`<aside class="nb-comment"><small>${escapeHtml(c.quote)}</small>${escapeHtml(c.text)}
          ${writing()?`<button data-comment="${n}" aria-label="Удалить заметку">×</button>`:''}</aside>`).join('')}
      </section>`;
  }

  const blockCount=()=>blocks.length+' блоков · / для вставки';

  function redraw(focusBlockId=null) {
    clearTimeout(readingTimer);
    treeSizes.disconnect();
    const scroll=[...mount.querySelectorAll('.editor-toolbar,.toolbar-row')].map(x=>[x.scrollLeft,x.scrollTop]);
    const draft=scratchPanel();
    const ref=get('.nb-source');
    savedRange=null;slash=null;activeCellCoords=null;
    const side=writing() && store.sideNoteTools;
    mount.innerHTML=`<div class="nb-header">
      <div class="nb-modes">${Object.entries(notebookModes).map(([k,label])=>`<button data-mode="${k}" aria-pressed="${k===mode}">${label}</button>`).join('')}</div>
      <div class="nb-row">${writing()?button('note-more','Материалы')+button('scratch','Черновик')+button('source','Источник'):
        button('outline','План')+button('collection','Подборка')+button('search','Поиск')}${button('print','PDF')}</div>
      <span class="reading-time study-muted" title="Около 180 слов в минуту">${readingTime()}</span>
      ${!writing()?`<div class="reader-tools">
        ${button('reader',reader?'Выйти':'На весь экран')}
        ${button('smaller','А−','Уменьшить шрифт')}${button('larger','А+','Увеличить шрифт')}
        ${button('bookmark','Закладка','Сохранить текущий абзац')}
      </div>`:''}
      </div>
      ${bookmark()>=0 && !reader?`<button class="section-link note-resume" data-tool="resume">Продолжить с закладки</button>`:''}
      <div class="nb-work${outline?' with-outline':''}${reference?' with-source':''}">
        ${outline?'<aside class="nb-outline"></aside>':''}
        ${reference?'<div class="nb-source"></div>':''}
        <div class="editor-shell ${side?'editor-side':''} nb-${mode}" id="editor-paste-zone" style="${settings.markers.map(noteMarkerStyle).join(';')}">
          ${toolbar()}
          <div class="editor-blocks" id="editor-canvas">${sectionLayout().map(renderSection).join('')}</div>
          <div class="editor-footer">${writing()?`<span>${blockCount()}</span><button id="btn-clear-note">Очистить конспект темы</button>`:
            mode==='review'?'Нажмите на пропуск, чтобы открыть ответ.':''}</div>
        </div>
      </div>
      <div class="nb-float" hidden>${selectionTools()}</div><div class="nb-menu" hidden></div>`;
    mount.classList.toggle('reader-active',reader);
    mount.style.setProperty('--reading-size',fontSize+'px');
    if(draft && writing()) mount.append(draft);
    if(reference && get('.nb-source')) get('.nb-source').replaceWith(ref||reference);
    updateNoteViewport(mount.closest('#view-root'));
    mount.querySelectorAll('.editor-toolbar,.toolbar-row').forEach((el,i)=>{if(scroll[i]) el.scrollTo(...scroll[i]);});
    updateHistory();
    decorate();
    bindEditorEvents(focusBlockId);
  }


  function revealRelative(wrap,selected) {
    const node=wrap?.querySelector('[data-position="'+selected+'"]');
    if(!node) return;
    node.scrollIntoView({block:'nearest',inline:'center'});
    node.classList.add('note-hit');
    setTimeout(()=>node.classList.remove('note-hit'),1200);
  }
  function decorate() {
    canvas().querySelectorAll('.ct-scroll').forEach(el=>treeSizes.observe(el));
    canvas().querySelectorAll('.ft-jump').forEach(select=>select.onchange=()=>{
      if(select.value!=='') revealRelative(select.closest('.ct-block'),select.value);
      select.value='';
    });
    if(!writing()) {
      canvas().querySelectorAll('[contenteditable]').forEach(x=>x.contentEditable='false');
      canvas().querySelectorAll('[data-edit-formula]').forEach(x=>x.removeAttribute('data-edit-formula'));
      const walker=document.createTreeWalker(canvas(),NodeFilter.SHOW_TEXT);
      const links=[];
      while(walker.nextNode()) if(walker.currentNode.data.includes('[[')) links.push(walker.currentNode);
      for(const node of links) {
        const parts=node.data.split(/(\[\[[^\]]+\]\])/g);
        node.replaceWith(...parts.map(str=>{
          if(!str.startsWith('[[')) return str;
          const link=document.createElement('button');link.className='nb-link';
          link.dataset.topic=str.slice(2,-2);link.textContent=link.dataset.topic;return link;
        }));
      }
    }
    for(const wrap of canvas().children) {
      const b=blocks[+wrap.dataset.index];
      if(b.type==='image') {
        if(writing()) wrap.querySelector('figure').insertAdjacentHTML('beforeend',button('annotate','Разметка и распознавание'));
        if(mode==='review') for(const [x,y,w,h] of b.masks||[]) {
          const mask=document.createElement('button');
          mask.className='nb-mask';mask.textContent='?';mask.title='Открыть ответ';
          mask.style.cssText=`left:${100*x}%;top:${100*y}%;width:${100*w}%;height:${100*h}%`;
          wrap.querySelector('figure>div').append(mask);
        }
      }
      if(b.type==='table' && mode==='review') {
        const cells=wrap.querySelectorAll('.cell-editable');
        const bar=document.createElement('div');bar.className='nb-row';
        b.rows[0].forEach((cell,c)=>{
          const btn=document.createElement('button');btn.className='nb-chip';
          btn.textContent='Скрыть '+(b.hasHeader && noteText(cell.html) || 'столбец '+(c+1));
          btn.onclick=()=>{
            const hide=btn.getAttribute('aria-pressed')!=='true';
            btn.setAttribute('aria-pressed',String(hide));
            btn.textContent=(hide?'Показать ':'Скрыть ')+(b.hasHeader && noteText(cell.html) || 'столбец '+(c+1));
            for(const x of cells) if(+x.dataset.c===c && (!b.hasHeader||+x.dataset.r)) {
              x.classList.toggle('nb-conceal',hide);x.classList.remove('nb-shown');
            }
          };bar.append(btn);
        });
        wrap.querySelector('.adv-table-card').prepend(bar);
      }
    }
    if(mode==='review') for(const x of canvas().querySelectorAll('.note-gap,.nb-conceal')){
      x.tabIndex=0;
      x.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();x.click();}};
    }
    updateOutline();
  }
  function updateOutline() {
    const box=get('.nb-outline');
    if(!box) return;
    box.innerHTML=`<div class="study-heading"><b>План</b>${button('outline','×','Закрыть план')}</div>`+
      blocks.map((b,i)=>['h1','h2'].includes(b.type)?`<button data-jump="${i}">${escapeHtml(noteText(b.html)||'Без названия')}</button>`:'').join('');
    highlightHeading();
  }
  function highlightHeading(){
    const box=get('.nb-outline');
    if(!box) return;
    const items=[...box.querySelectorAll('[data-jump]')];
    const current=items.filter(x=>canvas().children[x.dataset.jump].getBoundingClientRect().top<200).at(-1)||items[0];
    for(const x of items) x.classList.toggle('current',x===current);
  }
  function go(t,i=0) {
    if(!t) return showToast('Тема не найдена в этом предмете');
    if(t.id===topic.id) return jumpToBlock(i);
    store.setActiveTopic(subject.id,t.id,true);
    nav.openSubject(subject.id,'notes',{noteIndex:i});
  }
  function jumpToBlock(i) {
    if(!blocks[i]) return;
    activeBlockId=blocks[i].id;
    const parent=blocks.slice(0,i).reverse().find(b=>['h1','h2'].includes(b.type));
    folded.delete(parent?.id);
    if(mode==='brief') mode='read';
    if(blocks[i].type==='spoiler' && mode!=='review') {
      if(writing()) blocks[i].open=true;
      else revealed.add(blocks[i].id);
    }
    redraw();
    requestAnimationFrame(()=>{
      if(!mount.isConnected) return;
      const el=canvas().children[i];
      if(!el)return;
      const offset=(reader?get('.reader-tools').offsetHeight:mount.closest('#view-root').querySelector('.ios-topbar')?.offsetHeight || 0)+
        (get('.editor-side')?0:get('.editor-toolbar').offsetHeight)+12;
      window.scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'});
      el.classList.add('note-hit');setTimeout(()=>el.classList.remove('note-hit'),1700);
    });
  }

  function rangeField(r) {
    const node=r?.commonAncestorContainer;
    const el=(node?.nodeType===1?node:node?.parentElement)?.closest(fields);
    return el && canvas().contains(el)?el:null;
  }
  function rememberSelection() {
    if(!mount.isConnected || !writing()) return;
    const sel=getSelection(), bar=get('.nb-float');
    const r=sel.rangeCount && sel.getRangeAt(0);
    if(!r || !rangeField(r)) {bar.hidden=true;return;}
    savedRange=r.cloneRange();
    bar.hidden=r.collapsed || !r.toString().trim();
    if(!bar.hidden) position(bar,r.getBoundingClientRect());
  }
  function position(el,rect) {
    const vp=window.visualViewport;
    const top=(vp?.offsetTop||0)+6;
    el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-6,rect.left))+'px';
    const bottom=top+(vp?.height||innerHeight)-12;
    const below=rect.bottom+6;
    const above=rect.top-el.offsetHeight-9;
    el.style.top=Math.max(top,Math.min(bottom-el.offsetHeight,above>=top?above:below))+'px';
  }
  function restoreRange(range=savedRange) {
    const field=rangeField(range);
    if(!field) return false;
    field.focus({preventScroll:true});
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    return true;
  }
  function format(key) {
    const r=savedRange,field=rangeField(r);
    if(!field || (r.collapsed && !['bold','italic','underline'].includes(key))) return showToast('Выделите текст в одном абзаце или ячейке');
    restoreRange(r);
    if(['bold','italic','underline'].includes(key)) document.execCommand(key);
    else {
      const wrapper=document.createElement('span');
      wrapper.className=key==='gap'?'note-gap':'inline-marker-'+key.slice(5);
      const fragment=r.extractContents();
      wrapper.append(fragment);
      const replacement=key==='erase'?document.createTextNode(wrapper.textContent):wrapper;
      // Split formatting ancestors so that erasing part of a mark really removes its style.
      if(key==='erase' || key.startsWith('mark-')) {
        const end=document.createRange();end.selectNodeContents(field);end.setStart(r.startContainer,r.startOffset);
        const tail=end.extractContents();
        field.append(replacement,tail);
      } else r.insertNode(replacement);
      r.setStartAfter(replacement);r.collapse(true);restoreRange(r);
    }
    syncActiveDomContent();persistSilent();get('.nb-float').hidden=true;
  }
  function assistant(image) {
    const range=!image && savedRange?.cloneRange();
    const selected=range && rangeField(range) && !range.collapsed;
    const target=selected?blocks[+rangeField(range).closest('.nb-block').dataset.index]:active();
    const source=image?'':selected?range.toString():blocks.map(blockText).filter(Boolean).join('\n\n');
    openNoteAssistant({subject,topic,image,source,canReplace:!!selected,apply(items,replace) {
      if(!mount.isConnected || !blocks.includes(target)) throw Error('Откройте конспект заново.');
      activeBlockId=target.id;
      if(replace) {
        const field=rangeField(range);
        if(!field) throw Error('Выделение изменилось. Вставьте результат ниже.');
        if(items.length===1 && items[0].type==='p') {
          range.deleteContents();range.insertNode(range.createContextualFragment(items[0].html));
          syncActiveDomContent();commit(target.id);return;
        }
        if(!['p','h2'].includes(target.type)) throw Error('Для нескольких блоков выберите «Вставить ниже».');
        const before=document.createRange(),after=document.createRange(),tmp=document.createElement('div');
        before.selectNodeContents(field);after.selectNodeContents(field);
        before.setEnd(range.startContainer,range.startOffset);after.setStart(range.endContainer,range.endOffset);
        const html=r=>{tmp.replaceChildren(r.cloneContents());return tmp.innerHTML;};
        const left=html(before),right=html(after);
        blocks.splice(index(),1,...(noteText(left)||target.comments?.length?[{...target,html:left}]:[]),...items,
          ...(noteText(right)?[{type:'p',id:uid('blk'),html:right}]:[]));
        activeBlockId=items[0].id;commit(activeBlockId);
      } else insert(items);
    }});
  }
  function chooseText(key) {
    const r=savedRange?.cloneRange();
    const symbols='→ ← ↔ ⇒ ⇔ ↑ ↓ ≠ ≈ ≥ ≤ ± × ÷ √ ∞ ∈ ∉ ⊂ ∩ ∪ Δ π α β γ ° ² ³ ½ №'.split(' ');
    const choices=key==='link'?subject.topics.map(t=>t.title):symbols;
    notebookDialog(key==='link'?'Ссылка на тему':'Символы',`<div class="nb-row">${choices.map((x,i)=>`<button class="nb-chip" data-pick="${i}">${escapeHtml(x)}</button>`).join('')}</div>`,(sheet,close)=>{
      sheet.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
        close();
        const value=choices[btn.dataset.pick],str=key==='link'?'[['+value+']]':value;
        if(!restoreRange(r)) return insert([{id:uid('blk'),type:'p',html:escapeHtml(str)}]);
        document.execCommand('insertText',false,str);syncActiveDomContent();persistSilent();
      });
    });
  }
  function addComment() {
    const b=active(),quote=savedRange?.toString()||blockText(b).slice(0,100);
    notebookDialog('Заметка на полях',`<small>${escapeHtml(quote)}</small><textarea rows="3" class="ege-input" placeholder="Что нужно уточнить?"></textarea>
      <button class="btn btn-primary" data-save>Добавить</button>`,(sheet,close)=>{
        sheet.querySelector('textarea').focus();
        sheet.querySelector('[data-save]').onclick=()=>{
          const text=sheet.querySelector('textarea').value.trim();if(!text) return;
          (b.comments??=[]).push({text,quote});close();commit();
        };
      });
  }


  function sourcePanel() {
    if(reference){reference=null;redraw();return;}
    const input=document.createElement('input');input.type='file';input.accept='image/*,application/pdf';
    input.onchange=()=>{
      const file=input.files[0];if(!file) return;
      reference=document.createElement('aside');reference.className='nb-source';
      const url=URL.createObjectURL(file);
      const media=document.createElement(file.type==='application/pdf'?'iframe':'img');
      media.src=url;media.title=file.name;
      reference.innerHTML=`<div class="study-heading"><b>Источник</b>${button('source','×','Убрать источник')}</div>`;
      reference.append(media);redraw();
      const observer=new MutationObserver(()=>{
        if(!reference?.isConnected || media.parentNode!==reference){URL.revokeObjectURL(url);observer.disconnect();}
      });
      observer.observe(document.getElementById('app'),{childList:true,subtree:true});
    };
    input.click();
  }
  function showInsert(query='') {
    const menu=get('.nb-menu');
    const choices=Object.entries(notebookTools).filter(([,label])=>label.toLowerCase().includes(query.toLowerCase()));
    menu.innerHTML=choices.map(([k,label])=>button(k,label)).join('');
    menu.hidden=!choices.length;
    if(menu.hidden)return;
    menu.firstElementChild.classList.add('current');
    const rect=slash && savedRange?.getBoundingClientRect() || get('[data-tool="insert"]').getBoundingClientRect();
    position(menu,rect);
  }
  function runTool(key) {
    get('.nb-menu').hidden=true;
    if(key==='chronology') return startChronology(insert);
    if(key==='family') return startFamilyTree(insert);
    if(slash && Object.hasOwn(notebookTools,key)) {
      const field=rangeField(savedRange);
      if(field && field.textContent.startsWith('/')) {
        field.replaceChildren();active().html='';placeCaretAtEnd(field);savedRange=getSelection().getRangeAt(0).cloneRange();
      }
    } else slash=null;
    const b=active();
    switch(key) {
      case 'assistant':
      case 'note-more':
        if(key==='assistant' && savedRange && !savedRange.collapsed)return assistant();
        return openStudyMenu('Материалы конспекта',{
          ai:assistant,prompt:openNotePrompt,paste:()=>openPasteAiNote(true)
        });
      case 'smaller':case 'larger':
        fontSize=Math.max(15,Math.min(23,fontSize+(key==='larger'?1:-1)));
        mount.style.setProperty('--reading-size',fontSize+'px');
        try { localStorage.setItem('focus.readerSize',fontSize); } catch {}
        return;
      case 'reader':{
        const before=canvas().getBoundingClientRect().top;
        reader=!reader;
        mount.classList.toggle('reader-active',reader);
        get('[data-tool=reader]').textContent=reader?'Выйти':'На весь экран';
        if (reader) mount.scrollIntoView({block:'start'});
        else window.scrollBy({top:canvas().getBoundingClientRect().top-before,behavior:'instant'});
        return;
      }
      case 'bookmark':{
        const el=[...canvas().children].find(x=>!x.hidden && x.getBoundingClientRect().bottom>100);
        savedBlock=blocks[+el?.dataset.index]?.id;
        if(!savedBlock)return showToast('Прокрутите до нужного абзаца');
        try {localStorage.setItem(positionKey,savedBlock);}
        catch {return showToast('Не удалось сохранить закладку на устройстве');}
        showToast('Место чтения сохранено на устройстве');
        if(!reader)redraw();
        return;
      }
      case 'resume':
        mode='read';reference=null;
        return jumpToBlock(bookmark());
      case 'outline':
        if(innerWidth<960) return openNoteSearch(nav,subject,topic,jumpToBlock);
        outline=!outline;redraw();return;
      case 'search':return openNoteSearch(nav);
      case 'collection':return noteCollection(subject,topic,settings,go);
      case 'print':return printNote();
      case 'insert':return showInsert();
      case 'copy':return openNotePrompt();
      case 'paste':return openPasteAiNote(true);
      case 'comment':return addComment();
      case 'undo':return undo();
      case 'redo':return undo(true);
      case 'settings':return editNotebookSettings(settings,()=>{settings=notebookSettings();redraw();});
      case 'image':return get('#note-img-input').click();
      case 'source':return sourcePanel();
      case 'scratch':return scratchPanel()?scratchPanel().remove():notebookScratch(mount,topic,insert);
      case 'template':return noteTemplates(blocks,insert);
      case 'symbol':case 'link':slash=null;return chooseText(key);
      case 'annotate':return editNoteImage(canvas().children[index()].querySelector('img'),b,
        data=>{Object.assign(b,data);commit();},assistant);
    }
    if(key.startsWith('hl-')) {
      if(!['p','check','h2'].includes(b?.type)) return showToast('Поставьте курсор в абзац');
      const hl=PARAGRAPH_HIGHLIGHTS.find(h=>h.key===key.slice(3));
      b.highlight=hl.key;b.label=hl.badge;commit(b.id);return;
    }
    if(!Object.hasOwn(notebookTools,key)) return format(key);
    if(['ol','ul'].includes(key) && b?.type==='p' && !slash) {
      b.list=b.list===key?'':key;b.indent=0;commit(b.id);return;
    }
    let item=createStudyBlock(key)||{type:key,id:uid('blk'),html:''};
    if(key==='table') item=createDefaultTableBlock();
    if(key==='spoiler') Object.assign(item,{title:'',open:true});
    if(key==='formula'){item.latex='';editingFormulaId=item.id;}
    insert([item]);
  }

  async function printNote() {
    const copy=canvas().cloneNode(true);
    copy.id='nb-print';copy.classList.add('nb-read');
    copy.style.cssText=get('.editor-shell').style.cssText;
    copy.querySelectorAll('button:not(.nb-link),.adv-table-bar,.nb-grid .nb-row .nb-chip,input,.formula-card [data-insert-tex]').forEach(x=>x.remove());
    copy.querySelectorAll('[contenteditable]').forEach(x=>x.contentEditable='false');
    const urls=[];
    try {
      for(const img of copy.querySelectorAll('img[data-media]')) {
        const blob=await store.getImage(img.dataset.media);
        if(!blob) throw Error('Одно из изображений недоступно.');
        img.src=URL.createObjectURL(blob);urls.push(img.src);
      }
      // Measure before print styles hide the live canvas.
      for(const chart of copy.querySelectorAll('.ct-map')) {
        const live=canvas().querySelector('[data-index="'+chart.closest('.nb-block').dataset.index+'"] .ct-map');
        if(live?.offsetWidth) {
          chart.style.width=live.offsetWidth+'px';
          chart.style.zoom=Math.min(1,670/live.offsetWidth,925/live.offsetHeight);
        }
      }
      document.body.append(copy);
      await Promise.all([...copy.querySelectorAll('img')].map(img=>img.decode()));
      window.print();
    } catch(e) {showToast(e.message);}
    finally {copy.remove();urls.forEach(url=>URL.revokeObjectURL(url));}
  }

  function moveDialog(i) {
    const end=sectionEnd(blocks,i);
    notebookDialog(blocks[i].type==='h2'?'Переместить раздел':'Переместить блок',
      `<div class="nb-row">${i?'<button class="btn btn-soft" data-step="-1">↑ Выше</button>':''}
      ${end<blocks.length?'<button class="btn btn-soft" data-step="1">↓ Ниже</button>':''}</div>
      <small>Или вставить перед блоком</small><div class="study-list">${blocks.map((b,j)=>j>=i && j<=end?'':`<button class="note-result" data-before="${j}">${j+1}. ${escapeHtml(blockText(b).slice(0,70)||notebookTools[b.type]||'Блок')}</button>`).join('')}
      <button class="note-result" data-before="${blocks.length}">В конец</button></div>`,(sheet,close)=>{
        sheet.querySelectorAll('[data-step],[data-before]').forEach(btn=>btn.onclick=()=>{
          let dest=+btn.dataset.before;
          if(btn.dataset.step==='1') dest=sectionEnd(blocks,end);
          if(btn.dataset.step==='-1') {
            dest=i-1;
            if(blocks[i].type==='h2') while(dest>0 && !['h2','h1'].includes(blocks[dest].type)) dest--;
          }
          close();if(moveNoteBlocks(blocks,i,dest)) commit();
        });
      });
  }
  function click(e) {
    const target=e.target;
    const modeBtn=target.closest('[data-mode]');
    if(modeBtn){
      reader=false;
      mode=modeBtn.dataset.mode;revealed.clear();hiddenColumns.clear();editingFormulaId=null;
      if(!writing()) reference=null;
      redraw();return;
    }
    const wrap=target.closest('.nb-block'),i=Number(wrap?.dataset.index),b=blocks[i];
    if(b)activeBlockId=b.id;
    const tool=target.closest('[data-tool]');
    if(tool)return runTool(tool.dataset.tool);
    const jump=target.closest('[data-jump]');
    if(jump)return jumpToBlock(+jump.dataset.jump);
    if(!b)return;
    const fold=target.closest('[data-fold]');
    if(fold){if(folded.has(b.id)) folded.delete(b.id);else folded.add(b.id);redraw();return;}
    if(target.closest('[data-topic]')) return go(subject.topics.find(t=>t.title===target.closest('[data-topic]').dataset.topic));
    if(mode==='review'){
      const gap=target.closest('.note-gap,.nb-conceal');
      if(gap) {gap.classList.toggle('nb-shown');return;}
      if(target.matches('.nb-mask')) return target.remove();
    }
    if(target.closest('[data-toggle-spoiler]')){
      if(!writing()){if(revealed.has(b.id))revealed.delete(b.id);else revealed.add(b.id);}
      else {b.open=!b.open;persistSilent();}
      redraw();return;
    }
    const tree=target.closest('[data-tree]');
    if(tree && b.type==='chronology') {
      const action=tree.dataset.tree;
      if(action==='fit') {
        if(fittedTrees.has(b.id))fittedTrees.delete(b.id);
        else fittedTrees.add(b.id);
        watchChronologySize(wrap.querySelector('.ct-scroll'),fittedTrees.has(b.id));
        return;
      }
      if(action==='switch' && mode==='review') {
        hiddenColumns.set(b.id,!hiddenColumns.get(b.id));redraw();return;
      }
      if(writing())openChronologyNode(b,action,+tree.dataset.node,selected=>{
        commit();
        revealRelative(canvas().children[i],selected);
      });
      return;
    }
    const grid=target.closest('[data-grid]');
    if(grid){
      const {grid:op,row}=grid.dataset;
      if(op==='alternate'){hiddenColumns.set(b.id,hiddenColumns.get(b.id)===1?0:1);redraw();return;}
      if(writing()){updateStudyBlock(b,op,+row);commit();}return;
    }
    if(!writing())return;
    if(target.closest('[data-move]'))return moveDialog(i);
    if(target.closest('[data-comment]')){b.comments.splice(+target.closest('[data-comment]').dataset.comment,1);commit();return;}
    if(target.closest('[data-del-block]')){
      if(blocks.length<=1)return showToast('Оставьте хотя бы один блок');
      blocks.splice(i,1);activeBlockId=blocks[Math.max(0,i-1)].id;commit();return;
    }
    if(target.closest('[data-toggle-check]')){b.checked=!b.checked;commit();}
  }

  // Keep the keyboard, toolbar and all unrelated blocks mounted while typing.
  function finishLineEdit(layout,from,field,{oldRow,atEnd=false}={}) {
    // Transfer focus before removing an empty row so the keyboard stays open.
    field.focus({preventScroll:true});
    oldRow?.remove();
    getSelection().collapse(field,atEnd?field.childNodes.length:0);
    rememberSelection();
    const rows=canvas().children;
    for(let i=from;i<layout.length;i++) {
      const {b,hidden,collapsed,bullet}=layout[i],row=rows[i];
      if(+row.dataset.index!==i) row.dataset.index=i;
      if(row.hidden!==hidden) row.hidden=hidden;
      if(b.type==='h2') {
        const fold=row.querySelector('[data-fold]');
        if(fold.getAttribute('aria-expanded')!==String(!collapsed)) {
          fold.setAttribute('aria-expanded',String(!collapsed));
          fold.textContent=collapsed?'▸':'▾';
        }
      }
      if(b.list) {
        const label=row.querySelector('.nb-bullet');
        if(label.textContent!==bullet) label.textContent=bullet;
      }
    }
    get('.editor-footer span').textContent=blockCount();
    slash=null;
    persistSilent();
    updateOutline();
    revealNoteLine(field,atEnd);
  }

  function insertParagraph(e) {
    const field=e.target.closest('.note-editable[data-field="html"]');
    if(!field || !e.cancelable || e.isComposing || e.defaultPrevented) return;
    const row=field.closest('.nb-block'),i=+row.dataset.index,b=blocks[i];
    if(b.type==='spoiler') return;
    const command=get('.nb-menu:not([hidden]) .current');
    if(command) {e.preventDefault();command.click();return;}
    const sel=getSelection(),r=sel.rangeCount && sel.getRangeAt(0);
    if(!r || rangeField(r)!==field) return;
    e.preventDefault();
    const exitList=(b.list||b.type==='check') && !field.textContent.trim();
    if(exitList) {
      b.list='';b.type='p';b.indent=0;
    } else {
      r.deleteContents();
      const tail=document.createRange();tail.selectNodeContents(field);tail.setStart(r.startContainer,r.startOffset);
      const temp=document.createElement('div');temp.append(tail.extractContents());
      b.html=field.innerHTML;
      const item={id:uid('blk'),type:b.type==='check'?'check':'p',html:temp.innerHTML,list:b.list,indent:b.indent};
      folded.delete(b.id);
      blocks.splice(i+1,0,item);
    }
    const layout=sectionLayout();
    row.insertAdjacentHTML('afterend',renderSection(layout[exitList?i:i+1]));
    const next=row.nextElementSibling.querySelector('.note-editable');
    finishLineEdit(layout,i,next,{oldRow:exitList?row:null});
  }

  function keydown(e) {
    if(!writing() || e.isComposing || e.target.closest('.nb-scratch')) return;
    if(e.target.matches('.ct-label') && ['Enter',' '].includes(e.key)) {
      e.preventDefault();e.target.click();return;
    }
    if((e.ctrlKey||e.metaKey) && ['KeyZ','KeyY'].includes(e.code)){
      e.preventDefault();undo(e.shiftKey||e.code==='KeyY');return;
    }
    const menu=get('.nb-menu');
    if(!menu.hidden) {
      const current=menu.querySelector('.current');
      if(e.key==='Escape'){menu.hidden=true;slash=null;e.preventDefault();return;}
      if(['ArrowDown','ArrowUp','Enter'].includes(e.key)) {
        e.preventDefault();
        if(e.key==='Enter')return current.click();
        const next=e.key==='ArrowDown'?current.nextElementSibling||menu.firstElementChild:current.previousElementSibling||menu.lastElementChild;
        current.classList.remove('current');next.classList.add('current');next.scrollIntoView({block:'nearest'});return;
      }
    }
    if(e.key==='Enter' && !e.shiftKey) return insertParagraph(e);
    const field=e.target.closest('.note-editable[data-field="html"]'), b=active();
    if(!field || !b || b.type==='spoiler')return;
    if(e.key==='Tab' && b.list) {
      e.preventDefault();b.indent=Math.max(0,Math.min(5,(b.indent||0)+(e.shiftKey?-1:1)));commit(b.id);return;
    }
    if(e.key==='Backspace' && !field.textContent && index()>0) {
      e.preventDefault();
      const i=index(),row=field.closest('.nb-block'),prev=row.previousElementSibling;
      const previous=!prev.hidden && prev.querySelector('.note-block .note-editable[data-field="html"]');
      blocks.splice(i,1);
      if(!previous) {activeBlockId=blocks[i-1].id;commit(activeBlockId);return;}
      finishLineEdit(sectionLayout(),i,previous,{oldRow:row,atEnd:true});
    }
  }


  function bindEditorEvents(focusBlockId) {
    mount.onclick=click;mount.onkeydown=keydown;
    mount.onmousedown=e=>{if(e.target.closest('[data-tool]'))e.preventDefault();};
    mount.onpointerdown=e=>{
      if(!e.target.closest('.nb-menu,[data-tool="insert"]')){get('.nb-menu').hidden=true;slash=null;}
      if(e.target.closest('.nb-float')) e.preventDefault();
    };
    if(!writing())return;
    get('#note-img-input').onchange=e=>insertImageFile(e.target.files?.[0]);
    get('#btn-clear-note').onclick=()=>{
      if(confirm('Удалить весь конспект этой темы?'))store.clearTopicNote(topic.id);
    };
    const area=canvas();
    // Soft keyboards may send insertParagraph without an Enter keydown.
    area.onbeforeinput=e=>{
      if(e.inputType==='insertParagraph') insertParagraph(e);
    };
    area.onpaste=e=>{
      const image=[...e.clipboardData.items].find(x=>x.type.startsWith('image/'));
      if(image){e.preventDefault();insertImageFile(image.getAsFile());return;}
      if(e.target.closest('[contenteditable]')){
        e.preventDefault();
        const html=e.clipboardData.getData('text/html');
        if(html && e.target.closest(fields)) document.execCommand('insertHTML',false,cleanNoteHtml(html));
        else document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));
      }
    };
    area.ondragstart=e=>{
      const handle=e.target.closest('[data-move]');
      if(!handle)return;
      dragIndex=+handle.closest('.nb-block').dataset.index;
      e.dataTransfer.setData('text/plain',String(dragIndex));
      e.dataTransfer.effectAllowed='move';
    };
    const clearDrop=()=>area.querySelectorAll('.drop-before,.drop-after').forEach(x=>x.classList.remove('drop-before','drop-after'));
    area.ondragover=e=>{
      if(dragIndex<0)return;
      e.preventDefault();clearDrop();
      const el=e.target.closest('.nb-block');
      if(el)el.classList.add(e.clientY<el.getBoundingClientRect().top+el.offsetHeight/2?'drop-before':'drop-after');
    };
    area.ondragend=()=>{clearDrop();dragIndex=-1;};
    area.ondrop=e=>{
      if(dragIndex<0)return;
      e.preventDefault();
      const el=e.target.closest('.nb-block');
      const dest=el?+el.dataset.index+Number(el.classList.contains('drop-after')):blocks.length;
      const from=dragIndex;area.ondragend();if(moveNoteBlocks(blocks,from,dest))commit();
    };
    area.addEventListener('focusin',e=>{
      const el=e.target.closest('[data-bid],[data-tbid],[data-formula-input]');
      if(!el)return;
      const d=el.dataset;activeBlockId=d.bid||d.tbid||d.formulaInput;
      activeCellCoords=el.matches('.cell-editable')?{blockId:d.tbid,r:+d.r,c:+d.c}:null;
    });
    // Keep focus on the same row while typing. Sort when leaving the timeline.
    area.addEventListener('focusout',e=>{
      const grid=e.target.closest('.nb-timeline');
      if(!grid || grid.contains(e.relatedTarget)) return;
      const b=blocks.find(item=>item.id===e.target.dataset.tbid);
      if(b?.type!=='timeline' || grid.querySelectorAll('.nb-grid-row').length!==b.rows.length)return;
      const old=b.rows.slice();
      updateStudyBlock(b,'sort');
      if(b.rows.every((row,i)=>row===old[i]))return;
      const nodes=grid.querySelectorAll('.nb-grid-row');
      b.rows.forEach((row,i)=>{
        const el=nodes[old.indexOf(row)];
        el.querySelectorAll('[data-r]').forEach(x=>x.dataset.r=i);
        el.querySelectorAll('[data-row]').forEach(x=>x.dataset.row=i);
        grid.append(el);
      });
      persistSilent();
    });
    area.oninput=e=>{
      const el=e.target;
      if(!el.matches('[contenteditable]'))return;
      activeBlockId=el.dataset.bid||el.dataset.tbid;
      const b=active();
      if(!b)return;
      if(el.matches('.cell-editable')) b.rows[+el.dataset.r][+el.dataset.c].html=el.innerHTML;
      else if(el.dataset.field==='html')b.html=el.innerHTML;
      else b[el.dataset.field]=el.textContent;
      persistSilent(b.id+':'+el.dataset.field+':'+el.dataset.r+':'+el.dataset.c);
      if(['h1','h2'].includes(b.type))updateOutline();
      if(b.type==='p' && /^\/[а-яёa-z]*$/i.test(el.textContent)) {
        rememberSelection();slash=b.id;showInsert(el.textContent.slice(1));
      }else {slash=null;get('.nb-menu').hidden=true;}
    };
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
          persistSilent(bid);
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

    if (focusBlockId) {
      const targetEl =
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"][data-field="html"]`) ||
        mount.querySelector(`.note-editable[data-bid="${focusBlockId}"]`) ||
        mount.querySelector(`[data-formula-input="${focusBlockId}"]`) ||
        mount.querySelector(`.cell-editable[data-tbid="${focusBlockId}"]`);
      if (targetEl) {
        targetEl.focus();
        if (targetEl.isContentEditable) placeCaretAtEnd(targetEl);
      }
    }
  }

  function syncActiveDomContent() {
    if(!writing()) return;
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


  const controller=new AbortController();
  const observer=new MutationObserver(()=>{
    if(!mount.isConnected){treeSizes.disconnect();controller.abort();observer.disconnect();}
  });
  observer.observe(document.getElementById('app'),{childList:true,subtree:true});
  document.addEventListener('selectionchange',rememberSelection,{signal:controller.signal});
  document.addEventListener('keydown',e=>{
    if(reader && e.key==='Escape' && !document.querySelector('#active-modal-sheet')) return runTool('reader');
    if(e.target===document.body && !document.querySelector('#active-modal-sheet'))keydown(e);
  },{signal:controller.signal});
  window.addEventListener('scroll',()=>{
    if(!mount.isConnected)return;
    get('.nb-float').hidden=true;
    highlightHeading();
  },{signal:controller.signal,passive:true});
  redraw();
  if(Number.isInteger(noteIndex)) jumpToBlock(noteIndex);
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
              <button type="button" class="tool-btn" style="height:26px; font-size:11.5px; background:var(--bg-card);"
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
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:var(--bg-card);" data-tbid="${b.id}" data-tbl-action="add-row">+ Строка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:var(--bg-card);" data-tbid="${b.id}" data-tbl-action="add-col">+ Столбец</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:var(--bg-card);" data-tbid="${b.id}" data-tbl-action="del-row">− Строка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:var(--bg-card);" data-tbid="${b.id}" data-tbl-action="del-col">− Столбец</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:${b.hasHeader ? 'var(--ios-blue-soft)' : 'var(--bg-card)'}; color:${b.hasHeader ? 'var(--ios-blue)' : 'inherit'};" data-tbid="${b.id}" data-tbl-action="toggle-header">Шапка</button>
            <button type="button" class="tool-btn" style="height:27px; font-size:12px; background:${b.firstColAccent ? 'var(--ios-blue-soft)' : 'var(--bg-card)'}; color:${b.firstColAccent ? 'var(--ios-blue)' : 'inherit'};" data-tbid="${b.id}" data-tbl-action="toggle-firstcol">1-й столбец</button>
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
  return `Составь глубокий, структурированный конспект по предмету «${subject.name}» на тему «${topic.title}» для подготовки к ${examContext(subject)}
Верни ТОЛЬКО валидный JSON-массив блоков конспекта (без лишнего текста) строго из следующих типов блоков:

[
  { "type": "h1", "html": "${topic.title}" },
  { "type": "p", "highlight": "amber", "label": "Определение", "html": "<b>Термин</b> — точное определение..." },
  { "type": "p", "highlight": "blue", "label": "Правило", "html": "Ключевая закономерность..." },
  { "type": "p", "highlight": "rose", "label": "Ловушка ${examLabel(subject)}", "html": "На чём чаще всего теряют баллы..." },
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
  { "type": "timeline", "rows": [["Дата", "Событие"], ["Дата", "Событие"]] },
  { "type": "chain", "rows": [["Причина"], ["Следствие"], ["Вторая ветвь"]], "levels": [0, 1, 1] },
  { "type": "columns", "rows": [["Левая колонка", "Правая колонка"]] },
  { "type": "spoiler", "title": "Проверь себя: вопрос по теме?", "html": "Точный ответ под спойлером" },
  { "type": "check", "checked": false, "html": "Что обязательно выучить по теме" }
]

Допустимые highlight у абзаца "p": "" (обычный), "amber" (определение), "blue" (правило), "rose" (ловушка/важно), "green" (пример/аргумент), "gray" (врезка).
Допустимые tint у ячеек таблицы: "", "green", "yellow", "rose", "blue".
Для разветвлённой хронологии можно использовать ещё один тип блока. ${chronologyPrompt}
Используй только подходящие к теме блоки. В timeline пиши даты в хронологическом порядке без шапки. Для самопроверки оберни несколько ключевых слов в <span class='note-gap'>...</span>. Маркеры: ${notebookSettings().markers.map(([k,label])=>'inline-marker-'+k+' — '+label).join(', ')}.
ВАЖНО для валидности JSON: внутри полей "html" используй русские кавычки «...» или одинарные '...' в HTML-атрибутах (например <span class='inline-marker-yellow'>...</span>), не забывай запятые между объектами массива.
Исходный материал (если пусто — составь эталонный конспект по кодификатору ${examLabel(subject)}):
[ВСТАВЬ СЮДА ТЕКСТ ИЛИ ОСТАВЬ ПУСТЫМ]`;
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
