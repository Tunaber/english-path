const {test}=require('node:test');
const assert=require('node:assert/strict');
const V=require('../vocabulary.js'),C=require('../core.js'),course=require('../course.js'),practice=require('../practice.js');
const all=[...course.questions,...practice.questions];
const run=(v,d,wrong=-1)=>{assert.ok(V.startTest(d));for(const [i,id] of d.order.entries())assert.ok(V.submit(v,d,i===wrong?'wrong answer':V.byId[id].en,100000));};
test('Learning bank contains 420 unique headwords with clear bilingual meanings and level labels',()=>{
  assert.equal(V.bank.length,420);assert.equal(new Set(V.bank.map(w=>w.id)).size,420);
  for(const w of V.bank){assert.equal(w.en,w.id);assert.match(w.en,/^[a-z -]+$/);assert.match(w.ru,/[А-Яа-яЁё]/);assert.ok(C.LEVELS.includes(w.level));}
  assert.equal(V.byId.window.ru,'окно');assert.equal(require('../dictionary.js').windows[1],'окна; множественное число window');
});
test('One local date has one stable ten-word set, also after reload and a level change',()=>{
  const v=V.blank(),d=V.ensureDay(v,'2026-12-24','A1'),saved=JSON.parse(JSON.stringify(v));
  assert.equal(d.ids.length,10);assert.equal(new Set(d.ids).size,10);
  assert.strictEqual(V.ensureDay(v,'2026-12-24','C2'),d);
  assert.deepEqual(V.ensureDay(saved,'2026-12-24').ids,d.ids);assert.ok(V.validate(saved));
});
test('9/10 does not master any words; retry uses the same ten and 10/10 masters all atomically',()=>{
  const v=V.blank(),d=V.ensureDay(v,'2026-12-24'),ids=[...d.ids];run(v,d,4);
  assert.equal(d.best,9);assert.equal(d.completedAt,null);assert.equal(Object.keys(v.mastered).length,0);assert.ok(V.validate(v));
  run(v,d);assert.equal(d.best,10);assert.equal(d.attempts,2);assert.deepEqual(d.ids,ids);assert.equal(Object.keys(v.mastered).length,10);assert.ok(d.completedAt);assert.ok(V.validate(v));
  assert.equal(V.startTest(d),false);assert.equal(V.submit(v,d,'anything'),false);
});
test('An unsuccessful day gets different words tomorrow while enough unseen words remain',()=>{
  const v=V.blank(),a=V.ensureDay(v,'2026-12-24');run(v,a,0);const b=V.ensureDay(v,'2026-12-25');assert.ok(b.ids.every(id=>!a.ids.includes(id)));
});
test('Green words never return, even after 42 completed days and bank exhaustion',()=>{
  const v=V.blank(),seen=new Set();
  for(let i=0;i<42;i++){const day=C.localDay(new Date(2026,0,1+i,12)),d=V.ensureDay(v,day);assert.ok(d);for(const id of d.ids){assert.ok(!seen.has(id));seen.add(id);}run(v,d);}
  assert.equal(seen.size,420);assert.equal(Object.keys(v.mastered).length,420);assert.equal(V.ensureDay(v,'2027-01-01'),null);assert.ok(V.validate(v));
});
test('Fewer than ten available words does not produce a misleading shortened quest',()=>{
  const v=V.blank();for(const w of V.bank.slice(0,-8))v.mastered[w.id]=1000;assert.equal(V.ensureDay(v,'2026-12-24'),null);
});
test('A saved mid-test draft, order and previous failed result survive profile export/import without touching a lesson session',()=>{
  const s=C.blank(),d=V.ensureDay(s.vocabulary,'2026-12-24');V.startTest(d);V.submit(s.vocabulary,d,V.byId[d.order[0]].en);d.draft='some tex';
  const q=course.questions[0];s.session={mode:'review',ids:[q.id],index:0,correct:0,hints:0,answer:'old lesson draft',choice:null,tokens:[],result:null,level:'A1',started:1000,adaptive:null};
  const copy=C.migrate(JSON.parse(JSON.stringify(s)));assert.ok(C.validateState(copy,all,course.lessons));assert.deepEqual(copy.session,s.session);assert.deepEqual(copy.vocabulary,s.vocabulary);
});
test('Returning to study after a failed attempt keeps best score and permits another valid attempt',()=>{
  const v=V.blank(),d=V.ensureDay(v,'2026-12-24');run(v,d,1);d.phase='study';d.answers=[];d.draft='';assert.ok(V.validate(v));assert.equal(d.best,9);run(v,d);assert.ok(V.validate(v));
});
test('English answers accept case and final punctuation, but do not accept Russian or different words',()=>{
  const v=V.blank(),d=V.ensureDay(v,'2026-12-24');V.startTest(d);const en=V.byId[d.order[0]].en;V.submit(v,d,en.toUpperCase()+'!');assert.equal(d.answers[0].correct,true);V.submit(v,d,V.byId[d.order[1]].ru);assert.equal(d.answers[1].correct,false);
});
test('Bilingual search prioritises an exact match and keeps mastered forms green by their lemma',()=>{
  const en=V.search('window'),ru=V.search('окно');assert.equal(en.items[0].en,'window');assert.equal(ru.items[0].en,'window');
  assert.ok(V.search('WiNdOw').items[0].en==='window');assert.ok(V.search('window',{window:1000},true).items.length>0);assert.equal(V.search('window',{},true).total,0);
  assert.equal(V.search('no_such_word_at_all').total,0);assert.ok(V.search('заботиться').items.some(w=>w.en==='look after'));
});
test('Malformed or incomplete daily-state fields are rejected, while legacy profiles migrate additively',()=>{
  const s=C.blank();delete s.vocabulary;delete s.avatar;assert.ok(C.validateState(s,all,course.lessons));const old=JSON.stringify(s);const migrated=C.migrate(s);assert.equal(JSON.stringify(s),old);assert.deepEqual(migrated.vocabulary,V.blank());assert.equal(migrated.avatar,'initial');
  const v=V.blank(),d=V.ensureDay(v,'2026-12-24');d.ids.pop();assert.equal(V.validate(v),false);
});
