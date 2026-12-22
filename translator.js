/* Local word lookups. No network calls, AI quota, or profile schema changes. */
(function(root){
  'use strict';
  const entries=typeof module!=='undefined'&&module.exports?require('./dictionary.js'):root.EnglishDictionary;
  const normalize=word=>String(word).toLowerCase().replace(/’/g,"'");
  function tokens(text){
    return Array.from(String(text).matchAll(/[\p{L}\p{N}_]+(?:['’][\p{L}\p{N}_]+)*(?:-[\p{L}\p{N}_]+)*/gu))
      .filter(m=>/^[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+)*$/.test(m[0]))
      .map(m=>({word:m[0],index:m.index}));
  }
  function lookup(word){
    const key=normalize(word),entry=Object.hasOwn(entries,key)?entries[key]:null;
    if(entry)return {word:key,lemma:entry[0],translation:entry[1],found:true};
    // Productive possessives in new chat examples; no guessed stemming/translation.
    if(key.endsWith("'s")){
      const base=key.slice(0,-2),e=Object.hasOwn(entries,base)?entries[base]:null;
      if(e)return {word:key,lemma:e[0],translation:e[1]+'; форма принадлежности либо сокращение is / has — зависит от фразы',found:true};
    }
    return {word:key,lemma:null,translation:'Этого слова пока нет во встроенном словаре. Посмотрите перевод всего примера в уроке.',found:false};
  }
  const allowed=mode=>!['placement','exam'].includes(mode);
  // Keep the English words "a" and "I", not arbitrary initials or formula letters.
  const isWord=word=>word.length>1||/^[aAiI]$/.test(word);
  const isHint=(session,theory=false)=>!!session&&allowed(session.mode)&&!session.result&&!theory;
  function mount({enabled,onLookup}){
    const popup=document.createElement('aside');popup.id='word-translation';popup.className='word-popup';popup.hidden=true;
    popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Перевод слова');
    popup.innerHTML='<div class="word-popup-top"><strong lang="en" id="word-original"></strong><button type="button" class="word-close" aria-label="Закрыть перевод">×</button></div><p id="word-meaning" role="status"></p><p class="word-note" id="word-lemma"></p><p class="word-note">Словарные значения, не перевод всей фразы. Устойчивые выражения могут переводиться иначе.</p><p class="word-note" id="word-credit"></p><a class="word-source" href="./dictionary-LICENSE.html" target="_blank" rel="noopener">WikDict / Wiktionary · CC BY-SA 4.0</a>';
    document.body.appendChild(popup);
    let active=null,timer=null,hideTimer=null,pinned=false,suppressFocus=false;
    function close(focus=false){
      clearTimeout(timer);clearTimeout(hideTimer);popup.hidden=true;pinned=false;
      const old=active;active=null;
      if(old){old.removeAttribute('aria-controls');old.setAttribute('aria-expanded','false');if(focus&&old.isConnected){suppressFocus=true;old.focus({preventScroll:true});suppressFocus=false;}}
    }
    function position(){
      if(!active?.isConnected){close();return;}
      const rect=active.getBoundingClientRect(),v=window.visualViewport;
      const left=v?.offsetLeft||0,top=v?.offsetTop||0,width=v?.width||innerWidth,height=v?.height||innerHeight;
      popup.style.maxHeight=Math.max(100,height-24)+'px';popup.style.width=Math.min(330,width-24)+'px';
      const box=popup.getBoundingClientRect();
      popup.style.left=Math.max(left+12,Math.min(rect.left,left+width-box.width-12))+'px';
      const below=rect.bottom+8,above=rect.top-box.height-8;
      popup.style.top=Math.max(top+12,Math.min(below+box.height<=top+height-12?below:above,top+height-box.height-12))+'px';
    }
    function show(target,pin=false){
      clearTimeout(timer);clearTimeout(hideTimer);
      if(!enabled()||!target.isConnected){close();return;}
      if(active!==target){
        close();active=target;
        const result=lookup(target.textContent);
        popup.querySelector('#word-original').textContent=target.textContent;
        popup.querySelector('#word-meaning').textContent=result.translation;
        popup.querySelector('#word-lemma').textContent=result.lemma&&result.lemma!==normalize(target.textContent)?'Словарная форма: '+result.lemma+'. Перевод формы зависит от предложения.':'';
        popup.querySelector('#word-credit').textContent=result.found?(onLookup(result)||'Без интернета и запросов к Одувану.'):'Поиск без ИИ; подсказка не потрачена.';
        target.setAttribute('aria-controls',popup.id);target.setAttribute('aria-expanded','true');
      }
      pinned=pin||pinned;popup.hidden=false;position();
    }
    function annotate(container){
      if(!container||!enabled())return;
      const scope='[data-translate],.oduvan-text';
      const skip='button,a,input,textarea,select,option,svg,script,style,code,pre,summary,[contenteditable],[aria-hidden="true"],[data-no-translate],.word-token,.letter,.avatar,.brand,.pill,.eyebrow,.oduvan-author,.oduvan-entry,.footer-note';
      const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT,{acceptNode:node=>!node.parentElement.closest(scope)||node.parentElement.closest(skip)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
      const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
      for(const node of nodes){
        const text=node.data,parts=tokens(text).filter(t=>isWord(t.word));if(!parts.length)continue;
        const fragment=document.createDocumentFragment();let offset=0;
        for(const {word,index} of parts){
          fragment.append(document.createTextNode(text.slice(offset,index)));
          const button=document.createElement('button');button.type='button';button.className='word-token';button.lang='en';button.textContent=word;
          button.setAttribute('aria-label','Перевести слово '+word);button.setAttribute('aria-expanded','false');
          fragment.append(button);offset=index+word.length;
        }
        fragment.append(document.createTextNode(text.slice(offset)));node.replaceWith(fragment);
      }
    }
    function target(event){return event.target instanceof Element?event.target.closest('.word-token'):null;}
    document.addEventListener('pointerover',event=>{
      const t=target(event);if(!t||event.pointerType!=='mouse'||(pinned&&active!==t))return;
      clearTimeout(hideTimer);clearTimeout(timer);timer=setTimeout(()=>show(t),450);
    });
    document.addEventListener('pointerout',event=>{
      if(!target(event))return;clearTimeout(timer);
      if(!pinned)hideTimer=setTimeout(()=>close(),250);
    });
    popup.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
    popup.addEventListener('pointerleave',()=>{if(!pinned)hideTimer=setTimeout(()=>close(),250);});
    // Capture before the exercise click handler: translating must never select an answer.
    document.addEventListener('click',event=>{
      const t=target(event);
      if(t){event.preventDefault();event.stopPropagation();if(active===t&&pinned)close();else show(t,true);return;}
      if(!popup.contains(event.target))close();
    },true);
    document.addEventListener('focusin',event=>{const t=target(event);if(t&&!suppressFocus){clearTimeout(timer);timer=setTimeout(()=>show(t),450);}});
    document.addEventListener('focusout',event=>{if(target(event)){clearTimeout(timer);if(!pinned&&!popup.contains(event.relatedTarget))close();}});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!popup.hidden){event.preventDefault();close(true);}});
    popup.querySelector('.word-close').onclick=()=>close(true);
    window.addEventListener('scroll',()=>close(),{passive:true});window.addEventListener('resize',()=>close());
    window.visualViewport?.addEventListener('resize',()=>close());
    const observer=new MutationObserver(records=>{
      if(!enabled()){close();return;}
      if(active&&!active.isConnected)close();
      for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1&&node.closest('#oduvan-messages'))annotate(node);
    });
    const chat=document.getElementById('oduvan-root');if(chat)observer.observe(chat,{childList:true,subtree:true});
    return {close,annotate};
  }
  const api={normalize,tokens,lookup,allowed,isWord,isHint,mount};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.EnglishTranslator=api;
})(typeof globalThis!=='undefined'?globalThis:this);
