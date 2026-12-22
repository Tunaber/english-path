/* Dependency-free general/lesson chat. The Worker performs inference; no API key in the PWA. */
(function (root) {
  'use strict';
  const MAX_DRAFT = 1500, MAX_MESSAGES = 20, CONTEXT_MESSAGES = 8, MAX_HISTORY_CHARS = 250000;
  const GENERAL_CHAT_ID = 'oduvan-general';
  function generalContext(level) {
    return {id:GENERAL_CHAT_ID,level:['A1','A2','B1','B2','C1','C2'].includes(level)?level:'A1',title:'Общий чат с Одуваном',
      rule:'Это свободный разговор с помощником, без привязки к конкретному уроку.',
      use:'Отвечай на вопросы об английском, помогай с переводом и поддерживай разговор на выбранную учеником тему. Общаться можно по-русски или по-английски.',
      pattern:'Для практики разговора задавай по одному короткому вопросу; для объяснений давай понятные примеры с переводом.',
      avoid:'Не ссылайся на вымышленный текущий урок. Учебный прогресс и ответы на задания в этом чате неизвестны.',examples:[]};
  }
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Only bold is formatted; everything else stays literal text, including HTML and links.
  const format = text => esc(text).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  function lessonContext(l) {
    return { id:l.id, level:l.level, title:l.title, rule:l.rule, use:l.use, pattern:l.pattern,
      avoid:l.avoid, examples:l.examples.map(e=>({en:e.en,ru:e.ru})), ...(l.text?{text:l.text}:{}) };
  }
  function payload(lesson, messages) {
    const recent=[];let size=0;
    for(const m of messages.slice(-CONTEXT_MESSAGES).reverse()){
      const content=m.content.slice(0,m.role==='user'?MAX_DRAFT:4000);
      if(size+content.length>10000)break;
      recent.unshift({role:m.role,content});size+=content.length;
    }
    while(recent[0]?.role==='assistant')recent.shift();
    return {lesson:lessonContext(lesson),messages:recent};
  }
  function trimHistory(chats) {
    const items=Object.values(chats).flatMap(chat=>chat.messages.map(message=>({chat,message})));
    let size=items.reduce((n,item)=>n+item.message.content.length,0);
    if(size<=MAX_HISTORY_CHARS)return;
    // Keep chat from crowding exercise answers out of the browser's storage quota.
    items.sort((a,b)=>a.message.at-b.message.at);
    for(const {chat,message} of items){
      if(size<=MAX_HISTORY_CHARS)break;
      chat.messages.splice(chat.messages.indexOf(message),1);size-=message.content.length;
    }
  }
  function errorText(code) {
    return ({not_configured:'Одуван ещё не подключён: в Cloudflare нужно опубликовать код Worker и добавить привязку Workers AI с именем AI.',
      service_limit:'Сервис ограничил запросы или закончилась бесплатная квота. Попробуйте позже. Уроки доступны как обычно.',
      unavailable:'ИИ сейчас недоступен. Попробуйте позже; урок и ваш вопрос сохранены.',
      empty_answer:'ИИ не успел сформулировать ответ. Попробуйте задать вопрос короче.',
      timeout:'Ответ занял слишком много времени. Попробуйте ещё раз. Повторный запрос может тоже расходовать квоту.',
      offline:'Нет подключения к интернету. Теорию можно читать офлайн; отправьте вопрос, когда появится сеть.',
      bad_request:'Не удалось отправить вопрос. Сократите его и попробуйте ещё раз.',
      network:'Не удалось связаться с Одуваном. Проверьте интернет. Если Worker ещё показывает Hello World, его код пока не заменён.'})[code] || 'Одуван временно недоступен. Попробуйте позже.';
  }
  async function ask(endpoint, body, {signal,fetcher=root.fetch.bind(root)}={}) {
    const response=await fetcher(endpoint.replace(/\/$/,'')+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal,credentials:'omit',cache:'no-store'});
    let data;try{data=await response.json();}catch(_){throw Object.assign(new Error('not_configured'),{code:'not_configured'});}
    if(!response.ok)throw Object.assign(new Error(data?.error||'unavailable'),{code:response.status===429?'service_limit':data?.error||'unavailable'});
    if(typeof data?.answer!=='string'||!data.answer.trim()||data.answer.length>6000)throw Object.assign(new Error('empty_answer'),{code:'empty_answer'});
    return data.answer.trim();
  }
  function mount({root:host,getState,save,endpoint,confirmClear}) {
    let lesson=null,opened=false,busy=false,error='',opener=null,request=null,contextId=null;
    host.innerHTML=`<button type="button" class="oduvan-launcher" id="oduvan-launcher" aria-label="Открыть общий чат с Одуваном" title="Одуван — общий чат" aria-haspopup="dialog" aria-controls="oduvan-panel" aria-expanded="false" hidden><span aria-hidden="true">✺</span></button><aside class="oduvan-panel" id="oduvan-panel" role="dialog" aria-modal="false" aria-labelledby="oduvan-title" hidden>
      <header class="oduvan-head"><span class="oduvan-flower" aria-hidden="true">✺</span><div class="grow"><h2 id="oduvan-title">Одуван</h2><p>Терпеливый помощник по английскому</p></div><button type="button" class="icon-btn" id="oduvan-close" aria-label="Свернуть Одувана">×</button></header>
      <div class="oduvan-context" id="oduvan-context"></div><div class="oduvan-messages" id="oduvan-messages" role="log" aria-label="Переписка с Одуваном" aria-live="polite" aria-relevant="additions"></div>
      <div class="oduvan-error" id="oduvan-error" role="status" hidden></div>
      <form class="oduvan-form" id="oduvan-form"><label class="oduvan-consent" id="oduvan-consent-row"><input type="checkbox" id="oduvan-consent"><span>Разрешаю отправлять Cloudflare мои сообщения, недавнюю переписку и учебный контекст чата (в уроке — его теорию) для ответа ИИ. Не указывайте личные данные.</span></label>
      <div class="oduvan-compose"><label class="sr-only" for="oduvan-input">Ваш вопрос Одувану</label><textarea id="oduvan-input" maxlength="1500" rows="2" placeholder="Например: что значит be?" enterkeyhint="enter"></textarea><button class="oduvan-send" id="oduvan-send" type="submit" aria-label="Отправить вопрос">↑</button></div>
      <div class="oduvan-meta"><span id="oduvan-count">0 / 1500</span><button class="oduvan-clear" id="oduvan-clear" type="button">Удалить эту переписку</button></div><p class="oduvan-notice">ИИ может ошибаться. До 20 сообщений в каждом чате; при заполнении старые удаляются. Нужен интернет; бесплатная квота общая.</p><button class="oduvan-clear" id="oduvan-revoke" type="button" hidden>Отозвать согласие на отправку</button></form></aside>`;
    const $=id=>host.querySelector('#oduvan-'+id);
    function chat(){const state=getState();return state.chats[lesson.id]||(state.chats[lesson.id]={draft:'',messages:[]});}
    function updateControls(){
      const state=getState(),input=$('input');
      $('send').disabled=busy||!input.value.trim()||!state.assistantConsent||!root.navigator.onLine;
      $('clear').disabled=busy;input.disabled=busy;$('count').textContent=`${input.value.length} / ${MAX_DRAFT}`;
      $('consent-row').hidden=state.assistantConsent;$('consent').checked=state.assistantConsent;
      $('panel').classList.toggle('oduvan-needs-consent',!state.assistantConsent);
      $('revoke').hidden=!state.assistantConsent;$('revoke').disabled=busy;
    }
    function showError(){
      const text=!root.navigator.onLine?errorText('offline'):error;
      $('error').textContent=text;$('error').hidden=!text;
    }
    function renderMessages(){
      if(!lesson)return;
      const messages=chat().messages,general=lesson.id===GENERAL_CHAT_ID;
      const greeting=general?'Привет! Я Одуван. Можно спросить об английском, разобрать фразу или просто потренироваться в разговоре — без выбора урока.':`Привет! Я Одуван. Разберём «${esc(lesson.title)}» вместе? Можно спросить о любом слове, правиле или примере.`;
      const suggestions=general?['Давай поговорим по-английски о моём дне','Помоги перевести фразу','Объясни разницу между am, is и are']:['Объясни эту тему совсем просто','Покажи ещё два примера с переводом','Что значит be и когда оно нужно?'];
      $('messages').innerHTML=`<div class="oduvan-message oduvan-greeting"><span class="oduvan-author">Одуван · знакомство</span><p class="oduvan-text">${greeting} Это приветствие, а не ответ ИИ.</p></div>`+
        messages.map(m=>`<div class="oduvan-message ${m.role==='user'?'user':''}"><span class="oduvan-author">${m.role==='user'?'Вы':'Одуван · ИИ'}</span><p class="oduvan-text">${format(m.content)}</p></div>`).join('')+
        (!messages.length?`<div class="oduvan-suggestions">${suggestions.map(t=>`<button type="button" data-prompt="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'')+
        (busy?'<p class="oduvan-status" role="status">Одуван обдумывает вопрос…</p>':'');
      $('messages').scrollTop=$('messages').scrollHeight;
    }
    function paint(){
      if(!lesson)return;
      const general=lesson.id===GENERAL_CHAT_ID;
      $('panel').classList.toggle('oduvan-general',general);
      $('context').innerHTML=general?'<strong>Общий чат · без привязки к уроку</strong><br>Своя переписка; разговор не меняет оценки и прогресс.':`<strong>${esc(lesson.level)} · Текущая тема:</strong> ${esc(lesson.title)}<br>Окно можно свернуть — теория остаётся на месте.`;
      $('clear').textContent=general?'Удалить общий чат':'Удалить переписку урока';
      $('input').placeholder=general?'Спросите об английском или начните разговор…':'Например: что значит be?';
      $('input').value=chat().draft;renderMessages();updateControls();showError();
    }
    function close(){
      opened=false;$('panel').hidden=true;$('launcher').setAttribute('aria-expanded','false');document.body.classList.remove('oduvan-open');
      if(opener?.isConnected)opener.focus({preventScroll:true});
    }
    function open(l){
      if(busy&&lesson?.id!==l.id)cancel();
      lesson=l;error='';opener=l.id===GENERAL_CHAT_ID?$('launcher'):Array.from(document.querySelectorAll('[data-action="oduvan"]')).find(b=>b.dataset.value===l.id)||document.activeElement;opened=true;$('panel').hidden=false;
      $('launcher').setAttribute('aria-expanded',String(l.id===GENERAL_CHAT_ID));
      document.body.classList.add('oduvan-open');paint();$('close').focus({preventScroll:true});
    }
    function cancel(){request?.abort();request=null;busy=false;}
    async function send(){
      if(!lesson||busy)return;
      const state=getState(),entry=chat(),text=$('input').value.trim().slice(0,MAX_DRAFT);
      if(!text||!state.assistantConsent)return;
      if(!root.navigator.onLine){showError();return;}
      // A retry reuses the pending last question rather than duplicating it.
      if(entry.messages.at(-1)?.role!=='user'||entry.messages.at(-1)?.content!==text)entry.messages.push({role:'user',content:text,at:Date.now()});
      entry.messages=entry.messages.slice(-MAX_MESSAGES);entry.draft=text;trimHistory(state.chats);save();error='';busy=true;
      const controller=new AbortController();request=controller;
      const timer=setTimeout(()=>controller.abort('timeout'),60000);
      const body=payload(lesson,entry.messages);paint();
      try{
        const answer=await ask(endpoint,body,{signal:controller.signal});
        if(getState()!==state||request!==controller)return;
        entry.messages.push({role:'assistant',content:answer,at:Date.now()});entry.messages=entry.messages.slice(-MAX_MESSAGES);entry.draft='';trimHistory(state.chats);save();
      }catch(e){
        if(getState()===state&&request===controller)error=errorText(controller.signal.aborted?(controller.signal.reason==='timeout'?'timeout':'unavailable'):e.code||'network');
      }finally{
        clearTimeout(timer);
        if(request===controller){request=null;busy=false;if(getState()===state)paint();}
      }
    }
    $('launcher').onclick=()=>{if(contextId===GENERAL_CHAT_ID)open(generalContext(getState().level));};
    $('close').onclick=close;
    $('input').oninput=()=>{if(!lesson)return;chat().draft=$('input').value.slice(0,MAX_DRAFT);save();updateControls();};
    $('consent').onchange=()=>{getState().assistantConsent=$('consent').checked;save();updateControls();};
    $('revoke').onclick=()=>{getState().assistantConsent=false;save();updateControls();};
    $('form').onsubmit=e=>{e.preventDefault();send();};
    $('input').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send();}};
    $('messages').onclick=e=>{const button=e.target.closest('[data-prompt]');if(!button||busy)return;chat().draft=button.dataset.prompt;$('input').value=chat().draft;save();updateControls();$('input').focus();};
    $('clear').onclick=()=>{if(!lesson||busy)return;const state=getState(),id=lesson.id;confirmClear(()=>{if(getState()!==state)return;delete state.chats[id];save();error='';if(lesson?.id===id)paint();});};
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();close();}});
    for(const type of ['online','offline'])root.addEventListener(type,()=>{updateControls();showError();});
    return {open,close,sync(id){contextId=id;$('launcher').hidden=id!==GENERAL_CHAT_ID;document.body.classList.toggle('oduvan-menu',id===GENERAL_CHAT_ID);if(lesson&&(id!==lesson.id||!opened)){if(id!==lesson.id){cancel();error='';}if(opened)close();}}};
  }
  const api={GENERAL_CHAT_ID,generalContext,MAX_DRAFT,MAX_MESSAGES,CONTEXT_MESSAGES,MAX_HISTORY_CHARS,lessonContext,payload,trimHistory,errorText,ask,format,mount};
  if(typeof module!=='undefined')module.exports=api;
  root.EnglishOduvan=api;
})(typeof globalThis!=='undefined'?globalThis:this);
