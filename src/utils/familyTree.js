import {uid} from './helpers.js';

export const familyPrompt = '{"type":"chronology","kind":"family","title":"Семейное древо","nodes":[{"name":"Имя","dates":"Годы жизни","parents":[]},{"name":"Имя партнёра","parents":[]},{"name":"Имя ребёнка","parents":[0,1]}],"couples":[[0,1]]}. В nodes каждый человек один раз. В parents до двух индексов родителей, в couples пары индексов супругов или партнёров. Индексы с нуля. Не додумывай родство, даты и браки. Возможна краткая подпись note.';

export function familyExample() {
  return normalizeFamily({
    title:'Семья Волковых',
    nodes:[
      {name:'Алексей', dates:'1938–2012'}, {name:'Нина',dates:'1941–2019'},
      {name:'Лев',dates:'1940–2015'}, {name:'Елена',dates:'1944'},
      {name:'Андрей',dates:'1964',parents:[0,1]}, {name:'Ирина',dates:'1967',parents:[2,3]},
      {name:'Анна',dates:'1990',parents:[4,5]}, {name:'Михаил',dates:'1994',parents:[4,5]}
    ], couples:[[0,1],[2,3],[4,5]]
  });
}

function familyLevels({nodes,couples}) {
  const links=nodes.map(()=>[]);
  function link(a,b,step) {
    if(!Number.isInteger(a) || !Number.isInteger(b) || !nodes[a] || !nodes[b] || a===b)
      throw Error('Выберите двух разных людей из древа.');
    links[a].push([b,step]);
    links[b].push([a,-step]);
  }
  nodes.forEach((n,i)=>{
    if(n.parents.length>2 || new Set(n.parents).size!==n.parents.length)
      throw Error('Укажите не более двух разных родителей.');
    for(const parent of n.parents) link(parent,i,1);
  });
  const seen=new Set();
  for(const [a,b] of couples) {
    link(a,b,0);
    const key=[a,b].sort((x,y)=>x-y).join();
    if(seen.has(key)) throw Error('Эта пара уже есть в древе.');
    seen.add(key);
  }

  // A partner stays on the same row. Each parent edge advances exactly one row.
  // Walking in both directions lets users start anywhere and add ancestors later.
  const levels=[];
  for(let i=0;i<nodes.length;i++) {
    if(levels[i]!=null) continue;
    const queue=[i];
    levels[i]=0;
    for(const a of queue) for(const [b,step] of links[a]) {
      const expected=levels[a]+step;
      if(levels[b]==null) {
        levels[b]=expected;
        queue.push(b);
      } else if(levels[b]!==expected) {
        throw Error('Связь противоречит поколениям. Проверьте родителей и партнёров.');
      }
    }
    const start=Math.min(...queue.map(j=>levels[j]));
    for(const j of queue) levels[j]-=start;
  }
  return levels;
}

export function normalizeFamily(raw) {
  if(!Array.isArray(raw?.nodes) || !raw.nodes.length || raw.nodes.length>500 ||
     !Array.isArray(raw.couples ?? []) || raw.couples?.some(pair=>!Array.isArray(pair) || pair.length!==2)) return null;
  const nodes=[];
  for(const n of raw.nodes) {
    if(typeof n?.name!=='string' || !n.name.trim() || !Array.isArray(n.parents ?? []) || 'parent' in n) return null;
    nodes.push({name:n.name.trim(), dates:String(n.dates ?? '').trim(), note:String(n.note ?? '').trim(),
      parents:[...(n.parents || [])]});
  }
  const tree={type:'chronology',kind:'family',id:uid('family'),title:String(raw.title||'Семейное древо'),
    nodes,couples:(raw.couples || []).map(pair=>[...pair])};
  try { familyLevels(tree); } catch { return null; }
  return tree;
}

export function familyText({title,nodes,couples}) {
  const names=ids=>ids.map(i=>nodes[i].name).join(', ');
  return [title,...nodes.map(n=>[n.name,n.dates,n.note,n.parents.length?'Родители — '+names(n.parents):'']
    .filter(Boolean).join(' · ')),...couples.map(pair=>'Пара — '+names(pair))].join('\n');
}

