import {promptGuidance} from './promptGuidance.js';
import { examContext } from './oge.js';
import { trainerByKey, trainersFor } from './trainerCatalog.js';

export const historyModes=trainersFor({id:'history'}).map(m=>[m.key,m.title,m.description]);

export function historyScopes(topics,course='Вся история России') {
  const scopes=[{label:course,topics:[],studyScope:{module:null}}];
  const modules=new Map();
  for(const topic of topics) {
    const name=topic.module || 'Основной план';
    if(!modules.has(name))modules.set(name,[]);
    modules.get(name).push(topic);
  }
  for(const [module,items] of modules) {
    scopes.push({label:'Модуль · '+module,topics:items,studyScope:{module}});
    for(const topic of items)scopes.push({
      label:'Тема · '+topic.title,topics:[topic],studyScope:{module,topicId:topic.id,title:topic.title}
    });
  }
  return scopes;
}

// Keep the plan order and preserve the original module if a topic was removed.
export function historyGroups(topics,sets,course='Вся история России') {
  const byId=new Map(topics.map(t=>[t.id,t]));
  const groups=new Map(topics.map(t=>[t.module || 'Основной план',[]]));
  for(const set of sets) {
    const scope=set.studyScope;
    const topic=byId.get(scope?.topicId);
    const key=topic ? topic.module || 'Основной план' : scope?.module;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({set,topic:topic?.title || scope?.title});
  }
  return [...groups].filter(([,items])=>items.length).map(([key,items])=>({
    key,label:key===null?course:key || 'Без модуля',
    items:items.sort((a,b)=>String(b.set.createdAt).localeCompare(String(a.set.createdAt)))
  }));
}

const historyChoice={answers:['Ответ'],options:['Ответ','Вариант 2','Вариант 3','Вариант 4']};
const historyPairs={labels:['Элемент 1','Элемент 2','Элемент 3'],answers:['Ответ 1','Ответ 2','Ответ 3']};
const historyFormats={
  sequence:[{answers:['Событие 1','Событие 2','Событие 3','Событие 4']},
    'Запиши события в answers от раннего к позднему без дат. Укажи даты в explanation. Приложение перемешает события.'],
  choice:[historyChoice,'В answers укажи ровно один верный вариант.'],
  pairs:[historyPairs,'В labels запиши три разных элемента, в answers — три однозначных соответствия в том же порядке, без повторов.'],
  multi:[{answers:['А','Б'],options:['А','Б','В','Г']},'Ровно два варианта должны быть верны.'],
  number:[{answers:['12,5']},'Требуй одно число без единиц измерения, укажи единицы в вопросе. Ответ — строка с целым числом или конечной десятичной дробью, без округления. Покажи решение в explanation.'],
  word:[{answers:['Слово']},'В answers запиши одно однозначное слово. В explanation объясни выбор.'],
  order:[{answers:['Этап 1','Этап 2','Этап 3','Этап 4']},'В answers запиши элементы в правильном порядке, без нумерации. Приложение перемешает их.'],
  peers:[{answers:['Имя 1','Имя 2'],options:['Имя 1','Имя 2','Имя 3','Имя 4','Имя 5']},
    'В prompt назови исторического деятеля. В answers укажи ровно двух его современников. Годы жизни остальных людей в options не должны пересекаться с его жизнью. Обоснуй ответ датами.'],
  reigns:[{answers:['Год начала','Год конца']},
    'Назови в prompt правителя и уточни статус. В answers запиши годы правления строками только из цифр (до 1918 года — старый стиль).'],
  tree:[{root:'Родитель',sibling:'Другой ребёнок',answers:['Ребёнок','Внук'],options:['Ребёнок','Внук','Имя 3','Имя 4']},
    'В answers укажи ребёнка root и затем ребёнка этого человека. В sibling укажи другого ребёнка root. Исключи root и sibling из options. Проверь прямое родство.'],
  map:[{...historyChoice,map:{label:'Город',points:[0,0],hint:'Историческая подсказка'}},
    'В map.label укажи «Город», «Сражение» или «Поход». Для города и сражения points — одна пара чисел [долгота,широта] в градусах, для похода — массив из 2–10 таких пар в порядке движения. Укажи реальные координаты. Добавь подсказку без ответа.'],
  culture:[{...historyChoice,photo:{hint:'Описание памятника',file:''}},
    'В photo.hint дай точное визуальное описание с историческими подсказками без ответа. Если точно знаешь имя файла фотографии на Wikimedia Commons, укажи его в photo.file с расширением jpg, png или webp без пути и URL. Иначе оставь file пустым. Не выдумывай имена файлов.']
};

