const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const P=require('../practice.js'),C=require('../core.js');
const {lessons:L,questions:Q}=require('../course.js'),AQ=[...Q,...P.questions];
test('All 216 lessons have 24 optional activities and eight separate checks, without changing any core IDs',()=>{
  assert.equal(P.questions.length,9092);assert.equal(Object.keys(P.byLesson).length,216);
  assert.equal(Q.length,1080);assert.ok(L.every(l=>l.questionIds.length===5));
  assert.equal(new Set(AQ.map(q=>q.id)).size,AQ.length);
  for(const l of L){
    const bank=P.byLesson[l.id];assert.ok(bank.length>=24,l.id);
    for(const q of bank){assert.equal(q.lessonId,l.id);assert.equal(q.level,l.level);assert.equal(q.block,l.block);assert.equal(q.extra,true);}
    assert.equal(bank.length,24);assert.equal(new Set(bank.map(q=>C.normalize(q.situation))).size,24,l.id);
  }
});
test('Every optional exercise has a usable answer, matching prompt, explanation and hint',()=>{
  const signatures=new Set();
  for(const q of P.questions){
    assert.ok(q.prompt&&q.answer&&q.explanation&&q.hint,q.id);
    assert.ok(C.accepts(q,q.answer),q.id);assert.ok(q.answer.split(' ').length<100);
    const key=JSON.stringify([q.lessonId,q.type,q.prompt,q.passage,q.answer]);assert.ok(!signatures.has(key),q.id);signatures.add(key);
    if(q.passage&&q.type==='input'){assert.ok(q.passage.includes('___'));assert.equal(q.passage.match(/___/g).length,1);}
    assert.ok(!/undefined|\{\d+\}|\[[^\]]+\]/.test(q.situation||''),q.id);
    if(q.type==='choice'){assert.equal(new Set(q.options.map(C.normalize)).size,3,q.id);assert.ok(q.options.includes(q.answer));}
  }
});
test('Generated gaps reconstruct the actual worked example, not invented grammatical claims',()=>{
  for(const l of L)for(const q of P.legacyByLesson[l.id])if(/-extra-[01]-(gap|ending)$/.test(q.id)){
    assert.ok(l.examples.some(e=>e.en===q.passage.replace('___',q.answer)),q.id);
  }
});
test('Present Simple gaps give the base verb in the unscored prompt instead of requiring a lexical guess',()=>{
  const bank=[...P.byLesson['A1-rule-2'],...P.transferByLesson['A1-rule-2']];
  const forms={swims:'swim',cooks:'cook',paints:'paint',dances:'dance',runs:'run',reads:'read',skates:'skate',sings:'sing',opens:'open',goes:'go'};
  const gaps=bank.filter(q=>q.type==='input');assert.equal(gaps.length,24);
  for(const q of gaps){
    assert.equal(q.baseForm,forms[q.answer],q.id);
    assert.ok(q.prompt.includes(`«${q.baseForm}»`),q.id);
    assert.ok(q.prompt.includes('Введите только пропуск'),q.id);
    assert.ok(C.accepts(q,q.answer),q.id);
    assert.equal(C.accepts(q,q.baseForm),false,q.id);
  }
  const dance=bank.find(q=>q.id==='A1-rule-2-situation-v1-12');
  assert.equal(dance.passage,'My cousin ___ every Sunday.');
  assert.equal(dance.answer,'dances');assert.equal(dance.baseForm,'dance');
  assert.ok(dance.prompt.includes('«dance»'));
  assert.equal(C.accepts(dance,'works'),false,'A different verb is excluded only because dance is now explicitly given');
  assert.equal(bank.filter(q=>q.transfer&&q.type==='input').length,6);
  assert.ok(bank.filter(q=>q.type==='order').every(q=>!q.baseForm));
});
test('Old optional IDs and all their original questions, answers and explanations remain byte-for-byte compatible',()=>{
  const {createHash}=require('node:crypto');
  assert.equal(createHash('sha256').update(JSON.stringify(P.questions.slice(0,2180))).digest('hex'),'5ca6de91ac816bd0edb3d82071aa02965ef60690615cd1cb062f40a743001fc9');
  const bank=P.legacyByLesson['A1-rule-0'];assert.equal(bank.length,30);
  assert.equal(bank.filter(q=>q.id.includes('-context-')||q.id.includes('-sentence-')).length,20);
  assert.ok(bank.some(q=>q.answer==='Are we late?'));
  assert.ok(P.select('A1-rule-0',{}).every(q=>q.id.includes('-situation-v1-')));
});
test('Selection puts unseen questions first, then weak questions, then the oldest mastered work',()=>{
  const id='A1-rule-0',bank=P.byLesson[id],first=P.select(id,{}),records={};
  first.forEach((q,i)=>records[q.id]=C.recordAnswer(null,true,0,1000+i));
  const second=P.select(id,records);assert.equal(second.length,24);assert.ok(second.every(q=>records[q.id]));
  const partial=Object.fromEntries(first.slice(0,6).map(q=>[q.id,records[q.id]]));
  assert.ok(P.select(id,partial,18).every(q=>!partial[q.id]));
  bank.forEach((q,i)=>records[q.id]=C.recordAnswer(null,true,0,1000+i));
  records[bank[2].id]=C.recordAnswer(records[bank[2].id],false,0,2000);
  assert.equal(P.select(id,records)[0].id,bank[2].id);
  assert.equal(P.select('not-a-lesson',records).length,0);
});
test('Legacy profiles retain scores and unfinished core lessons; extra work does not dilute core progress',()=>{
  const s=C.blank(),l=L[0];l.questionIds.forEach(id=>s.records[id]=C.recordAnswer(null,true,0,1000));
  C.finishLesson(s,l,1000);const before=C.progress(Q,s.records),old=JSON.parse(JSON.stringify(s));
  const q=P.byLesson[l.id][0];s.records[q.id]=C.recordAnswer(null,true,1,2000);
  assert.equal(C.progress(Q,s.records),before);assert.deepEqual(s.lessons,old.lessons);
  assert.ok(C.validateState(old,AQ,L));assert.ok(C.validateState(s,AQ,L));
});
test('Unfinished optional answers, hints and context survive export/import in profile version one',()=>{
  const s=C.blank(),l=L[0],bank=P.select(l.id,{});s.level=l.level;
  C.finishLesson(s,l,1000);
  s.session={mode:'review',ids:bank.map(q=>q.id),index:0,correct:0,hints:1,answer:'unfinished',choice:null,tokens:[],result:null,level:l.level,started:1000,adaptive:null,practiceFor:l.id};
  const restored=C.migrate(JSON.parse(JSON.stringify(s)));assert.ok(C.validateState(restored,AQ,L));assert.deepEqual(restored.session,s.session);
  restored.session.practiceFor=L[1].id;assert.equal(C.validateState(restored,AQ,L),false);
});
test('Optional material is never automatically admitted from uncompleted lessons',()=>{
  const s=C.blank();assert.equal(C.learnedQuestions(AQ,L,s).length,0);
  C.finishLesson(s,L[0],1000);const learned=C.learnedQuestions(AQ,L,s);
  assert.ok(learned.every(q=>q.lessonId===L[0].id));assert.equal(learned.length,67);
});
test('All 216 topics have disjoint lesson, practice and transfer situations; no worked-example replay',()=>{
  const known=new Set([...Q.flatMap(q=>[q.answer,q.passage].filter(Boolean)),...L.flatMap(l=>l.examples.map(e=>e.en)),...Object.values(P.byLesson).flat().map(q=>q.situation)].map(C.normalize));
  for(const l of L){
    const bank=P.byLesson[l.id],transfer=P.transferByLesson[l.id];assert.equal(transfer.length,8,l.id);
    const core=new Set([...l.examples.map(e=>e.en),...Q.filter(q=>q.lessonId===l.id).flatMap(q=>[q.answer,q.passage].filter(Boolean))].map(C.normalize));
    assert.equal(new Set([...bank,...transfer].map(q=>C.normalize(q.situation))).size,32,l.id);
    for(const q of bank)assert.ok(!core.has(C.normalize(q.situation)),q.id);
    for(const q of transfer){assert.equal(q.transfer,true);assert.ok(!known.has(C.normalize(q.situation)),q.id);}
  }
});
test('New reading, listening and speaking activities preserve their actual skills',()=>{
  for(const q of P.questions.filter(q=>q.situation)){
    if(q.block==='reading'){assert.equal(q.type,'choice');assert.ok(q.passage.length>=(q.level==='A1'?50:80),q.id);}
    if(q.block==='listening'){assert.equal(q.type,'listen');assert.equal(q.answer,q.situation);assert.equal(q.passage,undefined);}
    if(q.block==='speaking'){assert.equal(q.type,'speak');assert.equal(q.passage,q.answer);}
    if(q.block==='sentences'||q.block==='dialogue')assert.equal(q.type,'order');
  }
});
test('Reading variation changes facts, not just the first personal name; extra contexts have correct articles',()=>{
  for(const l of L.filter(l=>l.block==='reading')){
    const bank=[...P.byLesson[l.id],...P.transferByLesson[l.id]];
    assert.equal(new Set(bank.map(q=>C.normalize(q.situation.replace(/^[A-Z][a-z]+ /,'Person ')))).size,32,l.id);
  }
  const allowed=new Set(['a uniform','a university','a uk','an hour']);
  for(const q of P.questions.filter(q=>q.situation))for(const m of q.situation.matchAll(/\b(a [aeiou]\w*|an [bcdfghjklmnpqrstvwxyz]\w*)\b/gi)){
    assert.ok(allowed.has(m[0].toLowerCase()),q.id+': '+m[0]);
  }
});
test('Transfer questions require completed lessons, not a high level, old scores or theory-only reading',()=>{
  const state=C.blank();state.level='C2';
  Q.forEach(q=>state.records[q.id]=C.recordAnswer(null,true,0,1000));
  assert.equal(P.selectTransfer(state).length,0);
  state.lessons[L[0].id]={readAt:1000};assert.equal(P.selectTransfer(state).length,0);
  C.finishLesson(state,L[0],2000);const selected=P.selectTransfer(state);
  assert.equal(selected.length,8);assert.ok(selected.every(q=>q.lessonId===L[0].id&&q.transfer));
  assert.equal(P.selectTransfer(state,{block:'reading'}).length,0);assert.equal(P.selectTransfer(state,{level:'C2'}).length,0);
});
test('Transfer selection uses unseen items first and spreads each pass over completed topics',()=>{
  const state=C.blank();L.slice(0,3).forEach(l=>C.finishLesson(state,l,1000));
  const first=P.selectTransfer(state,{limit:12,random:()=>0.5});assert.equal(first.length,12);
  assert.equal(new Set(first.slice(0,3).map(q=>q.lessonId)).size,3);
  first.forEach(q=>state.records[q.id]=C.recordAnswer(null,true,0,2000));
  const second=P.selectTransfer(state,{limit:6});assert.ok(second.every(q=>!state.records[q.id]));assert.equal(second.length,6);
  const b1=L.find(l=>l.level==='B1'&&l.block==='reading');C.finishLesson(state,b1,3000);
  assert.ok(P.selectTransfer(state,{level:'B1',block:'reading'}).every(q=>q.lessonId===b1.id));
});
test('Previously started legacy optional and new transfer sessions both resume without losing drafts or hints',()=>{
  for(const bank of [P.legacyByLesson[L[0].id],P.transferByLesson[L[0].id]]){
    const state=C.blank();C.finishLesson(state,L[0],1000);
    state.session={mode:'review',ids:bank.slice(0,6).map(q=>q.id),index:0,correct:0,hints:2,answer:'saved draft',choice:null,tokens:[],result:null,level:'A1',started:1000,adaptive:null};
    const restored=C.migrate(JSON.parse(JSON.stringify(state)));assert.ok(C.validateState(restored,AQ,L));assert.deepEqual(restored.session,state.session);
  }
});
test('Optional practice is bundled offline and loaded before profile validation',()=>{
  const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  assert.ok(sw.includes("'./practice.js'"));assert.ok(html.includes('src="./practice.js"'));
  assert.ok(html.includes('C.validateState(parsed,AQ,L)'));assert.ok(html.includes('q=>!q.extra&&q.level===level'));
  assert.ok(html.includes("q.type==='order'?wordList(q).map(w=>w.word):[]"),'Translation list must preserve shuffled card order, not reveal the answer');
});
