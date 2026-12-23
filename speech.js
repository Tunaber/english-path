/* Browser speech recognition lifecycle. Never records/uploads audio itself.
   Recognition is supplied by the browser/OS and can require a network service. */
(function(root){
  'use strict';
  const fallback='На iPhone: нажмите поле ответа, переключите клавиатуру на English и нажмите её микрофон. Если диктовка недоступна, произнесите фразу вслух и введите текст для самопроверки.';
  const errors={
    'not-allowed':'Доступ к микрофону или распознаванию запрещён. Проверьте разрешение микрофона для Safari/этого сайта и ограничения устройства.',
    'service-not-allowed':'Браузер или система не разрешает службу распознавания. Попробуйте открыть сайт в Safari, а не во встроенном окне приложения.',
    'audio-capture':'Браузер не получил звук микрофона. Проверьте микрофон и закройте другие приложения, использующие его.',
    'no-speech':'Речь не обнаружена. Поднесите телефон ближе и попробуйте ещё раз.',
    network:'Служба распознавания недоступна по сети. Проверьте интернет или используйте диктовку клавиатуры.',
    'language-not-supported':'Английское распознавание недоступно в этой системе. Используйте английскую диктовку клавиатуры.',
    aborted:'Распознавание прервано. Можно запустить его снова.'
  };
  const errorText=code=>errors[code]||'Не удалось запустить или завершить распознавание. Попробуйте ещё раз или используйте диктовку клавиатуры.';
  function create({environment=root,onState=()=>{},onText=()=>{},setTimer=setTimeout,clearTimer=clearTimeout}={}){
    let active=null,timer=null,phase='idle';
    const emit=(next,message)=>{phase=next;onState({phase,message,active:!!active});};
    const clear=()=>{if(timer!==null)clearTimer(timer);timer=null;};
    function detach(rec){rec.onstart=rec.onresult=rec.onerror=rec.onend=null;}
    function release(abort=false){
      clear();const rec=active;active=null;
      if(rec){detach(rec);if(abort)try{rec.abort();}catch(_){}}
    }
    function fail(message){release(true);emit('error',message+' '+fallback);}
    function cancel(){release(true);emit('idle','');}
    function stop(){
      if(!active)return;
      clear();emit('stopping','Завершаем распознавание…');
      try{active.stop();if(active)timer=setTimer(()=>fail('Служба распознавания не завершила ответ вовремя.'),3000);}catch(_){fail(errorText());}
    }
    function start(){
      if(active){stop();return;}
      if(environment.isSecureContext===false){fail('Для микрофона откройте HTTPS-версию сайта.');return;}
      const Recognition=environment.SpeechRecognition||environment.webkitSpeechRecognition;
      if(!Recognition){fail('В этом браузере нет встроенного распознавания речи.');return;}
      let rec,heard=false;
      try{
        rec=new Recognition();active=rec;rec.lang='en-GB';rec.continuous=false;rec.interimResults=true;rec.maxAlternatives=1;
        emit('starting','Запускаем микрофон… Если появится запрос, разрешите доступ.');
        rec.onstart=()=>{if(active!==rec)return;clear();emit('listening','Микрофон включён. Произнесите фразу по-английски. Чтобы закончить, нажмите кнопку ещё раз.');timer=setTimer(stop,30000);};
        rec.onresult=e=>{
          if(active!==rec)return;
          // Some engines return several final/interim segments in a single event.
          const parts=Array.from(e.results||[]).map(result=>result?.[0]?.transcript||'').filter(Boolean);
          const text=parts.join(' ').replace(/\s+/g,' ').trim().slice(0,2000);
          if(text){heard=true;onText(text);emit(phase,'Распознано: '+text+' Проверьте текст перед отправкой.');}
        };
        rec.onerror=e=>{if(active===rec)fail(errorText(e.error));};
        rec.onend=()=>{if(active!==rec)return;release();emit(heard?'done':'error',heard?'Распознано. Проверьте текст и нажмите «Проверить».':'Служба завершилась без текста. '+fallback);};
        timer=setTimer(()=>{if(active===rec)fail('Микрофон не запустился: браузер не подтвердил начало записи.');},12000);
        rec.start();
      }catch(_){fail(errorText());}
    }
    return {start,stop,cancel,get active(){return !!active;},get phase(){return phase;}};
  }
  const api={create,errorText,fallback};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EnglishSpeech=api;
})(typeof globalThis!=='undefined'?globalThis:this);