export function buildHistoryPrompt(mode,scope,subject) {
  const {title,description,kind,course,rule}=trainerByKey.get(mode);
  const format=kind==='sequence' && mode!=='sequence'?'order':kind;
  const [fields,instruction]=historyFormats[mode] || historyFormats[format];
  const sample={prompt:'Задание',...fields,explanation:'Почему это верно'};
  return `Подготовь тренажёр «${title}» по предмету «${course}» для ${examContext(subject)} Материал — ${scope}.
${promptGuidance(subject)}
${description} ${rule} ${instruction}
Верни только JSON по образцу, замени примеры реальными данными и сохрани mode.
${JSON.stringify({mode,title:'Короткое название занятия',questions:[sample]})}
Все списки ответов и вариантов — массивы строк без нумерации. ${fields.options?'Включи в options все верные ответы из answers дословно по одному разу, остальные варианты должны быть неверными и правдоподобными. ':''}Не повторяй задания, не раскрывай ответ в вопросе. Проверь ответы. Пояснения пиши по-русски. Формулы пиши обычным текстом без LaTeX.`;
}

function historyText(value) {
  return typeof value==='string'?value.trim():'';
}

function historyList(values,min,max,caseSensitive=false) {
  if(!Array.isArray(values) || values.length<min || values.length>max)return null;
  const list=values.map(historyText);
  return list.every(Boolean) && new Set(caseSensitive?list:list.map(s=>s.toLowerCase())).size===list.length ? list : null;
}

function historyPoint(p) {
  return Array.isArray(p) && p.length===2 && p.every(Number.isFinite) &&
    Math.abs(p[0])<=180 && Math.abs(p[1])<=90;
}

