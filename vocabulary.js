/* Separate daily-word progress: never changes lesson IDs, queues or course scores. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const bank=node?require('./vocabulary-data.js'):root.EnglishVocabularyData;
  const dictionary=node?require('./dictionary.js'):root.EnglishDictionary;
  const byId=Object.fromEntries(bank.map(w=>[w.id,w]));
  const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/’/g,"'").trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();
  const blank=()=>({mastered:{},seen:{},days:{}});
  function shuffle(list,seed){
    let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
    const out=[...list];for(let i=out.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;
  }
  function ensureDay(v,day,level='A1'){
    if(v.days[day])return v.days[day];
    const levels=['A1','A2','B1','B2','C1','C2'],rank=w=>Math.max(0,levels.indexOf(w.level)-Math.max(0,levels.indexOf(level)));
    // Unseen first, then least-recently offered. Nearby difficulty breaks ties.
    const pool=shuffle(bank.filter(w=>!v.mastered[w.id]),day).sort((a,b)=>(v.seen[a.id]||'').localeCompare(v.seen[b.id]||'')||rank(a)-rank(b));
    if(pool.length<10)return null; // Never silently recycle green words or call 8/8 a 10/10 quest.
    const ids=pool.slice(0,10).map(w=>w.id);
    ids.forEach(id=>{v.seen[id]=day;});
    return v.days[day]={day,ids,order:[...ids],answers:[],draft:'',attempts:0,best:0,phase:'study',completedAt:null};
  }
  function startTest(d){if(!d||d.completedAt)return false;d.attempts++;d.order=shuffle(d.ids,`${d.day}:${d.attempts}`);d.answers=[];d.draft='';d.phase='test';return true;}
  function submit(v,d,text,now=Date.now()){
    if(!d||d.phase!=='test'||d.answers.length>=10||!String(text).trim())return false;
    const id=d.order[d.answers.length];d.answers.push({id,text:String(text).slice(0,100),correct:normalize(text)===normalize(byId[id].en)});d.draft='';
    if(d.answers.length===10){
      const score=d.answers.filter(a=>a.correct).length;d.best=Math.max(d.best,score);d.phase='result';
      if(score===10){d.completedAt=now;for(const word of d.ids)v.mastered[word]=v.mastered[word]||now;}
    }
    return true;
  }
  const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00'));
  function validate(v){
    const map=o=>o&&typeof o==='object'&&!Array.isArray(o);
    if(!map(v)||!map(v.mastered)||!map(v.seen)||!map(v.days))return false;
    if(!Object.entries(v.mastered).every(([id,t])=>Object.hasOwn(byId,id)&&Number.isFinite(t)&&t>0)||!Object.entries(v.seen).every(([id,d])=>Object.hasOwn(byId,id)&&dateOK(d)))return false;
    for(const [day,d] of Object.entries(v.days)){
      if(!dateOK(day)||!d||d.day!==day||!Array.isArray(d.ids)||d.ids.length!==10||new Set(d.ids).size!==10||!d.ids.every(id=>Object.hasOwn(byId,id))||!Array.isArray(d.order)||d.order.length!==10||new Set(d.order).size!==10||!d.order.every(id=>d.ids.includes(id))||!Array.isArray(d.answers)||d.answers.length>10||typeof d.draft!=='string'||d.draft.length>100||!Number.isInteger(d.attempts)||d.attempts<0||!Number.isInteger(d.best)||d.best<0||d.best>10||!['study','test','result'].includes(d.phase)||!(d.completedAt===null||Number.isFinite(d.completedAt)&&d.completedAt>0))return false;
      if(!d.answers.every((a,i)=>a&&a.id===d.order[i]&&typeof a.text==='string'&&a.text.length<=100&&typeof a.correct==='boolean'&&a.correct===(normalize(a.text)===normalize(byId[a.id].en))))return false;
      if(d.phase==='study'&&d.answers.length||d.phase==='test'&&(d.answers.length>=10||!d.attempts)||d.phase==='result'&&(d.answers.length!==10||!d.attempts))return false;
      const score=d.answers.filter(a=>a.correct).length;
      if(d.phase==='result'&&d.best<score||d.completedAt&&(!d.ids.every(id=>v.mastered[id])||score!==10||d.phase!=='result')||d.phase==='result'&&score===10&&!d.completedAt)return false;
    }
    return true;
  }
  const entries=Object.entries(dictionary).map(([en,[lemma,ru]])=>({en,lemma,ru:byId[en]?.ru||ru}));
  // Multiword learning items also belong in the searchable dictionary.
  for(const w of bank)if(!Object.hasOwn(dictionary,w.en))entries.push({en:w.en,lemma:w.en,ru:w.ru});
  const index=entries.map(e=>({...e,key:normalize(e.en),meanings:e.ru.split(/[;,]/).map(normalize),ruWords:normalize(e.ru).split(/[^\p{L}\p{N}-]+/u),search:normalize(`${e.en} ${e.lemma} ${e.ru}`)})).sort((a,b)=>a.en.localeCompare(b.en,'en'));
  function search(query,mastered={},onlyMastered=false,page=0){
    const key=normalize(query),parts=key.split(' ').filter(Boolean);
    const list=index.filter(e=>(!onlyMastered||mastered[e.en]||mastered[e.lemma])&&parts.every(p=>e.search.includes(p)));
    const rank=e=>!key?0:e.key===key?0:e.meanings.includes(key)?1:e.key.startsWith(key)?2:e.ruWords.includes(key)?3:e.meanings.some(m=>m.startsWith(key))?4:5;
    list.sort((a,b)=>rank(a)-rank(b));
    const pages=Math.max(1,Math.ceil(list.length/40)),safePage=Math.max(0,Math.min(pages-1,page));
    return {total:list.length,pages,page:safePage,items:list.slice(safePage*40,safePage*40+40)};
  }
  const api={bank,byId,blank,normalize,ensureDay,startTest,submit,validate,search};
  if(node)module.exports=api;else root.EnglishVocabulary=api;
})(typeof globalThis!=='undefined'?globalThis:this);
