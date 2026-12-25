/* Legacy IDs remain readable forever; new sessions use authored, distinct situations.
   Knowledge checks have a separate bank and only admit completed lessons. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const course=node?require('./course.js'):root.EnglishCourse;
  const situations=node?require('./situations.js'):root.EnglishSituations;
  const questions=[],legacyByLesson={},byLesson={},transferByLesson={};
  const words=text=>Array.from(text.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+)*/g));
  for(const l of course.lessons){
    const list=[];
    function add(key,q){
      const item={id:`${l.id}-extra-${key}`,lessonId:l.id,level:l.level,block:l.block,topic:l.title,extra:true,
        hint:'Вернитесь к правилу и примерам этой темы. Подсказка ограничивает оценку половиной.',...q};
      list.push(item);questions.push(item);
    }
    l.examples.forEach((e,i)=>{
      const explanation=`${e.en} — ${e.ru} ${l.use}`;
      const recall=`Восстановите английскую формулировку из примера урока: «${e.ru}». Используйте именно учебный пример, не свободный перевод.`;
      add(`${i}-order`,{type:'order',prompt:`Соберите пример по переводу: ${e.ru}`,answer:e.en,explanation});
      add(`${i}-recall`,{type:'input',prompt:recall,answer:e.en,explanation});
      add(`${i}-listen`,{type:'listen',prompt:'Прослушайте знакомый пример и запишите его целиком. Регистр и конечная пунктуация не важны.',answer:e.en,recallPrompt:recall,explanation});
      const tokens=words(e.en),pattern=new Set(words(l.pattern).map(m=>m[0].toLowerCase()));
      const token=tokens.find(m=>pattern.has(m[0].toLowerCase())&&m[0].length>1)||tokens.find(m=>m[0].length>3)||tokens[0];
      add(`${i}-gap`,{type:'input',prompt:`Восстановите одно слово в примере. Смысл: ${e.ru}`,passage:e.en.slice(0,token.index)+'___'+e.en.slice(token.index+token[0].length),answer:token[0],explanation});
      const tail=e.en.trim().split(/\s+/).slice(-Math.min(3,Math.max(1,e.en.trim().split(/\s+/).length-1))).join(' ');
      add(`${i}-ending`,{type:'input',prompt:`Дополните окончание знакомого примера (весь пропуск). Смысл: ${e.ru}`,passage:e.en.slice(0,e.en.length-tail.length)+'___',answer:tail,explanation});
    });
    legacyByLesson[l.id]=list;
  }
  const first=course.lessons.find(l=>l.id==='A1-rule-0');
  const gaps=[
    ['I ___ at home.','am','Я дома.','С I нужна форма am.'],
    ['You and I ___ friends.','are','Мы с тобой друзья.','You and I = we: are.'],
    ['The coffee ___ hot.','is','Кофе горячий.','The coffee = it: is.'],
    ['My parents ___ busy.','are','Мои родители заняты.','My parents = they: are.'],
    ['___ your sister a student?','Is','Твоя сестра студентка?','Вопрос с be: is перед your sister.'],
    ['Where ___ my keys?','are','Где мои ключи?','Keys — множественное число; после where ставим are.'],
    ['I ___ not late.','am','Я не опоздал.','Состояние: I am not late.'],
    ['The children ___ not tired.','are','Дети не устали.','Children = they: are not.'],
    ['These books ___ new.','are','Эти книги новые.','These books — несколько книг: are.'],
    ['___ I in the right room?','Am','Я в нужной комнате?','В вопросе с I форма am выносится вперёд.']
  ];
  gaps.forEach(([passage,answer,ru,why],i)=>{
    const q={id:`${first.id}-extra-context-${i}`,lessonId:first.id,level:'A1',block:'grammar',topic:first.title,extra:true,type:'input',
      prompt:`Вставьте форму be. Смысл: ${ru}`,passage,answer,hint:'I → am; he/she/it → is; you/we/they → are.',explanation:`${passage.replace('___',answer)} — ${ru} ${why}`};
    questions.push(q);legacyByLesson[first.id].push(q);
  });
  const sentences=[
    ['She is not hungry.','Она не голодна.'],['Are they at school?','Они в школе?'],
    ['We are in the kitchen.','Мы на кухне.'],['Is he your brother?','Он твой брат?'],
    ['You are not alone.','Ты не один.'],['The windows are open.','Окна открыты.'],
    ['Where is the station?','Где станция?'],['I am a new student.','Я новый студент.'],
    ['My phone is not here.','Моего телефона здесь нет.'],['Are we late?','Мы опоздали?']
  ];
  sentences.forEach(([answer,ru],i)=>{
    const q={id:`${first.id}-extra-sentence-${i}`,lessonId:first.id,level:'A1',block:'grammar',topic:first.title,extra:true,type:'order',
      prompt:`Соберите фразу: ${ru}`,answer,hint:'Вопрос с be: am/is/are перед подлежащим. Отрицание: be + not.',explanation:`${answer} — ${ru} ${first.use}`};
    questions.push(q);legacyByLesson[first.id].push(q);
  });
  for(const l of course.lessons){
    byLesson[l.id]=[];transferByLesson[l.id]=[];
    situations.get(l.id).forEach((s,i)=>{
      const transfer=i>=24;
      const q={id:`${l.id}-${transfer?'transfer':'situation'}-v1-${i}`,lessonId:l.id,level:l.level,block:l.block,topic:l.title,extra:true,
        transfer,situation:s.sentence,target:s.answer,hint:`Примените конструкцию темы: ${l.pattern}.`,
        explanation:s.reading?s.note:(s.note||l.use),type:'input',prompt:'Вставьте пропущенное слово или выражение по правилу этой темы.',passage:s.passage,answer:s.answer};
      if(s.reading){q.type='choice';q.prompt=s.prompt;q.options=s.options;}
      else if(l.block==='speaking')Object.assign(q,{type:'speak',prompt:`Прочитайте вслух. ${s.note}`,passage:s.sentence,answer:s.sentence});
      else if(l.block==='listening')Object.assign(q,{type:'listen',prompt:'Прослушайте новую фразу и запишите её целиком.',passage:undefined,answer:s.sentence,
        recallPrompt:'Соберите новую фразу из карточек. В этом браузере нет синтеза речи.'});
      else if(l.block==='sentences'||l.block==='dialogue'||(l.block==='writing'&&i%2===1)||(l.block==='grammar'&&i%4===1))
        Object.assign(q,{type:'order',prompt:s.dialogue?`${s.note} Соберите подходящую реплику из карточек.`:'Соберите новое предложение из карточек, применяя правило темы.',passage:undefined,answer:s.sentence});
      // The lexical choice is given, not a scored hint: practise the verb form,
      // rather than guess which of many grammatical actions the author chose.
      if(q.type==='input'&&s.baseForm)Object.assign(q,{baseForm:s.baseForm,
        prompt:`Поставьте глагол «${s.baseForm}» в нужную форму по правилу этой темы. Введите только пропуск.`});
      questions.push(q);(transfer?transferByLesson:byLesson)[l.id].push(q);
    });
  }
  // Fresh items first, then errors/hinted work, then the oldest mastered items.
  function select(lessonId,records,limit=24){
    const rank=q=>!records[q.id]?0:records[q.id].weak?1:2;
    const list=byLesson[lessonId]||[];
    return [...list].sort((a,b)=>rank(a)-rank(b)||(records[a.id]?.last||0)-(records[b.id]?.last||0)||list.indexOf(a)-list.indexOf(b)).slice(0,limit);
  }
  function transferPool(state,{block,level}={}){
    return course.lessons.filter(l=>state.lessons?.[l.id]?.completedAt&&(!block||l.block===block)&&(!level||l.level===level)).flatMap(l=>transferByLesson[l.id]);
  }
  function selectTransfer(state,{block,level,limit=12,random=Math.random}={}){
    const records=state.records||{},pool=transferPool(state,{block,level});
    // Unseen transfer items always precede repeats. Within a pass, spread over topics.
    const rank=q=>records[q.id]?1:0,groups=new Map();
    for(const q of pool){if(!groups.has(q.lessonId))groups.set(q.lessonId,[]);groups.get(q.lessonId).push(q);}
    const queues=[...groups.values()].map(qs=>qs.map(q=>({q,tie:random()})).sort((a,b)=>rank(a.q)-rank(b.q)||(records[a.q.id]?.last||0)-(records[b.q.id]?.last||0)||a.tie-b.tie).map(x=>x.q));
    const out=[];
    while(out.length<limit){
      const candidates=queues.filter(qs=>qs.length).map(qs=>({qs,tie:random()})).sort((a,b)=>rank(a.qs[0])-rank(b.qs[0])||(records[a.qs[0].id]?.last||0)-(records[b.qs[0].id]?.last||0)||a.tie-b.tie);
      if(!candidates.length)break;
      const bestRank=rank(candidates[0].qs[0]);
      for(const {qs} of candidates){if(out.length>=limit)break;if(rank(qs[0])===bestRank)out.push(qs.shift());}
    }
    return out;
  }
  const api={questions,legacyByLesson,byLesson,transferByLesson,select,transferPool,selectTransfer};
  if(node)module.exports=api;else root.EnglishPractice=api;
})(typeof globalThis!=='undefined'?globalThis:this);
