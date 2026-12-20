import { handleStudyRequest } from './provider.mjs';

const env = (name:string) => Deno.env.get(name);
const headers = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type',
  'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
Deno.serve(async req => {
  const reply = (data:unknown,status=200) => Response.json(data,{headers,status});
  if (req.method==='OPTIONS') return new Response(null,{headers});
  if (req.method!=='POST') return reply({},405);
  const authorization=req.headers.get('authorization');
  if (!authorization) return reply({error:'Войдите в аккаунт.'},403);
  const unavailable = () => reply({error:'Не удалось проверить доступ к ИИ. Попробуйте позже.'},503);
  try {
    const url = env('SUPABASE_URL');
    const options = {headers:{authorization,apikey:env('SUPABASE_ANON_KEY')!},
      signal:AbortSignal.timeout(10000),cache:'no-store' as const};
    const user = await fetch(url+'/auth/v1/user',options);
    if (user.status === 401 || user.status === 403) return reply({error:'Войдите в аккаунт снова.'},403);
    if (!user.ok) return unavailable();
    const {id} = await user.json();
    if (!id || typeof id !== 'string') return unavailable();
    // Use the caller's JWT and RLS. Check on every request, including model lists.
    const access = await fetch(url+'/rest/v1/ai_access?select=user_id,enabled&user_id=eq.'+
      encodeURIComponent(id),options);
    if (!access.ok) return unavailable();
    const rows = await access.json();
    if (!Array.isArray(rows) || rows.length !== 1 || rows[0]?.user_id !== id || rows[0]?.enabled !== true) {
      return reply({error:'Для этого аккаунта ИИ отключён. Обратитесь к администратору.'},403);
    }
  } catch {
    return unavailable();
  }
  const body=await req.json().catch(()=>null);
  return reply(await handleStudyRequest(body,env,req.signal));
});
