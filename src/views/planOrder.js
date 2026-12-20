import { escapeHtml, openModal, showToast } from '../utils/helpers.js';
import { store } from '../store/db.js';

// Edit an outline of IDs. A topic and its children always travel together.
export function planOutline(topics) {
  const groups = new Map(), parents = new Map();
  for (const t of topics) {
    if (!groups.has(t.module)) groups.set(t.module,{kind:'module',title:t.module,items:[]});
    if (!t.parentId) parents.set(t.id,{kind:'topic',id:t.id,title:t.title,items:[]});
  }
  for (const t of topics) {
    const parent=parents.get(t.parentId);
    if (parent) parent.items.push({kind:'child',id:t.id,title:t.title});
    else groups.get(t.module).items.push(parents.get(t.id) || {kind:'topic',id:t.id,title:t.title,items:[]});
  }
  return [...groups.values()];
}

export function movePlanItem(from, index, to, position) {
  const item=from[index];
  if (!item || position<0 || position>to.length || (item.kind!=='topic' && from!==to)) return false;
  const target=position-Number(from===to && position>index);
  if (from===to && target===index) return false;
  from.splice(index,1);
  to.splice(target,0,item);
  return true;
}

export function orderedTopics(groups,topics) {
  const byId=new Map(topics.map(t=>[t.id,t]));
  return groups.flatMap(group=>group.items.flatMap(parent=>
    [parent,...parent.items].map(({id})=>({...byId.get(id),module:group.title}))));
}

export function openPlanOrder(subject) {
  const groups=planOutline(subject.topics);
  const original=JSON.stringify(groups);
  openModal((sheet,close)=>{
    sheet.classList.add('order-sheet');
    sheet.innerHTML=`<div class="flow-row"><h3>Порядок в плане</h3>
      <button class="btn btn-soft btn-sm" data-cancel>Отмена</button></div>
      <p class="study-muted">Тяните за ⠿ или используйте стрелки. Тема переносится вместе с подтемами. Подтемы можно менять местами внутри темы.</p>
      <div class="order-list"></div>
      <button class="btn btn-primary" data-save>Сохранить порядок</button>`;
    const list=sheet.querySelector('.order-list');
    const save=sheet.querySelector('[data-save]');
    let rows,drag;
    sheet.querySelector('[data-cancel]').onclick=close;
    save.onclick=()=>{
      const current=store.getSubject(subject.id);
      if (!current || original!==JSON.stringify(planOutline(current.topics))) {
        close();showToast('План изменился. Откройте порядок заново.');return;
      }
      if (groups.some(g=>!g.items.length) && !confirm('Пустые модули исчезнут из плана. Сохранить?')) return;
      current.topics=orderedTopics(groups,current.topics);
      close();store.save(false,true);
    };
    function destination(row,delta) {
      const {items,index,item}=row;
      if (items[index+delta]) return [items,index+(delta>0?2:-1)];
      if (item.kind!=='topic') return null;
      const next=groups[groups.findIndex(g=>g.items===items)+delta];
      return next && [next.items,delta>0?0:next.items.length];
    }
    function draw(moved) {
      rows=[];
      const render=items=>items.map((item,index)=>{
        const row={item,items,index};
        const id=rows.push(row)-1;
        const name=escapeHtml(item.title || 'Основной план');
        return `<div class="order-line order-${item.kind}" data-row="${id}">
          <span class="order-grip" aria-hidden="true">⠿</span><strong>${name}</strong>
          ${[-1,1].map(d=>`<button data-shift="${d}" aria-label="${name} · ${d<0?'выше':'ниже'}" ${destination(row,d)?'':'disabled'}>${d<0?'↑':'↓'}</button>`).join('')}
        </div>${item.items?render(item.items):''}`;
      }).join('');
      list.innerHTML=render(groups);
      save.disabled=JSON.stringify(groups)===original;
      if(moved) list.children[rows.findIndex(r=>r.item===moved)]?.scrollIntoView({block:'nearest'});
    }
    draw();
    list.onclick=e=>{
      const btn=e.target.closest('[data-shift]');
      if(!btn || drag)return;
      const row=rows[btn.parentElement.dataset.row];
      const dest=destination(row,+btn.dataset.shift);
      if(dest && movePlanItem(row.items,row.index,...dest)) draw(row.item);
    };
    function track() {
      if(!drag || !list.isConnected)return;
      const {line,row,x,y}=drag;
      const box=list.getBoundingClientRect();
      list.scrollTop+=y<box.top+36?-9:y>box.bottom-36?9:0;
      const hit=document.elementFromPoint(x,y)?.closest('[data-row]');
      drag.marker?.classList.remove('drop-before','drop-after');
      drag.dest=null;
      line.style.transform='translateY('+(y-drag.startY+list.scrollTop-drag.scroll)+'px)';
      if(hit && list.contains(hit)) {
        let target=rows[hit.dataset.row];
        if(row.item.kind==='module') {
          while(target.item.kind!=='module') target=rows[rows.indexOf(target)-1];
        } else if(row.item.kind==='topic' && target.item.kind==='child') {
          while(target.item.kind==='child') target=rows[rows.indexOf(target)-1];
        }
        let marker=list.children[rows.indexOf(target)];
        const rect=marker.getBoundingClientRect();
        const after=y>rect.top+rect.height/2;
        if(row.item.kind==='topic' && target.item.kind==='module') {
          drag.dest=[target.item.items,0];
          marker.classList.add('drop-after');
        } else if(target.item.kind===row.item.kind && target!==row &&
          (row.item.kind!=='child' || target.items===row.items)) {
          drag.dest=[target.items,target.index+Number(after)];
          if(after) {
            const count=target.item.items?.reduce((n,t)=>n+1+(t.items?.length||0),0)||0;
            marker=list.children[rows.indexOf(target)+count];
          }
          marker.classList.add(after?'drop-after':'drop-before');
        }
        drag.marker=marker;
      }
      drag.frame=requestAnimationFrame(track);
    }
    list.onpointerdown=e=>{
      if(!e.target.closest('.order-grip') || drag || e.button!==0)return;
      e.preventDefault();
      const line=e.target.closest('[data-row]');
      list.setPointerCapture(e.pointerId);
      drag={line,row:rows[line.dataset.row],pointer:e.pointerId,x:e.clientX,y:e.clientY,startY:e.clientY,scroll:list.scrollTop};
      line.classList.add('dragging');
      track();
    };
    list.onpointermove=e=>{
      if(drag?.pointer===e.pointerId) {drag.x=e.clientX;drag.y=e.clientY;}
    };
    list.onpointerup=list.onpointercancel=list.onlostpointercapture=e=>{
      if(drag?.pointer!==e.pointerId)return;
      cancelAnimationFrame(drag.frame);
      if(e.type==='pointerup') {
        drag.x=e.clientX;drag.y=e.clientY;track();cancelAnimationFrame(drag.frame);
      }
      const {row,dest}=drag;
      drag=null;
      const moved=e.type==='pointerup' && dest && movePlanItem(row.items,row.index,...dest);
      draw(moved && row.item);
    };
  });
}
