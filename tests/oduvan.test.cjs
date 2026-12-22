const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const C=require('../core.js');
const O=require('../oduvan.js');
const {lessons:L,questions:Q}=require('../course.js');
const worker=()=>import(pathToFileURL(path.join(__dirname,'../cloudflare/oduvan-worker.mjs')).href);
const body=()=>O.payload(L[0],[{role:'user',content:'Что значит be?',at:1000}]);
const req=(data=body(),options={})=>new Request('https://example.workers.dev/chat',{method:'POST',headers:{Origin:'https://tunaber.github.io','Content-Type':'application/json'},body:JSON.stringify(data),...options});

test('Old profiles migrate without deleting lesson progress, records or drafts',()=>{
  const old=C.blank();delete old.chats;delete old.assistantConsent;
  old.records[Q[0].id]=C.recordAnswer(null,true,1,1000);
  assert.ok(C.validateState(old,Q,L));
  const next=C.migrate(old);assert.deepEqual(next.chats,{});assert.equal(next.assistantConsent,false);
  assert.deepEqual(next.records,old.records);assert.equal(old.chats,undefined);
});
test('Chat history, unfinished question and consent round-trip in the existing profile',()=>{
  const state=C.blank();state.assistantConsent=true;
  state.chats[L[0].id]={draft:'А почему is?',messages:[{role:'user',content:'Что значит be?',at:1000},{role:'assistant',content:'Be — быть.',at:2000}]};
  const restored=C.migrate(JSON.parse(JSON.stringify(state)));
  assert.ok(C.validateState(restored,Q,L));assert.deepEqual(restored.chats,state.chats);assert.equal(restored.assistantConsent,true);
});
test('Malformed chat imports are rejected while empty legacy profiles still work',()=>{
  for(const entry of [null,7,{draft:7,messages:[]},{draft:'x'.repeat(1501),messages:[]},{draft:'',messages:[{role:'system',content:'x',at:1000}]},{draft:'',messages:Array.from({length:21},()=>({role:'user',content:'x',at:1000}))}]){
    const state=C.blank();state.chats[L[0].id]=entry;assert.equal(C.validateState(state,Q,L),false);
  }
  const unknown=C.blank();unknown.chats.unknown={draft:'',messages:[]};assert.equal(C.validateState(unknown,Q,L),false);
});
test('Every real lesson fits the Worker schema without profile or exercise data',async()=>{
  const w=await worker();
  for(const l of L){const p=O.payload(l,[{role:'user',content:'Объясни проще'}]);assert.ok(w.validBody(p),l.id);
    assert.equal(p.lesson.questionIds,undefined);assert.equal(p.records,undefined);assert.equal(p.name,undefined);}
});
test('Request context includes at most eight recent messages and 10000 characters',()=>{
  const messages=Array.from({length:20},(_,i)=>({role:i%2?'user':'assistant',content:'x'.repeat(i%2?1500:4000),at:1000+i}));
  const p=O.payload(L[0],messages);assert.ok(p.messages.length<=8);
  assert.ok(p.messages.reduce((n,m)=>n+m.content.length,0)<=10000);assert.equal(p.messages.at(-1).role,'user');assert.equal(p.messages[0].role,'user');
  assert.equal(p.messages.at(-1).content,messages.at(-1).content);assert.equal(p.messages[0].at,undefined);
});
test('Text formatting keeps literal content and supports only bold',()=>{
  assert.equal(O.format('**be** — быть\nI am.'),'<strong>be</strong> — быть\nI am.');
  assert.equal(O.format('<b>be</b>'),'&lt;b&gt;be&lt;/b&gt;');
});
test('Old chat messages are trimmed globally without discarding drafts or lesson progress',()=>{
  const state=C.blank();state.lessons[L[0].id]={readAt:1000};
  for(let i=0;i<5;i++)state.chats[L[i].id]={draft:'Сохранить вопрос',messages:Array.from({length:20},(_,j)=>({role:j%2?'assistant':'user',content:'x'.repeat(5000),at:1000+i*20+j}))};
  O.trimHistory(state.chats);
  const messages=Object.values(state.chats).flatMap(c=>c.messages);
  assert.ok(messages.reduce((n,m)=>n+m.content.length,0)<=O.MAX_HISTORY_CHARS);
  assert.equal(messages.at(-1).at,1099);assert.equal(state.chats[L[0].id].draft,'Сохранить вопрос');assert.equal(state.lessons[L[0].id].readAt,1000);
});
test('Client sends the exact lesson context to the configured endpoint',async()=>{
  let captured;
  const answer=await O.ask('https://example.workers.dev/',body(),{fetcher:async(url,options)=>{captured={url,options};return Response.json({answer:'  Be — быть.  '});}});
  assert.equal(answer,'Be — быть.');assert.equal(captured.url,'https://example.workers.dev/chat');assert.deepEqual(JSON.parse(captured.options.body),body());assert.equal(captured.options.credentials,'omit');
});
test('Hello World, exhausted quotas and empty responses never become assistant messages',async()=>{
  for(const [response,code] of [[new Response('Hello World!'),'not_configured'],[Response.json({error:'service_limit'},{status:429}),'service_limit'],[Response.json({error:'not_configured'},{status:503}),'not_configured'],[Response.json({answer:''}),'empty_answer']]){
    await assert.rejects(O.ask('https://example.workers.dev',body(),{fetcher:async()=>response}),e=>e.code===code);
  }
});
test('Worker health reports only binding readiness and preflight supports the site origin',async()=>{
  const w=await worker();
  const health=await w.default.fetch(new Request('https://example.workers.dev/'),{});assert.equal((await health.json()).ready,false);
  const preflight=await w.default.fetch(new Request('https://example.workers.dev/chat',{method:'OPTIONS',headers:{Origin:'https://tunaber.github.io'}}),{});
  assert.equal(preflight.status,204);assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),'https://tunaber.github.io');
});
test('Worker calls Mistral once, with lesson context and no generation tools',async()=>{
  const w=await worker();let calls=0,input;
  const response=await w.default.fetch(req(),{AI:{async run(model,options){calls++;input=options;assert.equal(model,'@cf/mistralai/mistral-small-3.1-24b-instruct');return {response:'Be — быть. I am a student — Я студент.'};}}});
  assert.equal(response.status,200);assert.equal(calls,1);assert.equal((await response.json()).answer,'Be — быть. I am a student — Я студент.');
  assert.equal(input.max_tokens,900);assert.equal(input.tools,undefined);assert.ok(input.messages[0].content.includes('Одуван'));assert.ok(input.messages[1].content.includes(L[0].rule));assert.equal(input.messages.at(-1).content,'Что значит be?');
});
test('Worker handles unconfigured binding, missing answer, malformed request and quota errors',async()=>{
  const w=await worker();
  assert.equal((await w.default.fetch(req(),{})).status,503);
  const invalid=await w.default.fetch(req({messages:[]}),{AI:{run(){throw new Error('must not run');}}});assert.equal(invalid.status,400);
  for(const [result,expected] of [[{},'empty_answer'],[{choices:[{message:{content:'Ответ'}}]},null]]){
    const r=await w.default.fetch(req(),{AI:{run:async()=>result}});const data=await r.json();if(expected)assert.equal(data.error,expected);else assert.equal(data.answer,'Ответ');
  }
  const limited=await w.default.fetch(req(),{AI:{run:async()=>{throw new Error('Daily neurons quota exceeded');}}});assert.equal(limited.status,429);assert.equal((await limited.json()).error,'service_limit');
});
test('Chat runtime files are included in the offline bundle; Worker is deployed separately',()=>{
  const root=path.join(__dirname,'..'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const file of ['oduvan.js','oduvan.css']){assert.ok(html.includes(`./${file}`));assert.ok(sw.includes(`'./${file}'`));assert.ok(fs.existsSync(path.join(root,file)));}
  assert.ok(!sw.includes('oduvan-worker.mjs'));
});
