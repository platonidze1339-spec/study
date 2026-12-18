export const base = 'https://api-key.shop/v1';
export const defaultModel = 'deepseek-v4-pro';

// Keep the model/key pairs on the server. Older clients omit model.
export async function handleStudyRequest(body, env, signal) {
  const primary = env('FOCUS_AI_MODEL')?.trim() || defaultModel;
  const secondary = env('FOCUS_AI_MODEL_2')?.trim();
  const firstKey = env('FOCUS_AI_KEY')?.trim();
  const secondKey = env('FOCUS_AI_KEY_2')?.trim();
  const valid = id => id && /^[a-z0-9._:/@+-]{1,160}$/i.test(id) &&
    ![firstKey,secondKey].some(key => key && id.includes(key));
  const models = [];
  if (firstKey && valid(primary)) models.push(primary);
  if (secondKey && valid(secondary) && secondary !== primary) models.push(secondary);
  if (body?.action === 'models') {
    const warning = !firstKey || !valid(primary) ? 'Проверьте FOCUS_AI_KEY и FOCUS_AI_MODEL.' :
      secondary && secondary === primary ? 'Укажите разные ID моделей.' :
      (secondary || secondKey) && models.length < 2 ? 'Проверьте FOCUS_AI_MODEL_2 и FOCUS_AI_KEY_2.' : '';
    return {models, defaultModel:models.includes(primary) ? primary : null, warning};
  }
  const model = body?.model === undefined ? primary : body.model;
  if (!models.includes(model)) {
    if (model === primary) return {error:'Проверьте FOCUS_AI_KEY и FOCUS_AI_MODEL на сервере.'};
    return {error:'Модель недоступна. Выберите другую в настройках.'};
  }
  return generate(body?.prompt, model === primary ? firstKey : secondKey, model, signal);
}

export async function listModels(key) {
  try {
    const res = await fetch(base+'/models', {
      headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(10000)
    });
    if (!res.ok) return {error:'GET /v1/models — HTTP '+res.status};
    const payload=await res.json();
    const rows=Array.isArray(payload)?payload:payload.data ?? payload.models;
    const ids=Array.isArray(rows)?rows.map(r=>typeof r==='string'?r:r?.id)
      .filter(id=>typeof id==='string' && /^[a-z0-9._:/@+-]{1,160}$/i.test(id) && !id.includes(key)):[];
    return ids.length ? {ids:[...new Set(ids)]} : {error:'Сервис не вернул список моделей.'};
  } catch {return {error:'Не удалось получить список моделей.'}}
}

export function matchModel(ids) {
  if(ids.includes(defaultModel)) return defaultModel;
  const matches=ids.filter(id=>/^(?:[^/]+\/)?deepseek[-_.]?v4[-_.]?pro$/i.test(id));
  return matches.length===1 ? matches[0] : null;
}

async function explain404(response,key,requested) {
  const data=await response.json().catch(()=>null);
  const msg=String(data?.error?.message || data?.message || '');
  const reason=/model|模型|модел/i.test(msg) ? 'Сервис сообщил об ошибке модели.' :
    /route|endpoint|path|url/i.test(msg) ? 'Сервис не нашёл путь запроса.' : '';
  const {ids,error}=await listModels(key);
  const info=error || (ids.includes(requested) ?
    'Модель есть в каталоге. Уточните у провайдера поддержку Chat Completions для вашего ключа.' :
    'Модели нет в списке. Доступны '+ids.filter(id=>/deepseek/i.test(id)).concat(ids).filter((v,i,a)=>a.indexOf(v)===i).slice(0,5).join(', ')+'.');
  return {error:['HTTP 404 · POST '+base+'/chat/completions · '+requested,reason,info].filter(Boolean).join(' ')};
}

export async function generate(prompt,key,model,signal) {
  if (!key) return {error:'На сервере не настроен ключ FOCUS_AI_KEY.'};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 50000)
    return {error:'Проверьте размер запроса.'};
  try {
    const response = await fetch(base+'/chat/completions',{
      method:'POST', redirect:'error', signal:AbortSignal.any([signal,AbortSignal.timeout(240000)]),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({model:model || defaultModel,messages:[
        {role:'system',content:'Ты методист ЕГЭ. Создавай учебные материалы на русском языке. Проверь ответы. Отвечай только валидным JSON, экранируй LaTeX.'},
        {role:'user',content:prompt}
      ],max_tokens:16384})
    });
    if (response.status===404) return await explain404(response,key,model || defaultModel);
    if (!response.ok) return {error:({
      401:'Провайдер отклонил ключ.',403:'Нет доступа к модели.',402:'Проверьте баланс API.',
      429:'Лимит запросов исчерпан. Попробуйте позже.',400:'Проверьте модель и параметры API.',

    })[response.status] || 'Ошибка API '+response.status};
    const choice=(await response.json()).choices?.[0];
    if (choice?.finish_reason==='length') return {error:'Ответ обрезан. Выберите меньше заданий или блоков.'};
    const content=choice?.message?.content;
    return typeof content==='string' && content.trim() ? {content} : {error:'Пустой ответ ИИ.'};
  } catch { return {error:'Не удалось дождаться ответа API. Проверьте соединение.'}; }
}

