/* Select the complete, correct English context, never the learner's wrong answer. */
(function(root){
  'use strict';
  function phrase(q){
    if(q.situation)return q.situation;
    if(q.passage&&/[A-Za-z]/.test(q.passage))return q.passage.replace(/_{2,}/g,q.answer);
    if(/_{2,}/.test(q.prompt)&&!/[А-Яа-яЁё]/.test(q.prompt))return q.prompt.replace(/_{2,}/g,q.answer);
    if(/[A-Za-z]/.test(q.answer)&&!/[А-Яа-яЁё]/.test(q.answer))return q.answer;
    const quoted=q.prompt.match(/[«“]([A-Za-z][^»”]+)[»”]/);
    return quoted?quoted[1]:null;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=phrase;else root.EnglishPhraseSource=phrase;
})(typeof globalThis!=='undefined'?globalThis:this);
