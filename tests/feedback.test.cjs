const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const F=require('../feedback.js'),C=require('../core.js'),P=require('../practice.js');
const {lessons,questions}=require('../course.js');
const lesson=id=>lessons.find(l=>l.id===id);
test('Feedback isolates a changed word, a missing phrase, an extra word and word order',()=>{
  assert.deepEqual(F.difference('She is at home.','She are at home.'),{expected:'is',actual:'are',position:2,reordered:false});
  assert.equal(F.difference('She is at home.','She at home.').expected,'is');
  assert.equal(F.difference('She is at home.','She is is at home.').actual,'is');
  assert.equal(F.difference('Is she at home?','She is at home.').reordered,true);
  assert.equal(F.difference('She is at home.','She is at home.').expected,'');
});
test('Be feedback explains agreement and tense rather than displaying all lesson theory',()=>{
  const q=P.byLesson['A1-rule-0'][0];
  const text=F.explain(q,'is',lesson(q.lessonId));
  assert.match(text.difference,/is.*am/);assert.match(text.reason,/I требует am/);
  const past={type:'input',answer:'was',passage:'He ___ here yesterday.',explanation:'Прошлое.'};
  assert.match(F.explain(past,'is',lesson('A2-rule-9')).reason,/прошедшая.*настоящее/);
});
test('Borrow/lend feedback addresses the opposite direction in the actual wrong answer',()=>{
  const q=P.byLesson['A2-word-4'][0];
  assert.match(F.explain(q,'lend',lesson(q.lessonId)).reason,/получает.*даёт/);
});
test('Reordered questions explain the auxiliary position; read-aloud feedback does not diagnose an accent',()=>{
  const question={type:'order',answer:'Does your uncle play tennis?',explanation:'Порядок вопроса.'};
  assert.match(F.explain(question,'Your uncle does play tennis?',lesson('A1-rule-4')).reason,/перед подлежащим/);
  const q=P.byLesson['A1-speaking-unit-0'][0];
  assert.match(F.explain(q,'Hello my name Tom',lesson(q.lessonId)).reason,/не акцент.*распознаватель/s);
});
test('Reading explanations refer to the current text, not the original lesson text or full theory',()=>{
  for(const l of lessons.filter(l=>l.block==='reading'))for(const q of [...P.byLesson[l.id],...P.transferByLesson[l.id]]){
    const text=F.explain(q,q.options[1],l);
    assert.ok(text.reason.length>=40&&text.reason.length<=450,q.id);
    assert.ok(!text.reason.includes('{'),q.id);assert.notEqual(text.reason,l.use,q.id);
  }
  const q=P.byLesson['A1-reading-text-0'][0];
  assert.match(F.explain(q,'On foot',lesson(q.lessonId)).reason,/tram/);
});
test('Targeted feedback distinguishes indirect questions, modal forms and irregular plurals',()=>{
  const indirect={type:'order',answer:'Do you know where the library is?',explanation:'Вложенный вопрос.'};
  assert.match(F.explain(indirect,'Do you know where is the library?',lesson('B2-rule-8')).reason,/Во вложенном вопросе/);
  const modal={type:'input',answer:'swim',passage:'She can ___ well.'};
  for(const wrong of ['swims','swimming','to swim'])assert.match(F.explain(modal,wrong,lesson('A1-rule-8')).reason,/После модального/);
  const plural={type:'input',answer:'geese',passage:'One goose, two ___.'};
  assert.match(F.explain(plural,'gooses',lesson('A1-rule-7')).reason,/множественное число.*goose.*geese/);
});
test('Every exercise produces bounded, nonempty feedback, while accepted alternatives are not marked wrong',()=>{
  for(const q of [...questions,...P.questions]){
    const out=F.explain(q,'wrong answer',lesson(q.lessonId));
    assert.ok(out.reason&&out.reason.length<=450,q.id);assert.ok(!out.reason.includes('undefined'),q.id);
    assert.equal(F.explain(q,q.answer,lesson(q.lessonId)).difference,null,q.id);
    for(const answer of q.alternatives||[])assert.equal(F.explain(q,answer,lesson(q.lessonId)).difference,null,q.id);
  }
});
test('Feedback renders only a short explanation before collapsed theory; all new dependencies are offline',()=>{
  const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),sw=fs.readFileSync(require.resolve('../sw.js'),'utf8');
  const view=html.slice(html.indexOf('function resultView('),html.indexOf('function answerValue('));
  assert.ok(view.includes('EnglishFeedback.explain'));assert.ok(view.includes('feedback.reason'));
  assert.ok(!view.includes('lesson.avoid'));assert.ok(!view.includes('Где начинается отличие'));
  assert.ok(/<details class="lesson-help"><summary>Правило/.test(view));assert.ok(!view.includes('<details open'));
  for(const file of ['feedback.js','speech.js','situations-more.js','situations.js','situations-reading.js','situations-skills.js','situations-vocabulary.js']){
    assert.ok(html.includes(`src="./${file}"`),file);assert.ok(sw.includes(`'./${file}'`),file);
  }
  assert.ok(html.indexOf('src="./situations-more.js"')<html.indexOf('src="./situations.js"'));
});
