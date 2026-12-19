import {uid} from './helpers.js';
import {normalizeFamily,familyText} from './familyTree.js';

export const chronologyPrompt = '{"type":"chronology","title":"Название схемы","nodes":[{"name":"Начало","dates":"Годы","parent":null},{"name":"Первая ветвь","dates":"Годы","parent":0},{"name":"Вторая ветвь","dates":"Годы","parent":0}]}. У каждой записи name и dates — строки, parent — индекс предшественника в nodes с нуля. Только у первой записи parent равен null. Для общей рамки укажи одинаковую строку period у входящих в неё записей. Сохрани ветвление и все даты.';

export function normalizeChronology(raw) {
  if(raw?.kind==='family') return normalizeFamily(raw);
  if (!Array.isArray(raw?.nodes) || !raw.nodes.length || raw.nodes.length > 500) return null;
  const nodes = [];
  for (const [i,n] of raw.nodes.entries()) {
    if (typeof n?.name !== 'string' || !n.name.trim() ||
        (i === 0 ? n.parent !== null : !Number.isInteger(n.parent) || n.parent < 0 || n.parent >= i)) return null;
    nodes.push({name:n.name.trim(), dates:String(n.dates ?? '').trim(),
      parent:n.parent, period:typeof n.period === 'string' ? n.period.trim() : ''});
  }
  return {id:uid('tree'),type:'chronology',title:String(raw.title || 'Хронологическое дерево'),nodes};
}

// Transcription of the study sheet, including the dates used on it.
export function chronologyExample() {
  const war = 'Династическая война за власть';
  const lines = [
    ['Даниил Александрович','1276–1303',null],
    ['Юрий','1303–1325',0], ['Иван I Калита','1325–1340',0],
    ['Семён Гордый','1340–1353',2], ['Иван II Красный','1353–1359',2],
    ['Дмитрий Донской','1359–1389',4],
    ['Василий I','1389–1425',5], ['Юрий Звенигородский','1433–1434',5,war],
    ['Василий II Тёмный','1425–1462',6,war], ['Василий Косой','1434',7,war],
    ['Дмитрий Шемяка','1446–1447',7,war], ['Иван III','1462–1505',8],
    ['Василий III','1505–1533',11], ['Иван IV Грозный','1533–1584',12],
    ['Фёдор','1584–1598',13], ['Борис Годунов','1598–1605',14],
    ['Лжедмитрий I','1605–1606',15], ['Василий Шуйский','1606–1610',16],
    ['Семибоярщина','1610–1613',17]
  ];
  return normalizeChronology({title:'От Даниила Александровича до Семибоярщины',
    nodes:lines.map(([name,dates,parent,period])=>({name,dates,parent,period}))});
}

export function chronologyText(b) {
  if(b.kind==='family') return familyText(b);
  return [b.title,...b.nodes.map((n,i)=>[
    (i+1)+'.', n.name, n.dates, n.parent===null?'':'← '+(n.parent+1)+'. '+b.nodes[n.parent].name,
    n.period
  ].filter(Boolean).join(' '))].join('\n');
}

export function chronologyDescendants(nodes,i) {
  const set=new Set([i]);
  for (let j=i+1;j<nodes.length;j++) if(set.has(nodes[j].parent)) set.add(j);
  return set;
}

// Reindex in traversal order after every structural edit. This also guarantees
// that the prompt format always has parent indexes before their descendants.
export function editChronology(nodes,action,index,values={}) {
  const rows=structuredClone(nodes);
  const old=rows[index];
  if (!old) throw Error('Запись не найдена.');
  const fields={name:values.name?.trim(),dates:values.dates?.trim()||'',period:values.period?.trim()||''};
  let focus=index;
  if (['add','edit','above'].includes(action) && !fields.name) throw Error('Введите имя или событие.');
  if (action==='add' || action==='above') {
    if(rows.length>=500) throw Error('В дереве уже 500 записей. Начните новое дерево.');
    focus=rows.length;
    rows.push({...fields,parent:action==='above'?old.parent:index});
    if(action==='above') old.parent=focus;
  } else if (action==='edit') {
    const parent=values.parent===undefined ? old.parent : values.parent;
    if (old.parent!==null && (!rows[parent] || chronologyDescendants(rows,index).has(parent)))
      throw Error('Выберите предшественника вне этой ветви.');
    Object.assign(old,fields,{parent:old.parent===null?null:parent});
  } else if (action==='delete') {
    const children=rows.filter(n=>n.parent===index);
    if(old.parent===null && children.length!==1) throw Error('У начала дерева должен остаться один преемник.');
    for(const n of children) n.parent=old.parent;
    focus=old.parent ?? rows.indexOf(children[0]);
    rows[index]=null;
  }
  const children=rows.map(()=>[]);
  let root;
  rows.forEach((n,j)=>{
    if(!n)return;
    if(n.parent===null)root=j;
    else children[n.parent].push(j);
  });
  if(action==='left' || action==='right') {
    const siblings=children[old.parent] || [];
    const p=siblings.indexOf(index),q=p+(action==='left'?-1:1);
    if(p>=0 && q>=0 && q<siblings.length) [siblings[p],siblings[q]]=[siblings[q],siblings[p]];
  }
  const result=[];
  let selected;
  function visit(j,parent) {
    const next=result.length;
    if(j===focus)selected=next;
    result.push({...rows[j],parent});
    for(const child of children[j]) visit(child,next);
  }
  visit(root,null);
  return {nodes:result,selected};
}

// Pack adjacent subtrees using the occupied horizontal interval of each level.
// A column is one label wide. Only siblings sharing a level need clearance.
export function layoutChronology(nodes) {
  const children=nodes.map(()=>[]);
  nodes.forEach((n,i)=>{if(n.parent!==null)children[n.parent].push(i);});
  function layout(i) {
    const points=[], bounds=[], centers=[];
    for(const child of children[i]) {
      const branch=layout(child);
      let offset=0;
      branch.bounds.forEach(([left],level)=>{
        if(bounds[level]) offset=Math.max(offset,bounds[level][1]+1-left);
      });
      for(const p of branch.points) points.push({i:p.i,x:p.x+offset,y:p.y+1});
      branch.bounds.forEach(([l,r],level)=>{
        bounds[level]=[bounds[level]?.[0]??l+offset,r+offset];
      });
      centers.push(branch.points[0].x+offset);
    }
    const x=centers.length?(centers[0]+centers.at(-1))/2:0;
    return {points:[{i,x,y:0},...points],bounds:[[x,x],...bounds]};
  }
  const points=layout(0).points.sort((a,b)=>a.i-b.i);
  const width=Math.max(...points.map(p=>p.x))+1;
  return {points,children,width};
}
