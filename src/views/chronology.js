import {escapeHtml} from '../utils/helpers.js';
import {notebookDialog} from './noteTools.js';
import {renderFamilyMap,openFamilyPerson} from './familyTree.js';
import {normalizeChronology,chronologyExample,layoutChronology,editChronology,chronologyDescendants} from '../utils/chronology.js';

const treeButton=(action,label,index=0,title=label)=>
  `<button type="button" class="nb-chip" data-tree="${action}" data-node="${index}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">${label}</button>`;

export function renderChronology(b,mode,hideNames=false) {
  const write=mode==='write',review=mode==='review';
  const family=b.kind==='family';
  const help=family?'Нажмите на имя для правки или на + для добавления родственника.':
    'Нажмите на запись, чтобы изменить её. Кнопка + продолжает линию или создаёт ещё одну ветвь.';
  return `<div class="note-block ct-block ${family?'ft-block':''}" data-btype="chronology">
    <div class="nb-row ct-heading"><strong>${escapeHtml(b.title)}</strong>
      <button type="button" class="nb-chip" data-tree="fit" hidden>Вместить</button>
      ${write?treeButton('title','Название')+`<button data-del-block="${escapeHtml(b.id)}" aria-label="Удалить дерево">×</button>`:''}
      ${review?treeButton('switch',hideNames?'Скрыть даты':'Скрыть имена'):''}
    </div>
    ${write?`<small class="ct-help">${help}</small>`:''}
    ${family?renderFamilyMap(b,mode,hideNames):renderChronologyMap(b,write,review,hideNames)}
  </div>`;
}

function renderChronologyMap(b,write,review,hideNames) {
  const {points,children,width}=layoutChronology(b.nodes);
  const pct=x=>(x*100/width)+'%';
  const periods=new Map();
  const wires=[],labels=[];
  for(const p of points) {
    const {name,dates,period}=b.nodes[p.i];
    const y=2*p.y+1;
    const left=pct(p.x), mid=pct(p.x+.5);
    const family=children[p.i];
    if(family.length) {
      const first=points[family[0]].x+.5, last=points[family.at(-1)].x+.5;
      wires.push(`<div class="ct-wire" aria-hidden="true" style="grid-row:${y+1}">
        <i class="ct-stem" style="left:${mid}"></i>
        <i class="ct-cross" style="left:${pct(first)};width:${pct(last-first)}"></i>
        ${family.map(j=>`<i class="ct-end" style="left:${pct(points[j].x+.5)}"></i>`).join('')}</div>`);
    }
    const group=period && periods.get(period);
    if(period) {
      if(!group) periods.set(period,new Map());
      const levels=periods.get(period);
      if(!levels.has(y)) levels.set(y,[]);
      levels.get(y).push(p.x);
    }
    const text=(s,hide,cls)=>`<span class="${cls}${review && hide?' nb-conceal':''}">${escapeHtml(s)}</span>`;
    labels.push(`<div class="ct-item" data-position="${p.i}" style="grid-row:${y};margin-left:${left};width:${pct(1)}">
      <div class="ct-label" ${write?`data-tree="edit" data-node="${p.i}" role="button" tabindex="0" title="Изменить запись и связи"`:''}>
        ${text(name||'Без названия',hideNames,'ct-name')}
        ${dates?text(dates,!hideNames,'ct-dates'):''}
        ${period && !group?`<span class="ct-period">${escapeHtml(period)}</span>`:''}
      </div>
      ${write?treeButton('add','+',p.i,'Добавить ветвь от «'+name+'»'):''}
    </div>`);
  }
  // Follow the outline of each period instead of enclosing unrelated names.
  const frames=[];
  for(const levels of periods.values()) {
    const bands=new Map();
    for(const [y,xs] of levels) {
      const row=[];
      for(const x of xs.sort((a,b)=>a-b)) {
        if(row.length && row.at(-1).right===x) row.at(-1).right=x+1;
        else row.push({left:x,right:x+1});
      }
      bands.set(y,row);
      for(const {left,right} of row) frames.push(`<div class="ct-frame" aria-hidden="true"
        style="grid-row:${y};margin-left:${pct(left)};width:${pct(right-left)}"></div>`);
    }
    for(const [y,row] of bands) for(const band of row) for(const prev of bands.get(y-2)||[]) {
      const left=Math.max(prev.left,band.left),right=Math.min(prev.right,band.right);
      if(right>left) frames.push(`<div class="ct-join" aria-hidden="true" style="grid-row:${y-1};margin-left:${pct(left)};width:${pct(right-left)}"></div>`);
    }
  }
  return `<div class="ct-scroll"><div class="ct-map" style="--columns:${width}">
      ${frames.join('')}${wires.join('')}${labels.join('')}
    </div></div>`;
}

