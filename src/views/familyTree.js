import {escapeHtml} from '../utils/helpers.js';
import {familyExample,normalizeFamily,editFamily,layoutFamily} from '../utils/familyTree.js';
import {notebookDialog} from './noteTools.js';

export function renderFamilyMap(tree,mode,hideNames) {
  const {points,families,width}=layoutFamily(tree);
  const x=i=>points[i].x+.5;
  const pct=v=>100*v/width+'%';
  const lines=[];
  const lanes=new Map();
  // Give overlapping sibling bars separate tracks in the gap between rows.
  for(const {parents,children,couple,y} of families) {
    const xs=parents.map(x);
    const left=Math.min(...xs),right=Math.max(...xs),middle=(left+right)/2;
    const kids=children.map(x);
    const low=Math.min(middle,...kids),high=Math.max(middle,...kids);
    const row=2*y+1;
    const wide=right-left>1.001;
    const heart=couple?'<b>♥</b>':'';
    if(parents.length===2 && !wide) {
      lines.push(`<div aria-hidden="true" class="ft-pair ${couple?'partners':''} ${kids.length?'':'no-kids'}"
        style="grid-row:${row};left:${pct(left)};width:${pct(right-left)}">${heart}</div>`);
    }
    if(!kids.length && !wide) continue;
    if(!lanes.has(y)) lanes.set(y,[]);
    const tracks=lanes.get(y);
    let lane=tracks.findIndex(ranges=>ranges.every(([a,b])=>high<a || low>b));
    if(lane<0) {lane=tracks.length;tracks.push([]);}
    tracks[lane].push([low,high]);
    const bar=24+lane*15;
    lines.push(`<div class="ft-links" aria-hidden="true" style="grid-row:${row+1};--bar:${bar}px;min-height:${bar+22}px">
      ${wide?`<span class="ft-bridge ${couple?'partners':''}" style="left:${pct(left)};width:${pct(right-left)}">${heart}</span>`:''}
      ${kids.length?`<i class="ft-stem" style="left:${pct(middle)};top:${wide?12:0}px"></i>
        <i class="ft-branch" style="left:${pct(low)};width:${pct(high-low)}"></i>
        ${kids.map(k=>`<i class="ft-child" style="left:${pct(k)}"></i>`).join('')}`:''}
    </div>`);
  }
  const write=mode==='write';
  const text=(s,hide,cls)=>`<span class="${cls}${mode==='review' && hide?' nb-conceal':''}">${escapeHtml(s)}</span>`;
  const labels=points.map(({i,y,x:pos})=>{
    const n=tree.nodes[i];
    return `<div class="ft-item" data-position="${i}" style="grid-row:${2*y+1};margin-left:${pct(pos)};width:${pct(1)}">
      <div class="ct-label" ${write?`data-tree="edit" data-node="${i}" role="button" tabindex="0" title="Изменить данные и связи"`:''}>
        ${text(n.name,hideNames,'ct-name')}
        ${n.dates?text(n.dates,!hideNames,'ct-dates'):''}
        ${n.note?text(n.note,false,'ft-note'):''}
      </div>
      ${write?`<button data-tree="add" data-node="${i}" aria-label="Добавить родственника для ${escapeHtml(n.name)}">+</button>`:''}
    </div>`;
  });
  const jump=mode!=='review' && tree.nodes.length>3;
  return `${jump?`<select class="ege-input ft-jump" aria-label="Перейти к человеку">
      <option value="">Перейти к человеку…</option>
      ${tree.nodes.map((n,i)=>`<option value="${i}">${escapeHtml(n.name+(n.dates?' · '+n.dates:''))}</option>`).join('')}
    </select>`:''}
  <div class="ct-scroll"><div class="ct-map ft-map" style="--columns:${width}">
    ${lines.join('')}${labels.join('')}
  </div></div>
  <div class="ft-key">${tree.couples.length?'<span>♥ Пара</span>':''}
    ${families.some(f=>!f.couple && f.parents.length===2)?'Пунктир — общие дети без указания брака':''}</div>`;
}

function familyFields(n={}) {
  return `<label>Имя<input class="ege-input" name="name" required value="${escapeHtml(n.name)}" placeholder="Имя и фамилия"></label>
    <label>Годы жизни<input class="ege-input" name="dates" value="${escapeHtml(n.dates)}" placeholder="Например, 1868–1918"></label>
    <label>Подпись<input class="ege-input" name="note" value="${escapeHtml(n.note)}" placeholder="Титул, занятие или заметка"></label>`;
}

