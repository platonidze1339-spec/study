export async function generate(prompt,key,model,signal) {
  if (!key) return {error:'На сервере не настроен ключ FOCUS_AI_KEY.'};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 50000)
    return {error:'Проверьте размер запроса.'};
  try {
    const response = await fetch('https://api-key.shop/v1/chat/completions',{
      method:'POST', redirect:'error', signal:AbortSignal.any([signal,AbortSignal.timeout(240000)]),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({model:model || 'deepseek-v4-pro',messages:[
        {role:'system',content:'Ты методист ЕГЭ. Создавай учебные материалы на русском языке. Проверь ответы. Отвечай только валидным JSON, экранируй LaTeX.'},
        {role:'user',content:prompt}
      ],max_tokens:16384})
    });
    if (!response.ok) return {error:({
      401:'Провайдер отклонил ключ.',403:'Нет доступа к модели.',402:'Проверьте баланс API.',
      429:'Лимит запросов исчерпан. Попробуйте позже.',400:'Проверьте модель и параметры API.',
      404:'Проверьте адрес API и название модели.'
    })[response.status] || 'Ошибка API '+response.status};
    const choice=(await response.json()).choices?.[0];
    if (choice?.finish_reason==='length') return {error:'Ответ обрезан. Выберите меньше заданий или блоков.'};
    const content=choice?.message?.content;
    return typeof content==='string' && content.trim() ? {content} : {error:'Пустой ответ ИИ.'};
  } catch { return {error:'Не удалось дождаться ответа API. Проверьте соединение.'}; }
}
