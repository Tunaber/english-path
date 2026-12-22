const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const P=require('../practice.js'),C=require('../core.js');
const {lessons:L,questions:Q}=require('../course.js'),AQ=[...Q,...P.questions];
test('All 216 lessons have at least ten optional activities, without changing any core IDs',()=>{
  assert.equal(P.questions.length,2180);assert.equal(Object.keys(P.byLesson).length,216);
  assert.equal(Q.length,1080);assert.ok(L.every(l=>l.questionIds.length===5));
  assert.equal(new Set(AQ.map(q=>q.id)).size,AQ.length);
  for(const l of L){
    const bank=P.byLesson[l.id];assert.ok(bank.length>=10,l.id);
    for(const q of bank){assert.equal(q.lessonId,l.id);assert.equal(q.level,l.level);assert.equal(q.block,l.block);assert.equal(q.extra,true);}
    assert.ok(bank.some(q=>q.type==='order'));assert.ok(bank.some(q=>q.type==='listen'));assert.ok(bank.some(q=>q.type==='input'));
  }
});
test('Every optional exercise has a usable answer, matching prompt, explanation and hint',()=>{
  const signatures=new Set();
  for(const q of P.questions){
    assert.ok(q.prompt&&q.answer&&q.explanation&&q.hint,q.id);
    assert.ok(C.accepts(q,q.answer),q.id);assert.ok(q.answer.split(' ').length<100);
    const key=JSON.stringify([q.lessonId,q.type,q.prompt,q.passage,q.answer]);assert.ok(!signatures.has(key),q.id);signatures.add(key);
    if(q.passage){assert.ok(q.passage.includes('___'));assert.equal(q.passage.match(/___/g).length,1);}
  }
});
test('Generated gaps reconstruct the actual worked example, not invented grammatical claims',()=>{
  for(const l of L)for(const q of P.byLesson[l.id])if(/-extra-[01]-(gap|ending)$/.test(q.id)){
    assert.ok(l.examples.some(e=>e.en===q.passage.replace('___',q.answer)),q.id);
  }
});
test('First be lesson includes twenty newly authored contexts and questions, not just example replay',()=>{
  const bank=P.byLesson['A1-rule-0'];assert.equal(bank.length,30);
  assert.equal(bank.filter(q=>q.id.includes('-context-')||q.id.includes('-sentence-')).length,20);
  assert.ok(bank.some(q=>q.answer==='Are we late?'));
  assert.ok(P.select('A1-rule-0',{}).every(q=>q.id.includes('-context-')||q.id.includes('-sentence-')));
});
test('Selection puts unseen questions first, then weak questions, then the oldest mastered work',()=>{
  const id='A1-rule-0',bank=P.byLesson[id],first=P.select(id,{}),records={};
  first.forEach((q,i)=>records[q.id]=C.recordAnswer(null,true,0,1000+i));
  const second=P.select(id,records);assert.equal(second.length,10);assert.ok(second.every(q=>!records[q.id]));
  bank.forEach((q,i)=>records[q.id]=C.recordAnswer(null,true,0,1000+i));
  records[bank[12].id]=C.recordAnswer(records[bank[12].id],false,0,2000);
  assert.equal(P.select(id,records)[0].id,bank[12].id);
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
  assert.ok(learned.every(q=>q.lessonId===L[0].id));assert.equal(learned.length,35);
});
test('Optional practice is bundled offline and loaded before profile validation',()=>{
  const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  assert.ok(sw.includes("'./practice.js'"));assert.ok(html.includes('src="./practice.js"'));
  assert.ok(html.includes('C.validateState(parsed,AQ,L)'));assert.ok(html.includes('q=>!q.extra&&q.level===level'));
  assert.ok(html.includes("q.type==='order'?wordList(q).map(w=>w.word):[]"),'Translation list must preserve shuffled card order, not reveal the answer');
});
