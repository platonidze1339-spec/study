import assert from 'node:assert/strict';
import {generate, handleStudyRequest} from '../supabase/functions/generate/provider.mjs';
import {checkStudyResult} from '../src/utils/generate.js';
const signal=new AbortController().signal;
const question={type:'text',prompt:'Вопрос',acceptedAnswers:['Ответ'],egeNumber:'2'};
const sample=JSON.stringify({questions:[question]});
const cards=JSON.stringify([{front:'Дата',back:'Событие'}]);
globalThis.fetch=async (url,options)=>{
  assert.equal(url,'https://api-key.shop/v1/chat/completions');
  assert.equal(JSON.parse(options.body).model,'deepseek-v4-pro');
  assert.equal(options.headers.Authorization,'Bearer fake');
  return Response.json({choices:[{message:{content:sample}}]});
};
const result=await generate('Задания','fake',null,signal);
assert.equal(checkStudyResult(result.content,1,false,[{num:2,points:3}]).questions[0].points,3);
assert.equal(checkStudyResult(sample,1,false).questions.length,1);
assert.equal(checkStudyResult(cards,1,true)[0].back,'Событие');
assert.throws(()=>checkStudyResult(sample,1,false,[{num:1}]));
assert.throws(()=>checkStudyResult(sample,2,false));
assert.throws(()=>checkStudyResult(sample.slice(0,-2),1,false));
assert.throws(()=>checkStudyResult('[{}]',1,true));
globalThis.fetch=async()=>new Response(null,{status:429});
assert.match((await generate('a','fake',null,signal)).error,/Лимит/);
console.log('PASS AI');

const {listModels,matchModel}=await import('../supabase/functions/generate/provider.mjs');
assert.equal(matchModel(['deepseek/deepseek-v4-pro']),'deepseek/deepseek-v4-pro');
assert.equal(matchModel(['deepseek-v4-flash']),null);
assert.equal(matchModel(['one/deepseek-v4-pro','two/deepseek-v4-pro']),null);
globalThis.fetch=async url=>url.endsWith('/models') ?
  Response.json({data:[{id:'deepseek/deepseek-v4-pro'}]}) :
  Response.json({error:{message:'model not found fake'}},{status:404});
assert.deepEqual((await listModels('fake')).ids,['deepseek/deepseek-v4-pro']);
const issue=(await generate('a','fake',null,signal)).error;
assert.match(issue,/404.*deepseek\/deepseek-v4-pro/);
assert.ok(!issue.includes('fake'));
globalThis.fetch=async()=>new Response(null,{status:404});
assert.match((await generate('a','fake',null,signal)).error,/models — HTTP 404/);

const config = {FOCUS_AI_KEY:'key-one', FOCUS_AI_KEY_2:'key-two', FOCUS_AI_MODEL_2:'other/model'};
const route = body => handleStudyRequest(body, name => config[name], signal);
const sent = [];
globalThis.fetch = async (url, options) => {
  sent.push([JSON.parse(options.body).model, options.headers.Authorization]);
  return Response.json({choices:[{message:{content:sample}}]});
};
const catalog = await route({action:'models'});
assert.deepEqual(catalog, {models:['deepseek-v4-pro','other/model'], defaultModel:'deepseek-v4-pro', warning:'',
  groups:[{slot:1,models:['deepseek-v4-pro']},{slot:2,models:['other/model']}]});
assert.equal(sent.length,0);
assert.equal((await route({prompt:'test'})).content,sample);
assert.equal((await route({prompt:'test',model:'other/model',key:'ignored'})).content,sample);
config.FOCUS_AI_MODEL = 'custom-primary';
assert.equal((await route({prompt:'test',model:'custom-primary'})).content,sample);
for (const model of ['unknown',null,{},'']) assert.ok((await route({prompt:'test',model})).error);
delete config.FOCUS_AI_KEY_2;
assert.deepEqual((await route({action:'models'})).models,['custom-primary']);
assert.ok((await route({prompt:'test',model:'other/model'})).error);
config.FOCUS_AI_KEY_2 = 'key-two';
config.FOCUS_AI_MODEL_2 = 'custom-primary';
assert.match((await route({prompt:'test',model:'custom-primary'})).error,/обоих ключей/);
config.FOCUS_AI_MODEL_2 = 'key-two';
assert.ok(!JSON.stringify(await route({action:'models'})).includes('key-two'));
assert.deepEqual(sent, [
  ['deepseek-v4-pro','Bearer key-one'],
  ['other/model','Bearer key-two'],
  ['custom-primary','Bearer key-one']
]);
console.log('PASS model routing, separate keys, missing and stale models');

// Load the actual Edge entry point with a stub runtime and auth response.
let handler;
Object.assign(config, {
  SUPABASE_URL:'https://example.test', SUPABASE_ANON_KEY:'test-public',
  FOCUS_USER_ID:'owner', FOCUS_AI_MODEL_2:'other/model'
});
globalThis.Deno = {env:{get:name=>config[name]},serve:fn=>{handler=fn;}};
await import('../supabase/functions/generate/index.ts');
const providerFetch = globalThis.fetch;
globalThis.fetch = async (url,options) => url === 'https://example.test/auth/v1/user'
  ? Response.json({id:options.headers.authorization === 'Bearer test-owner' ? 'owner' : 'other'})
  : providerFetch(url,options);
