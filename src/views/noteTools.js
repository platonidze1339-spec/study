import {store} from '../store/db.js';
import {escapeHtml,openModal,showToast,uid} from '../utils/helpers.js';
import {noteMarkers,noteGrid,noteText,timelineKey} from '../utils/noteBlocks.js';

export const notebookTools = {
  h2:'Раздел',p:'Абзац',check:'Чек-лист',spoiler:'Спойлер',formula:'Формула',table:'Таблица',
  chronology:'Хронологическое дерево · династия',family:'Семейное древо',timeline:'Лента времени · даты',
  chain:'Схема · причины и следствия',compare:'Сравнение',columns:'Колонки',
  ul:'Список',ol:'Нумерация',symbol:'Символы',link:'Ссылка на тему',template:'Шаблоны',image:'Фото'
};
export const notebookModes = {write:'Написание',read:'Чтение',review:'Повторение',brief:'Выжимка'};

function readNotebookSetting(key, fallback) {
  try {return JSON.parse(localStorage.getItem('focus.notes.'+key)) ?? fallback;} catch {return fallback;}
}
function writeNotebookSetting(key,value) {
  try {localStorage.setItem('focus.notes.'+key,JSON.stringify(value));return true;}
  catch {showToast('Не удалось сохранить на устройстве');return false;}
}
export function notebookSettings() {
  const saved=readNotebookSetting('markers',{});
  return {
    markers:noteMarkers.map(([k,label,color])=>[k,String(saved[k]?.label||label),
      /^#[\da-f]{6}$/i.test(saved[k]?.color) ? saved[k].color : color]),
    pins:readNotebookSetting('pins',['timeline','chain']).filter(k=>Object.hasOwn(notebookTools,k))
  };
}

export function notebookDialog(title,body,init) {
  openModal((sheet,close)=>{
    sheet.classList.add('notebook-dialog');
    sheet.innerHTML=`<div class="study-heading"><h3>${escapeHtml(title)}</h3><button class="btn btn-soft btn-sm" data-done>Закрыть</button></div>${body}`;
    sheet.querySelector('[data-done]').onclick=close;
    init(sheet,close);
  });
}

export function editNotebookSettings(settings,refresh) {
  notebookDialog('Панель и маркеры',`<small>Закрепить на панели</small>
    <div class="nb-row">${Object.entries(notebookTools).map(([k,label])=>`<label class="nb-chip">
      <input type="checkbox" value="${k}" ${settings.pins.includes(k)?'checked':''}> ${label}</label>`).join('')}</div>
    <small>Цвет и назначение маркеров на этом устройстве</small>
    ${settings.markers.map(([k,label,color])=>`<div class="nb-row" data-marker="${k}"><input type="color" value="${color}" aria-label="Цвет">
      <input class="ege-input" style="flex:1" maxlength="36" value="${escapeHtml(label)}" aria-label="Название"></div>`).join('')}
    <button class="btn btn-primary" data-save>Применить</button>`,(sheet,close)=>{
      sheet.querySelector('[data-save]').onclick=()=>{
        const markers={};
        for(const row of sheet.querySelectorAll('[data-marker]')) markers[row.dataset.marker]={
          color:row.firstElementChild.value,label:row.lastElementChild.value.trim()};
        writeNotebookSetting('markers',markers);
        writeNotebookSetting('pins',[...sheet.querySelectorAll('input:checked')].map(x=>x.value));
        close();refresh();
      };
    });
}

export function noteCollection(subject,topic,settings,go) {
  const list=[];
  const template=document.createElement('template');
  for(const t of subject.topics.filter(t=>t.id===topic.id || (topic.module && t.module===topic.module))) {
    for(const {id,note} of store.topicNotebooks(subject.id,t.id)) note.blocks.forEach((b,index)=>{
      const add=(key,title,context)=>list.push({t,index,key,title,context,id});
      for(const comment of b.comments || []) add('comments',comment.text,comment.quote);
      if(b.type==='chronology') for(const node of b.nodes) {
        if(node.dates) add('blue',node.dates,node.name);
      }
      const html=[b.html,...(b.rows||[]).flat().map(c=>c.html)].join(' ');
      if (html.includes('inline-marker-')) {
        template.innerHTML=html;
        const context=noteText(html);
        for(const [k] of settings.markers) {
          for(const span of template.content.querySelectorAll('.inline-marker-'+k)) {
            if(span.textContent.trim()) add(k,span.textContent,context);
          }
        }
      }
      if(b.type==='timeline') for(const [date,event] of b.rows) {
        if(noteText(date.html)) add('blue',noteText(date.html),noteText(event.html));
      }
    });
  }
  notebookDialog('Подборка по модулю',`<small>${escapeHtml(topic.module || topic.title)} · переход к исходному абзацу по нажатию</small>
    <select class="ege-input" aria-label="Категория"><option value="">Все выделения и заметки</option>
    ${[...settings.markers,['comments','На полях']].map(([k,label])=>`<option value="${k}">${escapeHtml(label)} · ${list.filter(r=>r.key===k).length}</option>`).join('')}</select>
    <div class="study-list"></div>`,(sheet,close)=>{
      const select=sheet.querySelector('select'),box=sheet.querySelector('.study-list');
      select.onchange=()=>{
        const matches=list.filter(r=>!select.value||r.key===select.value);
        if(select.value==='blue') matches.sort((a,b)=>timelineKey(a.title)-timelineKey(b.title));
        box.textContent=matches.length?'':'Выделите фрагмент маркером или оставьте заметку на полях.';
        for(const row of matches) {
          const btn=document.createElement('button');btn.className='note-result';
          btn.innerHTML=`<small>${escapeHtml(row.t.title)}</small><b>${escapeHtml(row.title)}</b><span>${escapeHtml(row.context)}</span>`;
          btn.onclick=()=>{close();go(row.t,row.index,row.id);};box.append(btn);
        }
      };
      select.onchange();
    });
}

export function noteTemplates(blocks,insert) {
  const key='templates.'+store.mode;
  const templates=readNotebookSetting(key,[]);
  const preset=['Период правления','Внутренняя политика','Внешняя политика','Итоги'].flatMap(title=>
    [{type:'h2',html:title},{type:'p',html:''}]);
  notebookDialog('Шаблоны',`<button class="btn btn-soft-blue" data-template="-1">Правление исторической личности</button>
    ${templates.map((t,i)=>`<div class="nb-row"><button class="btn btn-soft" data-template="${i}">${escapeHtml(t.name)}</button>
    <button class="btn btn-soft btn-sm" data-remove="${i}">Удалить</button></div>`).join('')}
    <small>Сохранить структуру этого конспекта на устройстве. Заголовки разделов и шапки таблиц останутся, ответы и изображения будут исключены.</small>
    <input class="ege-input" maxlength="64" placeholder="Название шаблона"><button class="btn btn-primary" data-save>Сохранить шаблон</button>`,(sheet,close)=>{
    for(const button of sheet.querySelectorAll('[data-template]')) button.onclick=()=>{
      const rows=templates[button.dataset.template]?.blocks || preset;
      close();insert(structuredClone(rows).map(b=>({...b,id:uid('blk')})));
    };
    for(const button of sheet.querySelectorAll('[data-remove]')) button.onclick=()=>{
      templates.splice(+button.dataset.remove,1);writeNotebookSetting(key,templates);close();noteTemplates(blocks,insert);
    };
    sheet.querySelector('[data-save]').onclick=()=>{
      const name=sheet.querySelector('input').value.trim();
      if(!name) return showToast('Введите название');
      const structure=blocks.filter(b=>!['image','h1'].includes(b.type)).map(b=>{
        const {type,highlight,label,title,hasHeader,firstColAccent,list,indent}=b;
        return {type,highlight,label,title,hasHeader,firstColAccent,list,indent,
          nodes:b.nodes?.map(({parent})=>({parent,name:'Новая запись',dates:'',period:''})),
          html:type==='h2'?escapeHtml(noteText(b.html)):'',
          rows:b.rows?.map((row,r)=>row.map(c=>({html:hasHeader && !r?escapeHtml(noteText(c.html)):'',level:c.level})))};
      });
      if(!structure.length) return showToast('Добавьте разделы или абзацы');
      templates.push({name,blocks:structure});
      if(writeNotebookSetting(key,templates)){close();showToast('Шаблон сохранён');}
    };
  });
}

export function createStudyBlock(type) {
  if(type==='compare') return noteGrid('table',[['Критерий','Понятие А','Понятие Б'],['Признаки','',''],['Пример','','']]);
  if(type==='columns') return noteGrid(type,[['','']]);
  if(type==='timeline') return noteGrid(type,[['',''],['','']]);
  if(type==='chain') return {...noteGrid(type,[[''],['']]),rows:[[{html:'',level:0}],[{html:'',level:1}]]};
  if(['ul','ol'].includes(type)) return {id:uid('blk'),type:'p',list:type,indent:0,html:''};
}

export function renderStudyBlock(b,mode,hiddenColumn) {
  const write=mode==='write',timeline=b.type==='timeline',chain=b.type==='chain';
  const action=(key,label,i=0)=>`<button class="nb-chip" data-grid="${key}" data-row="${i}">${label}</button>`;
  return `<div class="note-block nb-grid nb-${b.type}" data-btype="${b.type}">
    <div class="nb-row"><b>${timeline?'Лента времени':chain?'Причины и следствия':'Колонки'}</b>
      ${write ? (timeline ? action('sort','По дате') : '') + (b.type==='columns' ?
      action('columns',b.rows[0].length===2?'+ Колонка':'− Колонка') : action('add','+ '+(timeline?'Событие':'Звено'),b.rows.length-1)) +
      `<button data-del-block="${b.id}" aria-label="Удалить блок">×</button>`:''}
      ${timeline && mode==='review' ? action('alternate',hiddenColumn===1?'Скрыть даты':'Скрыть события'):''}</div>
    ${b.rows.map((row,i)=>`<div class="nb-grid-row" style="--level:${row[0].level||0}">
      ${chain?`<span class="nb-arrow">${i?'↳':'●'}</span>`:''}
      ${row.map((cell,c)=>`<div class="cell-editable ${mode==='review' && timeline && c===(hiddenColumn??0)?'nb-conceal':''}"
        contenteditable="true" data-tbid="${b.id}" data-r="${i}" data-c="${c}" data-placeholder="${timeline?(c?'Событие':'Дата'):chain?(i?'Следствие':'Причина'):'Текст'}">${cell.html}</div>`).join('')}
      ${write && b.type!=='columns'?`<div class="nb-row">${chain?action('up','↑',i)+action('down','↓',i)+action('out','←',i)+action('in','→',i)+action('branch','+ Ветвь',i):''}
        ${action('delete','×',i)}</div>`:''}</div>`).join('')}</div>`;
}

export function updateStudyBlock(b,action,i) {
  const rows=b.rows;
  const level=n=>rows[n]?.[0].level||0;
  if(action==='sort') rows.sort((a,b)=>timelineKey(noteText(a[0].html))-timelineKey(noteText(b[0].html)));
  if(action==='columns') {
    if(rows[0].length===2) rows[0].push({html:''});
    else if (!noteText(rows[0][2].html) || confirm('Удалить содержимое третьей колонки?')) rows[0].pop();
  }
  if(action==='add'||action==='branch') rows.splice(i+1,0,b.type==='timeline'?[{html:''},{html:''}]:
    [{html:'',level:Math.min(6,level(i)+Number(action==='branch'))}]);
  if(action==='delete' && rows.length>1) rows.splice(i,1);
  if(action==='up' && i>0) rows.splice(i-1,0,...rows.splice(i,1));
  if(action==='down' && i<rows.length-1) rows.splice(i+1,0,...rows.splice(i,1));
  if(action==='in'||action==='out') rows[i][0].level=level(i)+(action==='in'?1:-1);
  if(b.type==='chain') rows.forEach(([c],n)=>{c.level=n?Math.max(0,Math.min(6,level(n-1)+1,level(n))):0;});
}

export function notebookScratch(mount,topic,insert,key='scratch.'+store.mode+'.'+topic.id,isCurrent=()=>true) {
  const panel=document.createElement('aside');
  panel.className='nb-scratch';
  panel.innerHTML=`<div class="study-heading"><b>Черновик</b><button class="nb-chip" data-close>Закрыть</button></div>
    <textarea class="ege-input" rows="6" placeholder="Сохраняется на этом устройстве"></textarea>
    <button class="btn btn-soft-blue btn-sm" data-add>Вставить в конспект</button>`;
  const text=panel.querySelector('textarea');
  text.value=key?readNotebookSetting(key,''):'';
  text.oninput=()=>{if(key && isCurrent()) writeNotebookSetting(key,text.value);};
  panel.querySelector('[data-close]').onclick=()=>panel.remove();
  panel.querySelector('[data-add]').onclick=()=>{
    if(isCurrent() && text.value.trim()) insert([{type:'p',id:uid('blk'),html:escapeHtml(text.value).replace(/\n/g,'<br>')}]);
  };
  mount.append(panel);text.focus();
}
