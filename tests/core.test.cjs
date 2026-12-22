const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js');
const {questions:Q,BLOCKS}=require('../content.js');
const fs=require('node:fs');
const path=require('node:path');
test('444 authored exercises: 74 per level, nine blocks each',()=>{
  assert.equal(Q.length,444);assert.equal(new Set(Q.map(q=>q.id)).size,Q.length);
  for(const level of C.LEVELS){assert.equal(Q.filter(q=>q.level===level).length,74);for(const b of BLOCKS)assert.ok(Q.some(q=>q.level===level&&q.block===b.id));}
});
test('All exercises have answers, explanations and hints; choices are distinct',()=>{
  for(const q of Q){for(const key of ['id','prompt','answer','explanation','hint','topic'])assert.ok(q[key],`${q.id}: ${key}`);
    assert.ok(C.accepts(q,q.answer));
    if(q.type==='choice'){assert.equal(q.options.length,3);assert.equal(new Set(q.options.map(C.normalize)).size,3,q.id);assert.ok(q.options.includes(q.answer));}
    if(q.type==='order')assert.ok(q.answer.split(' ').length>2);
    if(q.block==='reading')assert.ok(q.passage.length>80);
  }
});
test('Answer normalization handles case, punctuation, curly quotes and contractions',()=>{
  assert.ok(C.accepts({answer:'He does not drink coffee.'},"he doesn’t drink coffee!"));
  assert.ok(C.accepts({answer:'I am sorry.'},"I'm sorry"));
  assert.ok(C.accepts({answer:'I cannot swim.'},"I can't swim"));
  assert.ok(C.accepts({answer:'The bus is blue.',alternatives:['The coach is blue.']},'The coach is blue'));
  assert.ok(!C.accepts({answer:'She likes cats.'},'She like cats.'));
});
test('A hinted correct answer gets half credit and a one-day review',()=>{
  const r=C.recordAnswer(null,true,1,1000);assert.equal(r.credit,.5);assert.equal(r.due,1000+C.DAY);assert.equal(r.weak,true);assert.equal(r.helped,1);
});
test('A clean reattempt restores all credit and restarts spacing',()=>{
  const old=C.recordAnswer(null,true,2,1000),r=C.recordAnswer(old,true,0,1000+C.DAY);
  assert.equal(r.credit,1);assert.equal(r.weak,false);assert.equal(r.stage,0);assert.equal(r.reviews,1);
  assert.equal(r.due,1000+2*C.DAY);
});
test('Spaced repetition advances 1,3,7,14,30 days and then remains at 30',()=>{
  let r,now=100000;
  for(const days of [1,3,7,14,30,30]){r=C.recordAnswer(r,true,0,now);assert.equal(r.due-now,days*C.DAY);now=r.due;}
});
test('A failure marks weak, resets interval and cannot increase credit',()=>{
  let r=C.recordAnswer(null,false,0,1000);assert.equal(r.credit,0);assert.equal(r.errors,1);assert.equal(r.weak,true);
  r=C.recordAnswer(C.recordAnswer(null,true,0,1000),false,0,2000);assert.equal(r.credit,.5);assert.equal(r.stage,-1);assert.equal(r.due,2000+C.DAY);
});
test('Progress gives hinted work half of the same weight',()=>{
  assert.equal(C.progress([{id:'x'},{id:'y'}],{x:{credit:1},y:{credit:.5}}),75);
  assert.equal(C.progress([],{}),0);
});
const initial=()=>({level:0,recovery:false,extra:0,hits:0,answered:0});
test('Placement escalates to C2 after six correct stage answers',()=>{
  let s=initial();for(let i=0;i<6;i++)s=C.placementStep(s,true);assert.equal(s.done,true);assert.equal(s.result,'C2');assert.equal(s.answered,6);
});
test('Placement asks three recovery questions; two correct advance',()=>{
  let s=C.placementStep(initial(),false);assert.equal(s.recovery,true);
  s=C.placementStep(s,true);s=C.placementStep(s,false);s=C.placementStep(s,true);
  assert.equal(s.level,1);assert.equal(s.done,undefined);assert.equal(s.recovery,false);
});
test('Failed recovery fixes the learning level, with A1 as the floor',()=>{
  let s=initial();for(const answer of [false,false,true,false])s=C.placementStep(s,answer);
  assert.equal(s.done,true);assert.equal(s.result,'A1');
  s=initial();for(const answer of [true,true,false,false,false,true])s=C.placementStep(s,answer);assert.equal(s.result,'B1');
});
test('A placement run can use all 24 questions with successful recoveries',()=>{
  let s=initial();for(let i=0;i<6;i++)for(const answer of [false,true,true,false])s=C.placementStep(s,answer);
  assert.equal(s.result,'C2');assert.equal(s.answered,24);
});
test('Streak uses local calendar days and can include yesterday',()=>{
  const now=new Date(2026,11,21,12).getTime();assert.equal(C.streak({'2026-12-20':1,'2026-12-19':3},now),2);
  assert.equal(C.streak({'2026-12-21':1,'2026-12-20':1,'2026-12-18':1},now),2);
  assert.equal(C.streak({},now),0);
  assert.equal(C.longestStreak({'2026-03-07':1,'2026-03-08':1,'2026-03-09':1,'2026-12-20':1}),3);
  assert.equal(C.longestStreak({}),0);
});
test('Save validation accepts own saves and rejects malformed imports',()=>{
  const s=C.blank();assert.ok(C.validateState(s,Q));s.records[Q[0].id]=C.recordAnswer(null,true,0);assert.ok(C.validateState(s,Q));
  const invalid=JSON.parse(JSON.stringify(s));invalid.records[Q[0].id].credit=99;assert.ok(!C.validateState(invalid,Q));
  invalid.records={};invalid.level='Z9';assert.ok(!C.validateState(invalid,Q));
  assert.ok(!C.validateState({version:1},Q));
  const numeric=C.blank();numeric.records=7;assert.ok(!C.validateState(numeric,Q));
});
test('Saved answer drafts, hints and completed result validate; broken sessions do not',()=>{
  const s=C.blank();
  s.session={mode:'lesson',ids:['A1-writing-0'],index:0,correct:0,hints:2,answer:'I have',choice:null,tokens:[],result:null,level:'A1',started:Date.now(),adaptive:null};
  assert.ok(C.validateState(s,Q));
  s.session.result={correct:true,answer:'I have a cat.'};s.session.correct=1;assert.ok(C.validateState(s,Q));
  s.session.index=1;assert.ok(!C.validateState(s,Q));s.session.index=0;
  s.session.mode='exam';assert.ok(!C.validateState(s,Q));s.session.mode='lesson';
  s.session.tokens=[0,0];assert.ok(!C.validateState(s,Q));
});
test('Placement session validation accepts a result waiting to continue',()=>{
  const s=C.blank(),adaptive=C.placementStep(initial(),true);
  s.session={mode:'placement',ids:['A1-grammar-0'],index:0,correct:1,hints:0,answer:'',choice:'am',tokens:[],result:{correct:true,answer:'am'},level:'A1',started:Date.now(),adaptive};
  assert.ok(C.validateState(s,Q));s.session.adaptive.level=6;assert.ok(!C.validateState(s,Q));
});
test('Inline app JavaScript parses, manifest is scoped relatively',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
  const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../manifest.json'),'utf8'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
});
test('All precached assets exist and PNG sizes match manifest',()=>{
  const root=path.join(__dirname,'..');
  for(const file of ['index.html','content.js','core.js','manifest.json','sw.js','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png'])assert.ok(fs.existsSync(path.join(root,file)),file);
  for(const size of [192,512]){const data=fs.readFileSync(path.join(root,`icons/icon-${size}.png`));assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size);}
});
