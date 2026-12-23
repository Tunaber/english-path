/* Local, deterministic feedback: identify the actual edit, then explain one rule.
   This is not a free-translation or accent evaluator. No network/AI dependency. */
(function(root){
  'use strict';
  const C=typeof module!=='undefined'&&module.exports?require('./core.js'):root.EnglishCore;
  const tokens=text=>C.normalize(text).split(' ').filter(Boolean);
  function difference(expected,actual){
    const e=tokens(expected),a=tokens(actual);let start=0,endE=e.length,endA=a.length;
    while(start<endE&&start<endA&&e[start]===a[start])start++;
    while(endE>start&&endA>start&&e[endE-1]===a[endA-1]){endE--;endA--;}
    return {expected:e.slice(start,endE).join(' '),actual:a.slice(start,endA).join(' '),position:start+1,
      reordered:e.length===a.length&&[...e].sort().join(' ')===[...a].sort().join(' ')};
  }
  function brief(text,max=330){
    const clean=String(text||'').replace(/\s+/g,' ').trim();
    const sentences=clean.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[clean];
    let result=sentences.slice(0,2).join('').trim();
    if(result.length>max){result=result.slice(0,max-1).replace(/\s+\S*$/,'')+'…';}
    return result;
  }
  function rule(q,lesson,d,answer){
    const e=d.expected,a=d.actual,context=q.situation||q.passage||q.answer;
    const full=C.normalize(q.answer),gap=q.type==='input'&&q.passage?.includes('___');
    const target=gap?full:e;
    if(q.type==='speak')return 'Сравнивается распознанный текст, не акцент. Исправьте выделенное отличие или повторите фразу; распознаватель тоже может ошибиться.';
    if(d.reordered){
      if(/could you tell|do you know|he asked|she asked/i.test(q.answer))return 'Во вложенном вопросе нужен прямой порядок: подлежащее перед глаголом, без вопросительной перестановки внутри.';
      if(/^(do|does|did|am|is|are|was|were|can|have|has|will)\b/i.test(q.answer))return 'Это прямой вопрос: вспомогательный или модальный глагол ставится перед подлежащим. Нужен порядок «'+brief(e,110)+'».';
      if(/\bnot\b/.test(full))return 'В отрицании not идёт после вспомогательного или модального глагола. Остальные слова сохраняют порядок конструкции.';
      return 'Слова выбраны, но изменён их порядок. Здесь схема: '+brief(lesson.pattern,160)+'.';
    }
    if(['am','is','are','was','were'].includes(target)){
      const before=(q.passage||'').split('___')[0].trim();
      if(['was','were'].includes(target)&&['am','is','are'].includes(a))return 'Контекст относится к прошлому: нужна прошедшая форма be — '+target+', а '+a+' выражает настоящее время.';
      if(['am','is','are'].includes(target)&&['was','were'].includes(a))return 'Контекст относится к настоящему: нужна форма '+target+', а '+a+' переносит ситуацию в прошлое.';
      if(/\bI$/.test(before)||/^I (am|was)\b/.test(q.answer))return 'Подлежащее I требует '+target+': «I '+target+'». Другая форма be здесь не согласуется с I.';
      if(/there$/i.test(before))return 'В there is/are форма зависит от следующего существительного: '+(target==='are'?'несколько предметов → are.':'один предмет или неисчисляемое вещество → is.');
      if(target==='are'||target==='were')return 'Подлежащее обозначает несколько лиц/предметов или you: нужна форма '+target+', а не форма единственного числа.';
      return 'Здесь подлежащее в единственном числе (he/she/it), поэтому нужна форма '+target+'.';
    }
    if(['do','does','did'].includes(target))return target==='did'?'Речь о прошлом: вопрос или отрицание строится с did, а смысловой глагол остаётся в начальной форме.':target==='does'?'Подлежащее — he/she/it или один человек/предмет, поэтому помощник does. После него смысловой глагол без -s.':'С I/you/we/they и множественным подлежащим нужен do, не does. Смысловой глагол остаётся без -s.';
    const beforeTarget=gap?C.normalize(q.passage).split('___')[0].trim().split(' ').at(-1):tokens(q.answer)[d.position-2];
    const wrongForm=gap?C.normalize(answer):a;
    if(['can','cannot','must','should','could','would','will'].includes(beforeTarget)&&target&&!target.includes(' ')&&/^(to \w+|\w+(s|ing))$/.test(wrongForm)&&!['is','has','was'].includes(target))return 'После модального глагола нужна начальная форма без to и без -s/-ing: '+target+'.';
    if(['a','an','the'].includes(target)){
      if(target==='an')return 'Следующее слово начинается с гласного звука: для одного ещё не определённого предмета нужен an, не a.';
      if(target==='a')return 'Это один ещё не определённый предмет; следующее слово начинается с согласного звука, поэтому a, не an.';
      return 'Предмет уже назван или однозначно указан в ситуации. Поэтому нужен the, а не артикль для нового неопределённого предмета.';
    }
    if(['much','many','few','little'].includes(target))return ['many','few'].includes(target)?'Речь об исчисляемых предметах во множественном числе. '+target+' сочетается с такими предметами, а не с неисчисляемым количеством.':'Речь о неисчисляемом количестве. '+target+' используется с ним, а many/few требуют исчисляемое множественное число.';
    if(target==='borrow'&&a==='lend')return 'Borrow — взять у другого на время: здесь вещь получает подлежащее. Lend означало бы, что оно само даёт вещь.';
    if(target==='lend'&&a==='borrow')return 'Lend — дать другому на время: здесь подлежащее отдаёт вещь. Borrow означало бы, что оно берёт её у другого.';
    const plurals={children:'child',men:'man',women:'woman',people:'person',feet:'foot',teeth:'tooth',mice:'mouse',geese:'goose'};
    if(gap&&plurals[target]&&/\b(one|two|three|four|five)\b/i.test(context))return 'Здесь нужно множественное число от '+plurals[target]+': '+target+'. Это неправильная форма: обычное -s/-es к единственному числу не добавляется.';
    if(gap&&/One \w+, (three|four)/i.test(context)&&/ies$/.test(target))return 'Нужно множественное число. После согласной конечная y меняется на ies: '+target+', а не просто добавляется -s.';
    if(gap&&/One \w+, three/i.test(context)&&/es$/.test(target))return 'Нужно множественное число. После этого окончания добавляется -es: '+target+', а не только -s.';
    if(/\b(enjoy|enjoys|avoid|finished|suggested)\b/.test(C.normalize(context))&&/ing$/.test(target))return 'После enjoy/avoid/finish/suggest действие оформляется через -ing: '+target+'. Начальная форма или to + глагол здесь не подходит.';
    if(/\b(has|have|had|having)\s+___/.test(C.normalize(q.passage||''))&&target)return 'После have/has/had в этой конструкции нужна третья форма (V3): '+target+'. Не начальная форма и не форма -ing.';
    if(target==='not')return 'Здесь отрицается действие или состояние. Not ставится после помощника/be; без него смысл становится утвердительным.';
    let explanation=q.explanation||lesson.use;
    for(const sentence of [q.situation,q.answer])if(sentence&&explanation.startsWith(sentence))explanation=explanation.slice(sentence.length).replace(/^\s*[—–-]?\s*/, '');
    return brief(explanation||lesson.use);
  }
  function explain(q,answer,lesson){
    if(C.accepts(q,answer))return {difference:null,reason:brief(q.explanation||lesson.use)};
    if(q.type==='choice')return {difference:null,reason:brief(q.explanation||lesson.use,450)};
    const d=difference(q.answer,answer),short=value=>brief(value,100);
    const where=d.reordered?'Нарушен порядок слов.':!d.actual?'Пропущено: «'+short(d.expected)+'».':!d.expected?'Лишнее: «'+short(d.actual)+'».':'Вместо «'+short(d.actual)+'» нужно «'+short(d.expected)+'».';
    let reason=rule(q,lesson,d,answer);
    if(q.type==='listen'&&!d.reordered)reason='В записи звучит «'+short(d.expected||q.answer)+'». '+(q.target&&d.expected===C.normalize(q.target)?reason:'Здесь нужно записать услышанную фразу, а не заменить её другой по смыслу.');
    return {difference:where,reason:brief(reason,450)};
  }
  const api={difference,explain};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EnglishFeedback=api;
})(typeof globalThis!=='undefined'?globalThis:this);
