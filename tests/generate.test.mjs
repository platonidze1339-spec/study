import assert from 'node:assert/strict';
import {handleStudyRequest} from '../supabase/functions/generate/provider.mjs';
import {checkStudyResult} from '../src/utils/generate.js';
const signal=new AbortController().signal;
const question={type:'text',prompt:'Вопрос',acceptedAnswers:['Ответ'],egeNumber:'2'};
const sample=JSON.stringify({questions:[question]});
const cards=JSON.stringify([{front:'Дата',back:'Событие'}]);
const config = {};
const route = body => handleStudyRequest(body, name => config[name], signal);
const models = () => route({action:'models'});
const luna = 'openai/gpt-6-luna';
const sol = 'openai/gpt-5.6-sol';
const flash = 'deepseek/deepseek-v4.1-flash-1214';
const sent = [];
let rows = [sol, luna, 'gpt-6-luna', 'openai/gpt-5.5', 'openai/gpt-5.10', 'gpt-7',
  'other/gpt-6-luna', 'openai/gpt-5', 'openai/gpt-4o', 'openai/gpt-image-2', 'openai/gpt-6-fake',
  'openai/gpt-6.3-astra', 'gpt-5.6-sol', null, 'gpt-6/other'];
let status = 200;
let catalogStatus = 200;
let requests = 0;
globalThis.fetch = async (url, options) => {
  assert.equal(options.headers.Authorization,'Bearer '+config.FOCUS_PROXYAPI_KEY);
  assert.equal(options.redirect,'error');
  if (url === 'https://api.proxyapi.ru/v1/models') {
    requests++;
    return Response.json({data:rows.map(id=>({id}))},{status:catalogStatus});
  }
  assert.equal(url,'https://api.proxyapi.ru/v1/chat/completions');
  sent.push(JSON.parse(options.body));
  return Response.json({choices:[{message:{content:sample}}]}, {status});
};
assert.match((await models()).error,/FOCUS_PROXYAPI_KEY/);
assert.match((await route({prompt:'test'})).error,/FOCUS_PROXYAPI_KEY/);
assert.equal(requests,0);
config.FOCUS_PROXYAPI_KEY='fake';
const catalog = await models();
assert.deepEqual(catalog,{models:['openai/gpt-7','openai/gpt-6.3-astra',luna,'openai/gpt-5.10',sol],
  provider:'proxyapi',defaultModel:luna});
assert.equal(sent.length,0);
const result=await route({prompt:'Задания'});
assert.equal(sent[0].model,luna);
assert.equal(sent[0].max_completion_tokens,16384);
assert.ok(!('max_tokens' in sent[0]));
assert.equal((await route({prompt:'test',model:sol,key:'ignored'})).content,sample);
assert.equal(sent[1].model,sol);
assert.equal(requests,1);
for (const model of ['openai/gpt-5.5','other/gpt-6-luna','openai/gpt-8',null,{},'']) {
  assert.ok((await route({prompt:'test',model})).error);
}
assert.equal(sent.length,2);
assert.equal(checkStudyResult(result.content,1,false,[{num:2,points:3}]).questions[0].points,3);
assert.equal(checkStudyResult(sample,1,false).questions.length,1);
assert.equal(checkStudyResult(cards,1,true)[0].back,'Событие');
assert.throws(()=>checkStudyResult(sample,1,false,[{num:1}]));
assert.throws(()=>checkStudyResult(sample,2,false));
assert.throws(()=>checkStudyResult(sample.slice(0,-2),1,false));
assert.throws(()=>checkStudyResult('[{}]',1,true));
status=429;
assert.match((await route({prompt:'test'})).error,/Лимит/);
status=404;
assert.match((await route({prompt:'test'})).error,/404/);
status=200;
rows=[sol];
assert.ok((await route({prompt:'test'})).error);
assert.equal(requests,2);
assert.equal((await models()).defaultModel,null);
assert.equal(requests,3);
rows=[];
assert.deepEqual((await models()).models,[]);
assert.ok((await route({prompt:'test',model:sol})).error);
catalogStatus=401;
config.FOCUS_PROXYAPI_KEY='new-key';
assert.match((await models()).error,/ключ/);
catalogStatus=200;
rows=[sol,luna,flash,'deepseek-v4.1-flash-1214','deepseek/deepseek-v4-pro'];
console.log('PASS ProxyAPI catalog, filters, refresh, validation and generation');

