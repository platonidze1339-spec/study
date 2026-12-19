export const base = 'https://api-key.shop/v1';
const proxyBase = 'https://api.proxyapi.ru/v1';
const proxyModels = 'gpt-6-luna,gpt-6.2-sol,gpt-6.3-astra';
export const defaultModel = 'deepseek-v4-pro';

export function parseModelIds(value) {
  return [...new Set((value || '').split(/[,;\r\n]/).map(id => id.trim()).filter(Boolean))];
}

// Each slot has its own allowlist. Only slot numbers and model IDs leave the server.
export async function handleStudyRequest(body, env, signal) {
  // Keep each credential bound to its provider during migration.
  const proxyKey = env('FOCUS_PROXYAPI_KEY')?.trim();
  const keys = [env('FOCUS_AI_KEY')?.trim(), proxyKey || env('FOCUS_AI_KEY_2')?.trim()];
  const lists = [parseModelIds(env('FOCUS_AI_MODEL')?.trim() || defaultModel),
    parseModelIds(proxyKey ? env('FOCUS_PROXYAPI_MODELS')?.trim() || proxyModels : env('FOCUS_AI_MODEL_2'))];
  const valid = id => /^[a-z0-9._:/@+-]{1,160}$/i.test(id) &&
    !keys.some(key => key && id.includes(key));
  const groups = [];
  const warnings = [];
  lists.forEach((ids, i) => {
    if (i === 1 && !keys[i] && !ids.length) return;
    const models = keys[i] ? ids.filter(valid) : [];
    if (!models.length || models.length !== ids.length) {
      const suffix = i === 0 ? '' : '_2';
      warnings.push(i === 1 && proxyKey ? 'Проверьте FOCUS_PROXYAPI_MODELS.' :
        'Проверьте FOCUS_AI_KEY' + suffix + ' и FOCUS_AI_MODEL' + suffix + '.');
    }
    if (models.length) groups.push({slot:i+1, models});
  });
  const primary = keys[0] && valid(lists[0][0] || '') ? lists[0][0] : null;
  if (body?.action === 'models') {
    // Older versions of the PWA read only the flat list.
    const models = [...new Set(groups.flatMap(group => group.models))];
    return {models, groups, defaultModel:primary, warning:warnings.join(' ')};
  }
  const useDefault = body?.model === undefined && body?.slot === undefined;
  const model = useDefault ? primary : body?.model;
  const slot = useDefault ? 1 : body?.slot;
  const matches = groups.filter(group => (slot === undefined || group.slot === slot) && group.models.includes(model));
  if (matches.length > 1) return {error:'Модель есть у обоих ключей. Выберите ключ в настройках.'};
  if (!matches.length) return {error:useDefault ? warnings.join(' ') : 'Модель недоступна. Выберите другую в настройках.'};
  const selected = matches[0].slot;
  return generate(body?.prompt, keys[selected-1], model, signal, body?.image, selected === 2 && !!proxyKey);
}

export async function listModels(key, useProxy = false) {
  const endpoint = useProxy ? proxyBase : base;
  try {
    const res = await fetch(endpoint+'/models', {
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

async function explain404(response,key,requested,useProxy) {
  const endpoint = useProxy ? proxyBase : base;
  const data=await response.json().catch(()=>null);
  const msg=String(data?.error?.message || data?.message || '');
  const reason=/model|模型|модел/i.test(msg) ? 'Сервис сообщил об ошибке модели.' :
    /route|endpoint|path|url/i.test(msg) ? 'Сервис не нашёл путь запроса.' : '';
  const {ids,error}=await listModels(key,useProxy);
  const info=error || (ids.includes(requested) ?
    'Модель есть в каталоге. Уточните у провайдера поддержку Chat Completions для вашего ключа.' :
    'Модели нет в списке. Доступны '+ids.filter(id=>/deepseek/i.test(id)).concat(ids).filter((v,i,a)=>a.indexOf(v)===i).slice(0,5).join(', ')+'.');
  return {error:['HTTP 404 · POST '+endpoint+'/chat/completions · '+requested,reason,info].filter(Boolean).join(' ')};
}

export async function generate(prompt,key,model,signal,image,useProxy = false) {
  const endpoint = useProxy ? proxyBase : base;
  if (!key) return {error:'На сервере не настроен ключ FOCUS_AI_KEY.'};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 50000)
    return {error:'Проверьте размер запроса.'};
  if (image !== undefined && (typeof image !== 'string' || image.length > 2000000 ||
      !/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(image))) return {error:'Проверьте размер и формат изображения.'};
  const contentParts = image ? [{type:'text',text:prompt},{type:'image_url',image_url:{url:image}}] : prompt;
  try {
    const response = await fetch(endpoint+'/chat/completions',{
      method:'POST', redirect:'error', signal:AbortSignal.any([signal,AbortSignal.timeout(240000)]),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({model:model || defaultModel,messages:[
        {role:'system',content:'Ты методист ЕГЭ. Создавай учебные материалы на русском языке. Проверь ответы. Отвечай только валидным JSON, экранируй LaTeX.'},
        {role:'user',content:contentParts}
      ],[useProxy ? 'max_completion_tokens' : 'max_tokens']:16384})
    });
    if (response.status===404) return await explain404(response,key,model || defaultModel,useProxy);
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

