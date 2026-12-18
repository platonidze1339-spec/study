import assert from 'node:assert/strict';
import {generate} from '../supabase/functions/generate/provider.mjs';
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
