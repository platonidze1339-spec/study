export const base = 'https://api.proxyapi.ru/v1';
const preferredModel = 'openai/gpt-6-luna';
let catalog = null;

function studyModelId(id, key) {
  if (typeof id !== 'string' || id.length > 160 || id.includes(key)) return null;
  const match = /^(?:openai\/)?gpt-(\d+)(?:\.(\d+))?(?:-[a-z0-9._-]+)?$/.exec(id);
  if (!match) return null;
  const major = Number(match[1]), minor = Number(match[2] || 0);
  if (major < 5 || (major === 5 && minor < 6)) return null;
  return id.startsWith('openai/') ? id : 'openai/' + id;
}

async function listModels(key, signal, refresh) {
  if (!refresh && catalog?.key === key && Date.now() < catalog.expires) return catalog.data;
  try {
    const response = await fetch(base + '/models', {
      headers:{Authorization:'Bearer ' + key}, redirect:'error', cache:'no-store',
      signal:AbortSignal.any([signal, AbortSignal.timeout(10000)])
    });
    if (!response.ok) return {error:response.status === 401 || response.status === 403 ?
      'Проверьте ключ ProxyAPI и доступ к каталогу.' : 'Каталог ProxyAPI недоступен (HTTP ' + response.status + ').'};
    const payload = await response.json();
    const rows = Array.isArray(payload) ? payload : payload?.data;
    if (!Array.isArray(rows)) return {error:'Не удалось прочитать каталог ProxyAPI.'};
    const ids = rows.map(row => studyModelId(typeof row === 'string' ? row : row?.id, key));
    const models = [...new Set(ids.filter(Boolean))].sort((a,b) => b.localeCompare(a,'en',{numeric:true}));
    const defaultModel = models.includes(preferredModel) ? preferredModel : null;
    const data = {models, defaultModel, provider:'proxyapi'};
    catalog = {key, data, expires:Date.now() + 300000};
    return data;
  } catch {
    return {error:'Не удалось загрузить каталог ProxyAPI. Попробуйте ещё раз.'};
  }
}

export async function handleStudyRequest(body, env, signal) {
  const key = env('FOCUS_PROXYAPI_KEY')?.trim();
  if (!key) return {error:'На сервере не настроен ключ FOCUS_PROXYAPI_KEY.'};
  const listing = body?.action === 'models';
  const data = await listModels(key, signal, listing);
  if (listing || data.error) return data;
  const model = body?.model === undefined ? data.defaultModel : body.model;
  if (!data.models.includes(model)) return {error:'Модель недоступна. Выберите GPT в настройках.'};
  return generate(body?.prompt, key, model, signal, body?.image);
}

async function generate(prompt, key, model, signal, image) {
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 50000)
    return {error:'Проверьте размер запроса.'};
  if (image !== undefined && (typeof image !== 'string' || image.length > 2000000 ||
      !/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(image))) return {error:'Проверьте размер и формат изображения.'};
  const contentParts = image ? [{type:'text',text:prompt},{type:'image_url',image_url:{url:image}}] : prompt;
  try {
    const response = await fetch(base+'/chat/completions',{
      method:'POST', redirect:'error', signal:AbortSignal.any([signal,AbortSignal.timeout(240000)]),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({model,messages:[
        {role:'system',content:'Ты методист ЕГЭ. Создавай учебные материалы на русском языке. Проверь ответы. Отвечай только валидным JSON, экранируй LaTeX.'},
        {role:'user',content:contentParts}
      ],max_completion_tokens:16384})
    });
    if (response.status===404) {
      catalog = null;
      return {error:'ProxyAPI не нашёл модель или путь Chat Completions (404). Обновите список в настройках.'};
    }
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