const post = (body,authorization) => handler(new Request('https://example.test/functions/v1/generate',{
  method:'POST', headers:authorization ? {authorization} : {}, body:JSON.stringify(body)
}));
assert.equal((await post({action:'models'})).status,403);
assert.equal((await post({action:'models'},'Bearer other')).status,403);
assert.equal((await post({prompt:'test',model:'other/model'},'Bearer other')).status,403);
const listing = await post({action:'models'},'Bearer test-owner');
assert.deepEqual((await listing.json()).models,['custom-primary','other/model']);
assert.equal(sent.length,3);
const generated = await post({prompt:'test',model:'other/model'},'Bearer test-owner');
assert.deepEqual(await generated.json(),{content:sample});
assert.deepEqual(sent[3],['other/model','Bearer key-two']);
console.log('PASS Edge handler, owner access and second model');

config.FOCUS_AI_MODEL = 'custom-primary, shared, custom-primary';
config.FOCUS_AI_MODEL_2 = 'other/model, shared,  other/fast\nother/large ;other/fast';
const multi = await route({action:'models'});
assert.deepEqual(multi.groups, [
  {slot:1,models:['custom-primary','shared']},
  {slot:2,models:['other/model','shared','other/fast','other/large']}
]);
assert.equal(multi.defaultModel,'custom-primary');
assert.equal(multi.warning,'');
assert.ok(!JSON.stringify(multi).includes('key-'));
const before = sent.length;
for (const slot of [1,3,'2',null]) assert.ok((await route({prompt:'test',model:'other/fast',slot})).error);
assert.ok((await route({prompt:'test',model:'shared'})).error);
assert.equal(sent.length,before);
for (const choice of [{},{slot:1,model:'shared'},{slot:2,model:'shared'},{slot:2,model:'other/fast'},{model:'other/large'}]) {
  const response = await post({prompt:'test',...choice},'Bearer test-owner');
  assert.deepEqual(await response.json(),{content:sample});
}
assert.deepEqual(sent.slice(before), [
  ['custom-primary','Bearer key-one'], ['shared','Bearer key-one'],
  ['shared','Bearer key-two'], ['other/fast','Bearer key-two'], ['other/large','Bearer key-two']
]);
delete config.FOCUS_AI_KEY_2;
assert.ok((await route({prompt:'test',slot:2,model:'shared'})).error);
delete config.FOCUS_AI_MODEL_2;
assert.deepEqual((await route({action:'models'})).models,['custom-primary','shared']);
assert.equal((await route({prompt:'test',slot:1,model:'shared'})).content,sample);
assert.deepEqual(sent.at(-1),['shared','Bearer key-one']);
console.log('PASS multiple models per key, ambiguous IDs and disabled slots');

// A ProxyAPI key replaces only slot 2, including diagnostic requests.
Object.assign(config, {FOCUS_AI_KEY_2:'legacy', FOCUS_AI_MODEL_2:'old', FOCUS_PROXYAPI_KEY:'proxy-secret'});
const proxyIds = ['gpt-6-luna','gpt-6.2-sol','gpt-6.3-astra'];
assert.deepEqual((await route({action:'models'})).groups[1], {slot:2,models:proxyIds});
const calls = [];
globalThis.fetch = async (url,options) => {
  calls.push([url,options.headers.Authorization,options.body && JSON.parse(options.body)]);
  return Response.json({choices:[{message:{content:sample}}]});
};
assert.ok((await route({prompt:'test',slot:2,model:'old'})).error);
assert.equal(calls.length,0);
for (const model of proxyIds) {
  assert.equal((await route({prompt:'test',slot:2,model})).content,sample);
  const [url,auth,body] = calls.at(-1);
  assert.equal(url,'https://api.proxyapi.ru/v1/chat/completions');
  assert.equal(auth,'Bearer proxy-secret');
  assert.equal(body.model,model);
  assert.equal(body.max_completion_tokens,16384);
  assert.equal(body.max_tokens,undefined);
}
await route({prompt:'test'});
assert.deepEqual(calls.at(-1).slice(0,2),['https://api-key.shop/v1/chat/completions','Bearer key-one']);
config.FOCUS_PROXYAPI_MODELS='shared';
globalThis.fetch = async (url,options) => {
  calls.push([url,options.headers.Authorization]);
  return new Response(null,{status:404});
};
assert.match((await route({prompt:'test',slot:2,model:'shared'})).error,/api\.proxyapi\.ru/);
assert.deepEqual(calls.slice(-2),['chat/completions','models'].map(path=>['https://api.proxyapi.ru/v1/'+path,'Bearer proxy-secret']));
console.log('PASS ProxyAPI routing, defaults, overrides and diagnostics');