// Load the actual Edge entry point with a stub runtime and auth response.
let handler;
Object.assign(config, {
  SUPABASE_URL:'https://example.test', SUPABASE_ANON_KEY:'test-public',
  FOCUS_USER_ID:'owner'
});
globalThis.Deno = {env:{get:name=>config[name]},serve:fn=>{handler=fn;}};
await import('../supabase/functions/generate/index.ts');
const providerFetch = globalThis.fetch;
const permissions = new Map([['owner',true],['other',false]]);
let fault = '';
globalThis.fetch = async (url,options) => {
  const token = options.headers.authorization;
  const id = token === 'Bearer test-owner' ? 'owner' : 'other';
  if (url === 'https://example.test/auth/v1/user') {
    if (token === 'Bearer expired') return new Response(null,{status:401});
    return Response.json({id});
  }
  if (url.startsWith('https://example.test/rest/v1/ai_access?')) {
    assert.equal(options.headers.apikey,'test-public');
    assert.equal(new URL(url).searchParams.get('user_id'),'eq.'+id);
    if (fault === 'offline') throw Error('network');
    if (fault === 'missing') return new Response(null,{status:404});
    if (fault === 'wrong') return Response.json([{user_id:'owner',enabled:true}]);
    return Response.json(permissions.has(id) ? [{user_id:id,enabled:permissions.get(id)}] : []);
  }
  return providerFetch(url,options);
};
const post = (body,authorization) => handler(new Request('https://example.test/functions/v1/generate',{
  method:'POST', headers:authorization ? {authorization} : {}, body:JSON.stringify(body)
}));
const beforeAuth = requests;
assert.equal((await post({action:'models'})).status,403);
assert.equal((await post({action:'models'},'Bearer other')).status,403);
assert.equal((await post({prompt:'test',model:sol},'Bearer other')).status,403);
assert.equal(requests,beforeAuth);
const listing = await post({action:'models'},'Bearer test-owner');
assert.deepEqual((await listing.json()).models,[luna,sol,flash]);
const deep = await post({prompt:'Тест ОГЭ',model:flash},'Bearer test-owner');
assert.deepEqual(await deep.json(),{content:sample});
assert.equal(sent.at(-1).model,flash);
assert.equal(sent.at(-1).max_tokens,16384);
assert.ok(!('max_completion_tokens' in sent.at(-1)));
const generated = await post({prompt:'test',model:sol},'Bearer test-owner');
assert.deepEqual(await generated.json(),{content:sample});
assert.equal(sent.at(-1).model,sol);
delete config.FOCUS_USER_ID;
permissions.set('other',true);
const otherPrompt = () => post({prompt:'test',model:sol,user_id:'owner',enabled:true},'Bearer other');
assert.deepEqual(await (await otherPrompt()).json(),{content:sample});
const afterGrant = requests;
permissions.set('other',false);
assert.equal((await otherPrompt()).status,403);
permissions.delete('other');
assert.equal((await otherPrompt()).status,403);
permissions.set('owner',false);
assert.equal((await post({action:'models'},'Bearer test-owner')).status,403);
assert.equal((await post({action:'models'},'Bearer expired')).status,403);
fault='wrong';
assert.equal((await otherPrompt()).status,403);
for (fault of ['offline','missing']) assert.equal((await otherPrompt()).status,503);
assert.equal(requests,afterGrant);
console.log('PASS Edge handler, per-account permissions, revocation and failures');
