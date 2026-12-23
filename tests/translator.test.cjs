const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const T=require('../translator.js');
const dictionary=require('../dictionary.js');
const corpus=require('../scripts/word-corpus.cjs');
const C=require('../core.js');

test('Every English token in the current course has a local dictionary entry',()=>{
  assert.ok(Object.keys(corpus).length>4600);
  for(const word of Object.keys(corpus))assert.ok(T.lookup(word).found,word);
  // The expanded 24+8 banks need more vocabulary; retain a bounded offline payload.
  assert.ok(fs.statSync(path.join(__dirname,'../dictionary.js')).size<400000);
});
test('Tokenization preserves contractions, hyphens, text offsets and surrounding punctuation',()=>{
  const text='Слово: “I’m” — student; eleven-year-old. Can’t?';
  assert.deepEqual(T.tokens(text).map(t=>t.word),['I’m','student','eleven-year-old','Can’t']);
  for(const t of T.tokens(text))assert.equal(text.slice(t.index,t.index+t.word.length),t.word);
});
test('Tokenization does not translate fragments of Russian, accented words, IDs or CEFR labels',()=>{
  assert.deepEqual(T.tokens('A1 C2 Répondez plaît грамматика test_id 123 abc123'),[]);
  assert.deepEqual(T.tokens('___ water ___').map(t=>t.word),['water']);
});
test('Translation keeps a and I, but does not turn arbitrary single letters into words',()=>{
  for(const word of ['E','B','C','x','y','z'])assert.equal(T.isWord(word),false,word);
  for(const word of ['I','a','A','be','student',"I'm"])assert.equal(T.isWord(word),true,word);
});
test('Annotation requires an explicit educational scope; avatars and interface labels are excluded',()=>{
  const source=fs.readFileSync(path.join(__dirname,'../translator.js'),'utf8');
  assert.ok(source.includes("const scope='[data-translate],.oduvan-text'"));
  for(const excluded of ['.avatar','.brand','.pill','.eyebrow','[aria-hidden="true"]','.oduvan-author'])assert.ok(source.includes(excluded),excluded);
  assert.ok(source.includes('!node.parentElement.closest(scope)'));
});
test('Inflections and ambiguous contractions have explicit base forms or explanations',()=>{
  assert.equal(T.lookup('went').lemma,'go');assert.equal(T.lookup('books').lemma,'book');
  assert.equal(T.lookup('students').lemma,'student');assert.equal(T.lookup('studied').lemma,'study');
  assert.ok(T.lookup('WAS').translation.includes('был'));
  assert.ok(T.lookup('I’D').translation.includes('had / I would'));
  assert.ok(T.lookup('CAN’T').translation.includes('не могу'));
  assert.ok(T.lookup('it’s').translation.includes('is / it has'));
});
test('Unknown words have an honest fallback rather than a guessed translation or network call',()=>{
  for(const word of ['unlistednewword','__proto__','constructor','<img>'])assert.equal(T.lookup(word).found,false);
  assert.ok(T.lookup('unlistednewword').translation.includes('нет во встроенном словаре'));
  assert.ok(T.lookup('student’s').found);
});
test('Diagnostics and final exams never permit translation, including checked answers',()=>{
  for(const mode of ['placement','exam']){
    assert.equal(T.allowed(mode),false);
    for(const result of [null,{correct:true}])assert.equal(T.isHint({mode,result}),false);
  }
  for(const mode of ['lesson','daily','review'])assert.equal(T.allowed(mode),true);
});
test('Translation charges assistance only during an unanswered exercise, using existing scoring',()=>{
  assert.equal(T.isHint(null),false);
  const session={mode:'lesson',result:null,hints:0};
  assert.equal(T.isHint(session,true),false);assert.equal(T.isHint(session,false),true);
  session.hints=Math.max(1,session.hints);
  assert.equal(C.recordAnswer(null,true,session.hints).credit,0.5);
  session.result={correct:true};assert.equal(T.isHint(session,false),false);
});
test('Dictionary values are plain text, bounded, and accompanied by reusable attribution',()=>{
  for(const [word,[base,meaning]] of Object.entries(dictionary)){
    assert.ok(word&&base&&meaning,word);assert.equal(typeof meaning,'string');
    assert.ok(meaning.length<1500,word);
    assert.ok(!meaning.includes('[['),word);
  }
  const notice=fs.readFileSync(path.join(__dirname,'../dictionary-LICENSE.html'),'utf8');
  for(const term of ['WikDict','Wiktionary','DBnary','CC BY-SA 4.0','2026-11','Изменения'])assert.ok(notice.includes(term));
});
test('Translation runtime and attribution are in the atomic offline cache',()=>{
  const root=path.join(__dirname,'..'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const file of ['dictionary.js','translator.js','translator.css','dictionary-LICENSE.html']){
    assert.ok(sw.includes(`'./${file}'`),file);assert.ok(fs.existsSync(path.join(root,file)),file);
    if(file!=='dictionary-LICENSE.html')assert.ok(html.includes(`./${file}`),file);
  }
  assert.ok(html.includes('EnglishTranslator.allowed(state.session?.mode)'));
  assert.ok(html.includes('EnglishTranslator.isHint(s,'));
});
