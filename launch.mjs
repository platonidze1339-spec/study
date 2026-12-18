import {createInterface} from 'node:readline/promises';
import {listModels,matchModel,defaultModel,base,parseModelIds} from './supabase/functions/generate/provider.mjs';

console.log('API — '+base);
const configured=parseModelIds(process.env.FOCUS_AI_MODEL);
const {ids,error}=configured.length > 1 ? {} : await listModels(process.env.FOCUS_AI_KEY);
const preferred=configured[0] || (ids && matchModel(ids));
if(error) console.log(error);
if(preferred && (!ids || ids.includes(preferred))) {
  process.env.FOCUS_AI_MODEL=configured.length > 1 ? configured.join(',') : preferred;
} else {
  const options=(ids||[]).sort((a,b)=>Number(/deepseek/i.test(b))-Number(/deepseek/i.test(a)));
  if(ids) console.log('Точного совпадения нет. Выберите модель из каталога. Тарифы могут отличаться.');
  options.slice(0,40).forEach((id,i)=>console.log((i+1)+'. '+id));
  const rl=createInterface({input:process.stdin,output:process.stdout});
  try {
    while(true){
      const answer=(await rl.question('Введите номер или ID модели. Enter — '+(preferred||defaultModel)+': ')).trim();
      const model=/^\d+$/.test(answer)?options[Number(answer)-1]:answer||preferred||defaultModel;
      if(model && /^[a-z0-9._:/@+-]{1,160}$/i.test(model) && !model.includes(process.env.FOCUS_AI_KEY)){
        process.env.FOCUS_AI_MODEL=model;
        break;
      }
      console.log('Проверьте номер или ID модели.');
    }
  } finally {rl.close()}
}
console.log('Выбор модели в приложении — Настройки → Модель ИИ');
await import('./server.mjs');
