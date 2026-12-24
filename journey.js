/* Profile presentation and progressive awards. Course totals remain unchanged. */
(function(root){
  'use strict';
  const node=typeof module!=='undefined'&&module.exports,C=node?require('./core.js'):root.EnglishCore;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const avatars={initial:'',leaf:'🌿',sun:'☀️',moon:'🌙',fox:'🦊',owl:'🦉',cat:'🐈',whale:'🐋',mountain:'🏔️',flower:'🌼',planet:'🪐',compass:'🧭',book:'📖'};
  const avatarNames={initial:'Инициал',leaf:'Веточка',sun:'Солнце',moon:'Луна',fox:'Лиса',owl:'Сова',cat:'Кошка',whale:'Кит',mountain:'Горы',flower:'Цветок',planet:'Планета',compass:'Компас',book:'Книга'};
  const ranks=['Бронза','Серебро','Золото','Алмаз','Изумруд','Рубин','Сапфир','Звёздный','Легенда'];
  function medal(level='A1'){
    const tier=Math.max(0,C.LEVELS.indexOf(level)),points=Array.from({length:6+tier*4},(_,i)=>{const a=i/(6+tier*4)*Math.PI*2;return `<circle cx="${60+48*Math.cos(a)}" cy="${60+48*Math.sin(a)}" r="${tier>2?1.9:1.2}"/>`;}).join('');
    const leaves=tier?Array.from({length:4+tier},(_,i)=>{const y=88-i*7,x=25-Math.sin(i/(4+tier)*Math.PI)*6;return `<path d="M${x} ${y}q-12-2-9-10q10 0 9 10Zm${120-x} ${y}q12-2 9-10q-10 0-9 10Z"/>`;}).join(''):'';
    const gems=tier>=3?'<path class="medal-gem" d="m60 5 6 8-6 8-6-8Zm-44 51 5 7-5 7-5-7Zm88 0 5 7-5 7-5-7Z"/>':'';
    return `<svg class="level-medal level-medal-${level}" viewBox="0 0 120 138" role="img" aria-label="Медаль профиля: уровень ${level}"><path class="medal-ribbon" d="m34 87-9 43 20-9 12 13 5-44Zm52 0 9 43-20-9-12 13-5-44Z"/><circle class="medal-face" cx="60" cy="60" r="51"/><circle class="medal-line" cx="60" cy="60" r="43"/><g class="medal-detail">${points}${leaves}</g>${gems}${tier>=4?'<path class="medal-crown" d="m43 31-4-12 12 6 9-13 9 13 12-6-4 12Z"/>':''}<text x="60" y="69" text-anchor="middle">${level}</text><path class="medal-line" d="M45 79h30"/></svg>`;
  }
  function avatar(s){return s.avatar?.startsWith('data:image/')?`<img class="profile-avatar" src="${esc(s.avatar)}" alt="Ваша аватарка" width="84" height="84">`:`<span class="profile-avatar" aria-label="Аватарка">${esc(avatars[s.avatar]||s.name?.[0]?.toUpperCase()||'E')}</span>`;}
  function profileHero(s){
    const level=s.level||'A1';
    return `<section class="profile-passport card"><div class="passport-decoration" aria-hidden="true"></div><span class="eyebrow muted">ЛИЧНАЯ КОЛЛЕКЦИЯ ВПЕЧАТЛЕНИЙ И ПОБЕД</span><div class="passport-main">${avatar(s)}<div class="grow"><h2 id="profile-display-name">${esc(s.name||'Исследователь английского')}</h2><p class="small muted">С нами с ${new Date(s.created).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}</p><span class="pill">${level} · ${s.level?'текущий ориентир':'начало пути'}</span></div><div class="passport-medal">${medal(level)}</div></div><p class="small muted">Медаль становится богаче от A1 до C2 и следует выбранному уровню курса. ${s.placement?'Есть результат диагностики.':'Уровень можно выбрать самостоятельно.'} Это оформление профиля, не сертификат CEFR.</p></section>`;
  }
  function ageDays(created,now){const a=new Date(created),b=new Date(now);return Math.max(0,Math.floor((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/C.DAY));}
  function achievements(s,lessons,questions,blocks,now=Date.now()){
    const complete=lessons.filter(l=>s.lessons?.[l.id]?.completedAt),records=Object.values(s.records),quests=Object.values(s.vocabulary?.days||{}).filter(d=>d.completedAt);
    const definitions=[
      ['lessons','Путешественник','Пройти разные уроки',complete.length,[10,20,30,40,50,75,100,150,216],'📚'],
      ['clean','Точность мысли','Освоить разные задания без подсказок',records.filter(r=>r.credit===1).length,[1,25,100,250,500,1000,2500,5000,10000],'🎯'],
      ['streak','Держать ритм','Лучшая серия дней с ответами',C.longestStreak(s.activity),[3,7,14,30,60,90,180,365,730],'🔥'],
      ['focus','Глубокое погружение','Минуты активного времени',Math.floor(s.seconds/60),[15,60,180,360,600,1200,3000,6000,12000],'⌛'],
      ['age','Давние друзья','Дни с первого запуска профиля',ageDays(s.created,now),[7,30,90,180,365,730,1095,1460,1825],'🌱'],
      ['days','Возвращаться к важному','Дни, в которые вы отвечали',Object.values(s.activity).filter(x=>x>0).length,[3,10,30,60,100,180,365,500,1000],'🗓️'],
      ['reviews','Надёжная память','Чистые повторные ответы',records.reduce((a,r)=>a+r.reviews,0),[10,25,50,100,250,500,1000,2500,5000],'🔁'],
      ['recover','Работа над ошибками','Задания с прежней ошибкой, освоенные на 100%',records.filter(r=>r.errors>0&&r.credit===1).length,[1,5,15,30,60,100,200,400,800],'🧩'],
      ['perfect','Всё по полочкам','Завершённые уроки: все 5 заданий освоены на 100%',complete.filter(l=>l.questionIds.every(id=>s.records[id]?.credit===1)).length,[1,5,10,20,40,60,100,150,216],'✨'],
      ['exams','Новые горизонты','Сдать экзамены разных уровней',Object.values(s.exams).filter(e=>(e.best??e.score)>=80).length,[1,2,3,4,5,6],'🏆'],
      ['words','Коллекционер слов','Слова, подтверждённые в тесте 10/10',Object.keys(s.vocabulary?.mastered||{}).length,[10,20,30,50,100,150,250,350,420],'💬'],
      ['quests','Слово каждый день','Ежедневные квесты, сданные на 10/10',quests.length,[1,3,7,10,15,20,30,40,42],'🗝️']
    ];
    for(const b of blocks){const total=lessons.filter(l=>l.block===b.id).length;definitions.push([`section-${b.id}`,b.title,'Пройти разные уроки этого направления',complete.filter(l=>l.block===b.id).length,[...new Set([1,3,5,10,20,30,40,50,total].filter(t=>t<=total))].sort((a,b)=>a-b),'✦']);}
    return definitions.map(([id,title,description,value,thresholds,symbol])=>{const tier=thresholds.filter(t=>value>=t).length,next=thresholds[tier]||null;return {id,title,description,value,thresholds,symbol,tier,rank:tier?ranks[tier-1]:'Впереди',next,progress:next?Math.min(100,Math.floor(value/next*100)):100};});
  }
  function rewards(s,l,q,b){const list=achievements(s,l,q,b);return `<section class="rewards-section"><div class="section-title row between"><div><span class="eyebrow muted">НАГРАДЫ РАСТУТ ВМЕСТЕ С ВАМИ</span><h2>Сокровищница пути</h2></div><span class="pill">${list.filter(a=>a.tier).length} / ${list.length}</span></div><p class="small muted">Одна медаль — много ступеней: бронза → серебро → золото → алмаз и выше. Полученный ранг серии сохраняется по вашему лучшему результату.</p><div class="reward-grid">${list.map(a=>`<article class="reward-card reward-tier-${a.tier}"><span class="reward-emblem" aria-hidden="true">${a.symbol}</span><div class="reward-copy"><span class="reward-rank">${a.rank}${a.tier?` · ${a.tier}/${a.thresholds.length}`:''}</span><h3>${a.title}</h3><p>${a.description}</p><div class="progress" role="progressbar" aria-label="${a.title}" aria-valuenow="${a.progress}" aria-valuemin="0" aria-valuemax="100"><span style="width:${a.progress}%"></span></div><strong class="small">${a.value} ${a.next?`/ ${a.next}`:'· высшая ступень'}</strong><details><summary>Все ступени</summary><ol>${a.thresholds.map((t,i)=>`<li>${ranks[i]} — ${t}${a.value>=t?' ✓':''}</li>`).join('')}</ol></details></div></article>`).join('')}</div></section>`;}
  function avatarSettings(s){return `<div class="avatar-settings"><h4>Аватарка</h4><p class="small muted">Выберите символ или загрузите свою фотографию. Копия хранится внутри профиля и резервной копии.</p><div class="avatar-choices">${Object.entries(avatars).map(([id,symbol])=>`<button class="avatar-choice ${s.avatar===id?'selected':''}" data-action="avatar-preset" data-value="${id}" aria-label="${avatarNames[id]}" aria-pressed="${s.avatar===id}">${symbol||esc(s.name?.[0]?.toUpperCase()||'E')}</button>`).join('')}</div><button class="btn secondary full" data-action="avatar-upload">Загрузить фотографию</button><p class="small muted">JPEG, PNG или WebP до 8 МБ. Уменьшим до 160 × 160 — без большого расхода памяти.</p></div>`;}
  const api={avatars,medal,avatar,profileHero,achievements,rewards,avatarSettings};
  if(node)module.exports=api;else root.EnglishJourney=api;
})(typeof globalThis!=='undefined'?globalThis:this);