export function watchChronologySize(viewport,fit) {
  const map=viewport.firstElementChild;
  const button=viewport.parentElement.querySelector('[data-tree=fit]');
  const family=map.classList.contains('ft-map');
  const width=family?map.offsetWidth:Number(map.style.getPropertyValue('--columns'))*190;
  button.hidden=viewport.clientWidth>=width;
  button.textContent=fit?'100%':'Вместить';
  map.style.zoom=fit && viewport.clientWidth?Math.min(1,viewport.clientWidth/width):1;
  if(family && viewport.clientWidth && !viewport.dataset.positioned) {
    viewport.dataset.positioned='true';
    if(!map.querySelector('.note-hit')) viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
  }
}

function treeInput(key,label,value='',hint='',extra='') {
  return `<label>${label}<input class="ege-input" name="${key}" value="${escapeHtml(value)}"
    placeholder="${escapeHtml(hint)}" ${extra}></label>`;
}

function treeForm(title,body,save) {
  notebookDialog(title,`<form class="ct-form">${body}
    <div role="status"></div><button class="btn btn-primary" type="submit">Сохранить</button>
    </form>`,(sheet,close)=>{
    const form=sheet.querySelector('form');
    function submit(action) {
      try {
        save(action,Object.fromEntries(new FormData(form)));
        close();
      } catch(e) { form.querySelector('[role=status]').textContent=e.message; }
    }
    form.onsubmit=e=>{e.preventDefault();submit('save');};
    form.querySelectorAll('[data-tree]').forEach(btn=>btn.onclick=()=>submit(btn.dataset.tree));
    form.querySelector('input[name=name],input[name=title]')?.focus();
  });
}

export function startChronology(insert) {
  treeForm('Хронологическое дерево',`
    <button type="button" class="btn btn-soft-blue" data-tree="example">Вставить пример с князьями · 1276–1613</button>
    <small>Или начните свою схему с первой записи.</small>
    ${treeInput('name','Имя или событие','','Даниил Александрович','required')}
    ${treeInput('dates','Дата или период','','1276–1303')}
    ${treeInput('title','Название схемы','','Хронологическое дерево')}`,
    (action,values)=>{
      const block=action==='example'?chronologyExample():normalizeChronology({
        title:values.title.trim(),nodes:[{name:values.name,dates:values.dates,parent:null}]
      });
      if(!block) throw Error('Введите имя или событие.');
      insert([block]);
    });
}

export function openChronologyNode(b,action,i,done) {
  if(action==='title') {
    treeForm('Название схемы',treeInput('title','Название',b.title,'','required'),(_,values)=>{
      b.title=values.title.trim()||(b.kind==='family'?'Семейное древо':'Хронологическое дерево');done();
    });
    return;
  }
  if(b.kind==='family') return openFamilyPerson(b,action,i,done);
  const n=b.nodes[i],editing=action==='edit';
  const current=editing?n:{};
  const below=chronologyDescendants(b.nodes,i);
  const options=b.nodes.map((item,k)=>below.has(k)?'':`<option value="${k}" ${n.parent===k?'selected':''}>
    ${escapeHtml(item.name+' '+item.dates)}</option>`).join('');
  const siblings=b.nodes.map((item,k)=>item.parent===n.parent?k:-1).filter(k=>k>=0);
  const periods=[...new Set(b.nodes.map(item=>item.period).filter(Boolean))];
  const title=editing?'Изменить запись':action==='above'?'Вставить предшественника':'Продолжить ветвь';
  treeForm(title,`
    ${editing?'':`<small>${action==='above'?'Перед':'После'} «${escapeHtml(n.name)}»</small>`}
    ${treeInput('name','Имя или событие',current.name,'Название','required')}
    ${treeInput('dates','Дата или период',current.dates,'Например, 1389–1425')}
    ${editing && n.parent!==null?`<label>Стрелка от<select class="ege-input" name="parent">${options}</select></label>`:''}
    ${treeInput('period','Общая рамка',current.period,'Название периода','list="ct-periods"')}
    <datalist id="ct-periods">${periods.map(s=>`<option value="${escapeHtml(s)}"></option>`).join('')}</datalist>
    <small>Одинаковое название объединяет записи в одну рамку.</small>
    ${editing?`<div class="nb-row">
      ${treeButton('above','Вставить перед')}
      ${i!==siblings[0]?treeButton('left','← Влево'):''}
      ${i!==siblings.at(-1)?treeButton('right','Вправо →'):''}
      ${i!==0 || b.nodes.filter(item=>item.parent===0).length===1?treeButton('delete','Удалить запись'):''}
    </div>`:''}`,(op,values)=>{
      if(op==='above') {
        queueMicrotask(()=>openChronologyNode(b,'above',i,done));
        return;
      }
      if(values.parent!==undefined)values.parent=Number(values.parent);
      const change=editChronology(b.nodes,op==='save'?action:op,i,values);
      b.nodes=change.nodes;
      done(change.selected);
    });
}
