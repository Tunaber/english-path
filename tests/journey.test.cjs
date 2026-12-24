const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js'),J=require('../journey.js'),V=require('../vocabulary.js'),course=require('../course.js');
const awards=s=>J.achievements(s,course.lessons,course.questions,course.BLOCKS,new Date(2026,11,24,12).getTime());
test('Twenty-one award families cover lessons, time, age, series, vocabulary and all nine directions',()=>{
  const s=C.blank(),list=awards(s);assert.equal(list.length,21);assert.equal(new Set(list.map(a=>a.id)).size,21);
  for(const b of course.BLOCKS)assert.ok(list.some(a=>a.id==='section-'+b.id));
  for(const a of list){assert.ok(a.thresholds.every((t,i)=>t>0&&(!i||t>a.thresholds[i-1])));assert.equal(a.thresholds.length<=9,true);assert.ok(a.progress>=0&&a.progress<=100);}
});
test('Distinct completed lessons award bronze at 10, silver at 20, gold at 30 and diamond at 40',()=>{
  for(const [count,tier,rank] of [[9,0,'Впереди'],[10,1,'Бронза'],[20,2,'Серебро'],[30,3,'Золото'],[40,4,'Алмаз'],[50,5,'Изумруд']]){const s=C.blank();for(const l of course.lessons.slice(0,count))s.lessons[l.id]={readAt:100,completedAt:200,runs:10};const a=awards(s).find(a=>a.id==='lessons');assert.equal(a.tier,tier);assert.equal(a.rank,rank);assert.equal(a.value,count);}
});
test('Series medals use the lifetime best series, not a series that disappears after a missed day',()=>{
  const s=C.blank();for(let i=1;i<=7;i++)s.activity[`2026-01-0${i}`]=1;assert.equal(C.streak(s.activity,new Date(2026,11,24).getTime()),0);assert.equal(awards(s).find(a=>a.id==='streak').tier,2);
});
test('Age uses the profile first-use date, focus uses minutes, and word awards use successful quests only',()=>{
  const s=C.blank();s.created=new Date(2026,11,17,12).getTime();s.seconds=3600;let a=awards(s);assert.equal(a.find(a=>a.id==='age').tier,1);assert.equal(a.find(a=>a.id==='focus').tier,2);
  const d=V.ensureDay(s.vocabulary,'2026-12-24');V.startTest(d);for(const id of d.order)V.submit(s.vocabulary,d,V.byId[id].en);a=awards(s);assert.equal(a.find(a=>a.id==='words').tier,1);assert.equal(a.find(a=>a.id==='quests').tier,1);
});
test('All six profile medals are different, include an accessible level label and grow in detail',()=>{
  const medals=C.LEVELS.map(l=>J.medal(l));assert.equal(new Set(medals).size,6);for(const [i,l] of C.LEVELS.entries()){assert.ok(medals[i].includes(`уровень ${l}`));if(i)assert.ok(medals[i].length>medals[i-1].length);}
});
test('Avatar and word-quest additions do not change version one or remove old chat and draft data',()=>{
  const s=C.blank();s.name='Новое имя';s.avatar='fox';assert.ok(C.validateState(s,course.questions,course.lessons));const saved=C.migrate(JSON.parse(JSON.stringify(s)));assert.equal(saved.avatar,'fox');assert.equal(saved.name,'Новое имя');assert.equal(saved.version,1);
  s.avatar='data:image/jpeg;base64,YQ==';assert.ok(C.validateState(s,course.questions,course.lessons));assert.ok(J.profileHero(s).includes('Ваша аватарка'));assert.ok(J.profileHero(s).includes('не сертификат'));
});