export function editFamily(tree,action,index,values={}) {
  const nodes=structuredClone(tree.nodes);
  let couples=structuredClone(tree.couples);
  const person=nodes[index];
  if(!person) throw Error('Запись не найдена.');
  let selected=index;
  function fields() {
    const name=values.name?.trim();
    if(!name) throw Error('Введите имя.');
    return {name,dates:values.dates?.trim()||'',note:values.note?.trim()||''};
  }
  if(action==='edit') {
    Object.assign(person,fields());
    if(values.parents) person.parents=[...values.parents];
    if(values.partners) couples=couples.filter(pair=>!pair.includes(index))
      .concat(values.partners.map(other=>[index,other]));
  } else if(action==='delete') {
    if(nodes.length===1) throw Error('В древе должен остаться хотя бы один человек.');
    // Remove only incident links. Grandparents never become the child's parents.
    const reindex=ids=>ids.filter(id=>id!==index).map(id=>id>index?id-1:id);
    nodes.splice(index,1);
    for(const n of nodes) n.parents=reindex(n.parents);
    couples=couples.filter(pair=>!pair.includes(index)).map(reindex);
    selected=Math.min(index,nodes.length-1);
  } else {
    if(values.existing!=null) {
      selected=values.existing;
      if(!nodes[selected] || selected===index) throw Error('Выберите другого человека.');
    } else {
      if(nodes.length>=500) throw Error('В древе уже 500 человек.');
      selected=nodes.length;
      nodes.push({...fields(),parents:[]});
    }
    const relative=nodes[selected];
    if(action==='parent') person.parents.push(selected);
    else if(action==='partner') couples.push([index,selected]);
    else if(action==='child') {
      relative.parents.push(index);
      if(values.other!=null && !relative.parents.includes(values.other)) relative.parents.push(values.other);
    } else if(action==='sibling') {
      if(!person.parents.length) throw Error('Сначала добавьте общего родителя.');
      relative.parents=[...new Set([...relative.parents,...person.parents])];
    } else throw Error('Выберите тип связи.');
  }
  familyLevels({nodes,couples});
  return {nodes,couples,selected};
}

// Keep partners and co-parents together. A couple with several children has
// one branching line. Separate households of one parent get distinct lines.
export function layoutFamily(tree) {
  const {nodes,couples}=tree;
  const levels=familyLevels(tree);
  const rows=Array.from({length:Math.max(...levels)+1},()=>[]);
  const groups=new Map();
  function group(ids) {
    const parents=[...ids].sort((a,b)=>a-b);
    const key=parents.join();
    if(!groups.has(key)) groups.set(key,{parents,children:[],couple:false,y:levels[parents[0]]});
    return groups.get(key);
  }
  for(const pair of couples) group(pair).couple=true;
  nodes.forEach((n,i)=>{
    if(n.parents.length) group(n.parents).children.push(i);
    rows[levels[i]].push(i);
  });
  const families=[...groups.values()];
  const children=nodes.map(()=>[]);
  const chains=nodes.map((_,i)=>[i]);
  for(const {parents,children:kids} of families) {
    for(const p of parents) children[p].push(...kids);
    if(parents.length!==2) continue;
    const [a,b]=parents, first=chains[a], second=chains[b];
    if(first===second || ![first[0],first.at(-1)].includes(a) || ![second[0],second.at(-1)].includes(b)) continue;
    const joined=[...(first.at(-1)===a?first:first.reverse()),...(second[0]===b?second:second.reverse())];
    for(const i of joined) chains[i]=joined;
  }
  const units=rows.map(row=>[...new Set(row.map(i=>chains[i]))]);
  const points=nodes.map((_,i)=>({i,y:levels[i],x:0}));
  const center=ids=>(Math.min(...ids.map(i=>points[i].x))+Math.max(...ids.map(i=>points[i].x)))/2;
  // Sweep from ancestors to descendants and back to centre both sides of
  // a marriage over their own children. Compact overlapping groups as a unit.
  function place(row,up) {
    const desired=unit=>{
      const anchors=[];
      unit.forEach((id,j)=>{
        const adjacent=up?children[id]:nodes[id].parents;
        if(adjacent.length) anchors.push(center(adjacent)-j);
      });
      return anchors.length?anchors.reduce((a,b)=>a+b)/anchors.length:points[unit[0]].x;
    };
    const bands=[];
    const sorted=row.map(unit=>({unit,x:desired(unit)})).sort((a,b)=>a.x-b.x);
    for(const {unit,x} of sorted) {
      let band={ids:unit,x};
      while(bands.length) {
        const prev=bands.at(-1);
        const overlap=prev.x+prev.ids.length-band.x;
        if(overlap<=0) break;
        bands.pop();
        const ids=prev.ids.concat(band.ids);
        band={ids,x:prev.x-overlap*band.ids.length/ids.length};
      }
      bands.push(band);
    }
    for(const band of bands) band.ids.forEach((id,j)=>points[id].x=band.x+j);
  }
  for(const row of units) place(row,false);
  for(const row of [...units].reverse()) place(row,true);
  for(const row of units) place(row,false);
  const left=Math.min(...points.map(p=>p.x));
  for(const p of points) p.x-=left;
  return {points,families,width:Math.max(...points.map(p=>p.x))+1};
}
