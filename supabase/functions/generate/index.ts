import { generate } from './provider.mjs';

const env = (name:string) => Deno.env.get(name);
const headers = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type',
  'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
Deno.serve(async req => {
  const reply = (data:unknown,status=200) => Response.json(data,{headers,status});
  if (req.method==='OPTIONS') return new Response(null,{headers});
  if (req.method!=='POST') return reply({},405);
  const authorization=req.headers.get('authorization');
  const owner=env('FOCUS_USER_ID');
  if (!owner || !authorization) return reply({error:'Проверьте вход и настройку FOCUS_USER_ID.'},403);
  const user=await fetch(env('SUPABASE_URL')+'/auth/v1/user',{
    headers:{authorization,apikey:env('SUPABASE_ANON_KEY')!}
  });
  if (!user.ok || (await user.json()).id!==owner) return reply({error:'Нет доступа к генерации.'},403);
  const body=await req.json().catch(()=>null);
  return reply(await generate(body?.prompt,env('FOCUS_AI_KEY'),env('FOCUS_AI_MODEL'),req.signal));
});
