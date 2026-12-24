const C=require('../course.js'),P=require('../practice.js'),phrase=require('../phrase-source.js');
const seeds=Object.fromEntries(C.lessons.flatMap(l=>l.examples.map(e=>[e.en,e.ru])));
for(const q of C.questions){
  const en=phrase(q);
  if(!en)continue;
  if(q.prompt.startsWith('Переведите: '))seeds[en]=q.prompt.slice('Переведите: '.length);
  if(q.prompt.startsWith('Соберите предложение: '))seeds[en]=q.prompt.slice('Соберите предложение: '.length);
}
const texts=[...new Set([...C.questions,...P.questions].map(phrase).filter(Boolean))].sort();
// Marian is sentence-trained: translating a whole paragraph can silently omit
// sentences. Keep the runtime context whole, but translate each sentence once.
function sentences(text){
  const parts=text.split(/(?<=[.!?]["»”]?)\s+(?=["“]?[A-Z])/),out=[];
  for(const part of parts){
    if(out.length&&/\b(?:Mr|Mrs|Ms|Dr|Prof|St|e\.g|i\.e)\.$/.test(out[out.length-1]))out[out.length-1]+=' '+part;
    else out.push(part);
  }
  return out;
}
const segments=Object.fromEntries(texts.map(en=>[en,sentences(en)]));
module.exports={texts,seeds:{...require('./translation-reviewed.cjs')(texts),...seeds},segments};
if(require.main===module)process.stdout.write(JSON.stringify(module.exports));
