const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const C=require('../core.js');
const legacy=require('../content.js');
const {lessons:L,questions:Q,BLOCKS}=require('../course.js');

test('216 lessons, 1080 exercises: every level and every branch has theory first',()=>{
  assert.equal(L.length,216);assert.equal(Q.length,1080);
  assert.equal(new Set(L.map(l=>l.id)).size,L.length);
  assert.equal(new Set(Q.map(q=>q.id)).size,Q.length);
  for(const level of C.LEVELS){
    assert.equal(L.filter(l=>l.level===level).length,36);
    assert.equal(Q.filter(q=>q.level===level).length,180);
    for(const block of BLOCKS)assert.ok(L.some(l=>l.level===level&&l.block===block.id));
  }
  for(const lesson of L){
    assert.equal(lesson.questionIds.length,5,lesson.id);
    for(const key of ['title','rule','use','pattern','avoid'])assert.ok(lesson[key]?.length>3,`${lesson.id} ${key}`);
    assert.equal(lesson.examples.length,2);
    for(const example of lesson.examples)assert.ok(example.en&&example.ru,lesson.id);
    for(const id of lesson.questionIds){
      const q=Q.find(q=>q.id===id);assert.ok(q,id);
      assert.equal(q.lessonId,lesson.id);assert.equal(q.level,lesson.level);assert.equal(q.block,lesson.block);
    }
  }
});
test('All exercises belong to one lesson and include usable answers, explanations and hints',()=>{
  const linked=L.flatMap(l=>l.questionIds);
  assert.equal(new Set(linked).size,Q.length);
  for(const q of Q){
    for(const key of ['id','lessonId','prompt','answer','explanation','hint','topic'])assert.ok(q[key],`${q.id} ${key}`);
    assert.ok(C.accepts(q,q.answer));
    assert.ok(!q.explanation.includes('undefined'),q.id);
    if(q.type==='choice'){
      assert.equal(q.options.length,3);assert.equal(new Set(q.options.map(C.normalize)).size,3,q.id);
      assert.ok(q.options.includes(q.answer));
    }
    if(q.block==='reading')assert.ok(q.passage.length>80,q.id);
  }
});
test('All 444 stable exercise IDs survive; legacy draft validation and additive migration preserve progress',()=>{
  const state=C.blank();delete state.lessons;
  state.records['A1-grammar-0']=C.recordAnswer(null,true,1,1000);
  state.history.push({id:'A1-grammar-0',correct:true,answer:'am',hints:1,at:1000,mode:'lesson'});
  state.session={mode:'lesson',ids:['A1-writing-0'],index:0,correct:0,hints:2,answer:'I have',choice:null,tokens:[],result:null,level:'A1',started:1000,adaptive:null};
  const before=JSON.stringify(state);
  assert.ok(C.validateState(state,Q,L));
  const migrated=C.migrate(state);
  assert.equal(JSON.stringify(state),before);assert.deepEqual(migrated.lessons,{});
  assert.deepEqual(migrated.records,state.records);assert.deepEqual(migrated.history,state.history);assert.deepEqual(migrated.session,state.session);
  for(const q of legacy.questions)assert.ok(Q.some(x=>x.id===q.id),q.id);
});
test('Old scores, placement and a read-only lesson never admit unseen topics into learned-material tests',()=>{
  const state=C.blank();state.level='C2';
  for(const q of Q)state.records[q.id]=C.recordAnswer(null,true,0);
  assert.equal(C.learnedQuestions(Q,L,state).length,0);
  state.lessons[L[0].id]={readAt:1000};
  assert.equal(C.learnedQuestions(Q,L,state).length,0);
  C.finishLesson(state,L[0],2000);
  assert.deepEqual(C.learnedQuestions(Q,L,state).map(q=>q.id).sort(),[...L[0].questionIds].sort());
  assert.ok(C.validateState(state,Q,L));
});
test('Lesson completion preserves first theory read and increments attempts on full replays',()=>{
  const state=C.blank(),lesson=L[0];state.lessons[lesson.id]={readAt:1000};
  C.finishLesson(state,lesson,2000);C.finishLesson(state,lesson,3000);
  assert.deepEqual(state.lessons[lesson.id],{readAt:1000,completedAt:3000,runs:2});
});
test('New lesson queue, theory acknowledgement and saved drafts validate',()=>{
  const state=C.blank(),lesson=L[0];
  state.session={mode:'lesson',lessonId:lesson.id,theoryFor:null,ids:lesson.questionIds,index:0,correct:0,hints:0,answer:'',choice:null,tokens:[],result:null,level:lesson.level,started:1000,adaptive:null};
  assert.ok(C.validateState(state,Q,L));
  state.lessons[lesson.id]={readAt:1000};state.session.theoryFor=lesson.id;state.session.showTheory=true;state.session.hints=1;
  assert.ok(C.validateState(state,Q,L));
  state.session.ids=lesson.questionIds.slice(0,4);assert.ok(!C.validateState(state,Q,L));
});
test('Malformed or unknown lesson metadata is rejected without changing valid legacy import support',()=>{
  for(const lessons of [[],7,{'made-up-lesson':{readAt:1000}},{[L[0].id]:{readAt:1000,completedAt:999}},{[L[0].id]:{readAt:1000,runs:-1}}]){
    const state=C.blank();state.lessons=lessons;assert.ok(!C.validateState(state,Q,L));
  }
});
test('Error breakdown identifies the first normalized difference without claiming free translations are impossible',()=>{
  assert.deepEqual(C.answerDifference({type:'input',answer:'She does not drink tea.'},'She not drink tea'),{position:2,expected:'does',actual:'not'});
  assert.deepEqual(C.answerDifference({type:'input',answer:'I have a cat.'},'I have'),{position:3,expected:'a',actual:null});
  assert.equal(C.answerDifference({type:'input',answer:'He does not work.'},"He doesn't work!"),null);
  assert.equal(C.answerDifference({type:'choice',answer:'is'},'are'),null);
});
test('Separable take for granted has grammatical worked examples and a contextual gap answer',()=>{
  const lesson=L.find(l=>l.title.startsWith('take for granted'));
  const gap=Q.find(q=>q.id===`${lesson.id}-check-0`);
  assert.equal(gap.answer,'take');assert.ok(lesson.examples[0].en.includes('for granted.'));
  assert.equal(gap.passage.replace('___',gap.answer),'Do not take your friends for granted.');
});
test('Every runtime dependency is in the new atomic offline cache',()=>{
  const root=path.join(__dirname,'..'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const file of ['core.js','content.js','grammar.js','course-skills.js','course.js']){
    assert.ok(html.includes(`src="./${file}"`),file);assert.ok(sw.includes(`'./${file}'`),file);assert.ok(fs.existsSync(path.join(root,file)),file);
  }
  assert.ok(sw.includes('english-path-v2-lessons'));
  for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
});