// Construct only the fields used by the selected exercise, including on replay
// of saved sets. Never trust display kind, HTML or a remote URL from the answer.
export function checkHistorySet(mode,data,count) {
  const descriptor=trainerByKey.get(mode);
  if(!descriptor || data?.mode!==mode)throw Error('Проверьте режим тренажёра. В ответе нужен mode «'+mode+'».');
  const list=data.questions;
  if(!Array.isArray(list) || !list.length || list.length>30)throw Error('В questions должно быть от 1 до 30 заданий.');
  if(count!=null && list.length!==count)throw Error('Ожидалось заданий — '+count+', получено — '+list.length+'.');
  const seen=new Set();
  const questions=list.map((q,i)=>{
    const fail=reason=>{throw Error('Задание '+(i+1)+' · '+reason);};
    const prompt=historyText(q?.prompt);
    if(!prompt)fail('нет текста вопроса.');
    const {kind}=descriptor;
    const task={prompt,kind,explanation:historyText(q.explanation)};
    if(mode==='reigns') {
      const years=Array.isArray(q.answers)?q.answers.map(y=>typeof y==='number'?String(y):historyText(y)):[];
      if(years.length!==2 || !years.every(y=>/^[1-9]\d{0,3}$/.test(y)) || +years[0]>+years[1])fail('укажите два года правления по порядку.');
      task.answers=years;
    } else if(kind==='number' || kind==='word') {
      task.answers=historyList(q.answers,1,1);
      if(!task.answers || !trainerInput(kind,task.answers[0]))
        fail(kind==='number'?'нужно одно целое число или десятичная дробь строкой.':'нужно одно слово.');
    } else if(kind==='sequence') {
      task.answers=historyList(q.answers,2,8);
      if(!task.answers)fail('нужны 2–8 разных элементов по порядку.');
    } else if(kind==='pairs') {
      task.labels=historyList(q.labels,2,8);
      task.answers=task.labels && historyList(q.answers,task.labels.length,task.labels.length);
      if(!task.answers)fail('нужны 2–8 разных пар в labels и answers.');
    } else {
      const n=kind==='choice'?1:2;
      task.answers=historyList(q.answers,n,n);
      task.options=historyList(q.options,n+1,10,mode==='stress');
      if(!task.options || !task.answers?.every(a=>task.options.includes(a)))
        fail('проверьте варианты и верные ответы. Ответов должно быть '+n+', каждый должен точно совпадать с одним из вариантов.');
      if(mode==='tree') {
        task.root=historyText(q.root);
        task.sibling=historyText(q.sibling);
        if(!historyList([task.root,task.sibling,...task.options],5,12))fail('проверьте имена членов семьи.');
      }
      if(mode==='map') {
        const {label,points,hint}=q.map || {};
        const valid=label==='Поход' ? Array.isArray(points) && points.length>=2 && points.length<=10 &&
          points.every(historyPoint) && points.some(p=>p[0]!==points[0][0] || p[1]!==points[0][1])
          : ['Город','Сражение'].includes(label) && historyPoint(points);
        if(!valid || !historyText(hint))fail('проверьте категорию, координаты и подсказку карты.');
        task.map={label,points,hint:historyText(hint)};
      }
      if(mode==='culture') {
        const hint=historyText(q.photo?.hint);
        if(!hint)fail('добавьте описание памятника в photo.hint.');
        const file=historyText(q.photo.file);
        task.photo={hint,file:/^[^/\\:?#<>\x00-\x1f]{1,240}\.(jpe?g|png|webp)$/i.test(file)?file:''};
      }
    }
    const key=JSON.stringify([prompt,task.answers,task.labels,task.root,task.map?.points,task.photo?.hint]);
    if(seen.has(key))fail('такое задание уже есть.');
    seen.add(key);
    return task;
  });
  return {mode,title:historyText(data.title) || descriptor.title,questions};
}

function historyShuffle(items) {
  const result=items.slice();
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

export function historyRound(questions) {
  return questions.map(task=>{
    const row={...task};
    if(task.kind==='tree')row.branch=Math.random()<.5?0:1;
    if(!['reigns','number','word'].includes(task.kind)) {
      row.options=historyShuffle(task.options || task.answers);
      if(task.kind==='sequence' && row.options.every((v,i)=>v===task.answers[i]))row.options.reverse();
    }
    return row;
  });
}

export function historyAnswer(task) {
  if(task.labels)return task.labels.map((label,i)=>label+' → '+task.answers[i]).join('\n');
  if(task.kind==='reigns')return task.answers.join('–');
  if(task.kind==='tree')return [task.root,...task.answers].join(' → ');
  return task.answers.join(task.kind==='sequence'?' → ':', ');
}

// Compare decimals as strings so long answers never lose precision.
export function trainerInput(kind,value) {
  const text=historyText(value);
  if(kind==='word')return /^\p{L}+(?:['’-]\p{L}+)*$/u.test(text)?text.toLowerCase().replaceAll('’',"'"):null;
  const parts=/^([+-]?)(\d+)(?:[.,](\d+))?$/.exec(text.replace('−','-'));
  if(!parts)return null;
  const whole=parts[2].replace(/^0+(?=\d)/,'');
  const fraction=(parts[3] || '').replace(/0+$/,'');
  return (parts[1]==='-' && (whole!=='0'||fraction)?'-':'')+whole+(fraction?'.'+fraction:'');
}

export function checkHistoryTask(task,values) {
  if(task.kind==='number' || task.kind==='word')
    return values.length===1 && trainerInput(task.kind,task.answers[0])===trainerInput(task.kind,values[0]);
  return values.length===task.answers.length && task.answers.every((v,i)=>
    ['peers','multi'].includes(task.kind)?values.includes(v):v===values[i]);
}
