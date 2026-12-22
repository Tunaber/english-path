/* Optional practice: ten fixed, reproducible activities for every lesson.
   Reuses its worked examples, not unstudied topics; core exercise IDs stay intact. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports;
  const course=node?require('./course.js'):root.EnglishCourse;
  const questions=[],byLesson={};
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
    byLesson[l.id]=list;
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
    questions.push(q);byLesson[first.id].push(q);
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
    questions.push(q);byLesson[first.id].push(q);
  });
  const firstBank=byLesson[first.id];
  byLesson[first.id]=Array.from({length:10},(_,i)=>[
    firstBank.find(q=>q.id===`${first.id}-extra-context-${i}`),
    firstBank.find(q=>q.id===`${first.id}-extra-sentence-${i}`)
  ]).flat().concat(firstBank.filter(q=>!q.id.includes('-context-')&&!q.id.includes('-sentence-')));
  // Fresh items first, then errors/hinted work, then the oldest mastered items.
  function select(lessonId,records,limit=10){
    const rank=q=>!records[q.id]?0:records[q.id].weak?1:2;
    const list=byLesson[lessonId]||[];
    return [...list].sort((a,b)=>rank(a)-rank(b)||(records[a.id]?.last||0)-(records[b.id]?.last||0)||list.indexOf(a)-list.indexOf(b)).slice(0,limit);
  }
  const api={questions,byLesson,select};
  if(node)module.exports=api;else root.EnglishPractice=api;
})(typeof globalThis!=='undefined'?globalThis:this);
