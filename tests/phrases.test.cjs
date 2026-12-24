const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const phrase=require('../phrase-source.js');
const {questions,lessons}=require('../course.js');
const extra=require('../practice.js').questions;
test('Whole-phrase selection reconstructs the correct sentence, not a gap word or the wrong learner answer',()=>{
  assert.equal(phrase({prompt:'I ___ a student.',answer:'am'}),'I am a student.');
  assert.equal(phrase({prompt:'Вставьте слово',passage:'These windows ___ clean.',answer:'are'}),'These windows are clean.');
  assert.equal(phrase({prompt:'Слушайте',situation:'We are at home.',answer:'are'}),'We are at home.');
  assert.equal(phrase({prompt:'Какое значение?',passage:'I drink water every day.',answer:'вода'}),'I drink water every day.');
  assert.equal(phrase({prompt:'Как обычно отвечают?',answer:'You are welcome.'}),'You are welcome.');
  assert.equal(phrase({prompt:'Полностью русское задание',answer:'Ответ тоже по-русски'}),null);
});
test('Every translatable question has a complete nonempty offline translation, including legacy optional IDs',()=>{
  const translations=require('../phrase-translations.js');let covered=0;
  for(const q of [...questions,...extra]){const en=phrase(q);if(!en)continue;assert.ok(Object.hasOwn(translations,en),q.id+': '+en);assert.equal(typeof translations[en],'string');assert.ok(translations[en].trim().length>0,q.id);assert.ok(!/_{2,}/.test(en),q.id);covered++;}
  assert.ok(covered>10000);assert.equal(translations['These windows are clean.'],'Эти окна чистые.');
  // Repeated English examples may have different equally valid Russian wording.
  // Verify the deterministic final seed precedence, not every duplicate at once.
  const corpus=require('../scripts/translation-corpus.cjs');
  const expected={...corpus.seeds,...require('../scripts/translation-overrides.json')};
  for(const en of corpus.texts)if(Object.hasOwn(expected,en))assert.equal(translations[en],expected[en],en);
});
test('Build-time translation splits paragraphs without discarding sentences or quoted replies',()=>{
  const {texts,segments}=require('../scripts/translation-corpus.cjs');
  for(const en of texts)assert.equal(segments[en].join(' ').replace(/\s+/g,' '),en.replace(/\s+/g,' '),en);
  assert.deepEqual(segments['Rosa works in a shop. She goes to work by tram. She starts at nine.'],['Rosa works in a shop.','She goes to work by tram.','She starts at nine.']);
  assert.equal(segments['A guest says, "Thank you for the invitation." A polite reply is "You are welcome."'].length,2);
});
test('Reviewed cultural formulas preserve meaning and multi-sentence reading retains later facts',()=>{
  const translations=require('../phrase-translations.js');
  assert.equal(translations['A guest says, "Thank you for the coffee." A polite reply is "You are welcome."'],'Гость говорит: «Спасибо за кофе». Вежливый ответ — «Пожалуйста».');
  assert.ok(translations['A British letter beginning Dear Sir or Madam about the booking traditionally ends Yours faithfully.'].includes('Yours faithfully'));
  const rosa=translations['Rosa works in a shop. She goes to work by tram. She starts at nine.'];
  assert.match(rosa,/магазин/);assert.match(rosa,/трамва/);assert.match(rosa,/девят/);
  const map=translations['In The Empty Map, the final testimony resolves every contradiction. The critic finds that neatness troubling because the earlier doubt gave the novel its force.'];
  assert.ok(map.includes('Пустая карта'));assert.ok(map.includes('неопределённость'));
  for(const [en,ru] of Object.entries(translations))assert.ok(!/&(?:quot|apos|amp|lt|gt|#39|#34);/.test(ru),en);
});
test('Translation appears only inside the answered result and all new modules are bundled offline',()=>{
  const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),sw=fs.readFileSync(require.resolve('../sw.js'),'utf8');
  const result=html.slice(html.indexOf('function resultView('),html.indexOf('function answerValue('));assert.ok(result.includes('${wholePhraseView(q)}'));assert.ok(html.includes('locked?resultView(q,s)'));
  for(const file of ['phrase-source.js','phrase-translations.js','journey.js','vocabulary-data.js','vocabulary.js','lexicon-ui.js']){assert.ok(html.includes(`src="./${file}"`));assert.ok(sw.includes(`'./${file}'`));assert.ok(fs.existsSync(require.resolve('../'+file)));}
  for(const file of ['journey.css','translations-LICENSE.html'])assert.ok(sw.includes(`'./${file}'`));
});