function familyDialog(title,body,save,init) {
  notebookDialog(title,`<form class="ct-form ft-form">${body}
    <div role="status"></div><button class="btn btn-primary" type="submit">Сохранить</button>
    </form>`,(sheet,close)=>{
    const form=sheet.querySelector('form');
    form.onsubmit=e=>{
      e.preventDefault();
      try {
        save(new FormData(form));
        close();
      } catch(error) {form.querySelector('[role=status]').textContent=error.message;}
    };
    init?.(form,close);
  });
}

export function startFamilyTree(insert) {
  familyDialog('Семейное древо',`
    <button type="button" class="btn btn-soft-blue" data-example>Вставить пример на три поколения</button>
    <small>Или начните с любого человека. Родственников можно добавить сверху, сбоку и снизу.</small>
    ${familyFields()}
    <label>Название древа<input class="ege-input" name="title" placeholder="Семейное древо"></label>`,data=>{
      const tree=normalizeFamily({title:data.get('title').trim(),nodes:[Object.fromEntries(data)]});
      if(!tree) throw Error('Введите имя.');
      insert([tree]);
    },(form,close)=>{
      form.querySelector('[data-example]').onclick=()=>{insert([familyExample()]);close();};
    });
}

export function openFamilyPerson(tree,action,i,done) {
  const person=tree.nodes[i];
  const partners=tree.couples.filter(pair=>pair.includes(i)).map(pair=>pair.find(j=>j!==i));
  const options=selected=>tree.nodes.map((n,j)=>i===j?'':`<option value="${j}" ${j===selected?'selected':''}>
    ${escapeHtml(n.name+(n.dates?' · '+n.dates:''))}</option>`).join('');
  function apply(op,values) {
    const {nodes,couples,selected}=editFamily(tree,op,i,values);
    Object.assign(tree,{nodes,couples});
    done(selected);
  }
  if(action==='edit') {
    familyDialog('Данные и связи',`
      <button type="button" class="btn btn-soft-blue" data-relative>+ Добавить родственника</button>
      ${familyFields(person)}
      ${[0,1].map(j=>`<label>Родитель ${j+1}<select name="parents" class="ege-input">
        <option value="">Не указан</option>${options(person.parents[j])}</select></label>`).join('')}
      ${partners.length?`<small>Снимите отметку, чтобы убрать связь с партнёром. Общие дети сохранятся.</small>
        ${partners.map(j=>`<label class="ft-check"><input name="partners" type="checkbox" checked value="${j}">${escapeHtml(tree.nodes[j].name)}</label>`).join('')}`:''}
      ${tree.nodes.length>1?'<button type="button" class="section-link danger-link" data-remove>Удалить человека</button>':''}`,data=>{
        apply('edit',{...Object.fromEntries(data),parents:data.getAll('parents').filter(Boolean).map(Number),
          partners:data.getAll('partners').map(Number)});
      },(form,close)=>{
        form.querySelector('[data-relative]').onclick=()=>{
          close();openFamilyPerson(tree,'add',i,done);
        };
        form.querySelector('[data-remove]')?.addEventListener('click',()=>{
          if(!confirm('Удалить «'+person.name+'» и связи с этим человеком? Остальные люди останутся в древе.')) return;
          apply('delete');close();
        });
      });
    return;
  }
  familyDialog('Добавить родственника',`
    <small>Для кого · ${escapeHtml(person.name)}</small>
    <label>Кем приходится<select class="ege-input" name="relation">
      <option value="child">Ребёнок</option>
      <option value="partner">Супруг или партнёр</option>
      <option value="parent" ${person.parents.length===2?'disabled':''}>Родитель</option>
      <option value="sibling">Брат или сестра</option>
    </select></label>
    <label data-other>Второй родитель<select class="ege-input" name="other">
      <option value="">Не указан</option>${options(partners.length===1?partners[0]:null)}</select></label>
    <small data-sibling hidden>${person.parents.length?'У них будут общие родители. Состав родителей можно изменить в карточке.':'Сначала добавьте общего родителя через поле «Кем приходится».'}</small>
    ${tree.nodes.length>1?`<label>Человек<select class="ege-input" name="existing">
      <option value="">Новая запись</option>${options()}</select></label>`:''}
    <fieldset>${familyFields()}</fieldset>`,data=>{
      const values=Object.fromEntries(data);
      apply(values.relation,{...values,existing:values.existing?Number(values.existing):null,
        other:values.other?Number(values.other):null});
    },form=>{
      const update=()=>{
        const relation=form.elements.relation.value;
        const blocked=relation==='sibling' && !person.parents.length;
        const fields=form.querySelector('fieldset');
        fields.disabled=fields.hidden=!!form.elements.existing?.value || blocked;
        form.querySelector('[data-other]').hidden=relation!=='child';
        form.querySelector('[data-sibling]').hidden=relation!=='sibling';
        form.querySelector('[type=submit]').disabled=blocked;
        form.querySelector('[role=status]').textContent='';
      };
      form.onchange=update;
      update();
    });
}
