const {test}=require('node:test');
const assert=require('node:assert/strict');
const S=require('../speech.js');
function harness(options={}){
  const states=[],texts=[],instances=[],timers=new Map();let sequence=0;
  class Recognition{
    constructor(){if(options.constructorError)throw Error('constructor');instances.push(this);}
    start(){if(options.startError)throw Error('start');this.started=true;}
    stop(){this.stopped=true;}
    abort(){this.aborted=true;}
  }
  const environment={isSecureContext:true,[options.prefixed?'webkitSpeechRecognition':'SpeechRecognition']:Recognition,...options.environment};
  const controller=S.create({environment,onState:s=>states.push(s),onText:t=>texts.push(t),setTimer:(fn,delay)=>{timers.set(++sequence,{fn,delay});return sequence;},clearTimer:id=>timers.delete(id)});
  return {controller,states,texts,instances,timers,fire(delay){const [id,t]=[...timers].find(([,t])=>t.delay===delay);timers.delete(id);t.fn();}};
}
test('Recognition only says listening after the engine confirms startup; English and interim results are configured',()=>{
  const h=harness({prefixed:true});h.controller.start();const r=h.instances[0];
  assert.equal(h.controller.phase,'starting');assert.equal(r.lang,'en-GB');assert.equal(r.interimResults,true);
  r.onstart();assert.equal(h.controller.phase,'listening');assert.equal(h.controller.active,true);
  r.onresult({results:[[{transcript:'Good'}],[{transcript:'morning everyone.'}]]});
  assert.deepEqual(h.texts,['Good morning everyone.']);r.onend();
  assert.equal(h.controller.phase,'done');assert.equal(h.controller.active,false);assert.equal(h.timers.size,0);
});
test('Construction and start failures are caught, clear all timers and leave a persistent fallback',()=>{
  for(const options of [{constructorError:true},{startError:true},{environment:{SpeechRecognition:undefined}},{environment:{isSecureContext:false}}]){
    const h=harness(options);assert.doesNotThrow(()=>h.controller.start());assert.equal(h.controller.active,false);
    assert.equal(h.controller.phase,'error');assert.equal(h.timers.size,0);assert.ok(h.states.at(-1).message.includes('English'));
  }
});
test('Permission, service, network, audio and no-speech errors stay visible after end and permit retry',()=>{
  for(const error of ['not-allowed','service-not-allowed','audio-capture','network','no-speech','language-not-supported','unknown']){
    const h=harness();h.controller.start();const r=h.instances[0],end=r.onend;
    r.onerror({error});const message=h.states.at(-1).message;end();
    assert.equal(h.states.at(-1).message,message);assert.equal(h.controller.phase,'error');assert.ok(r.aborted);
    h.controller.start();assert.equal(h.instances.length,2);h.controller.cancel();
  }
});
test('A silent startup timeout aborts the engine instead of leaving a false listening indicator',()=>{
  const h=harness();h.controller.start();h.fire(12000);assert.equal(h.controller.phase,'error');
  assert.equal(h.controller.active,false);assert.equal(h.instances[0].aborted,true);assert.ok(h.states.at(-1).message.includes('не запустился'));
});
test('Stop button and recording timeout finish a session; a stuck stop also times out',()=>{
  const h=harness();h.controller.start();let r=h.instances[0];r.onstart();h.controller.start();
  assert.ok(r.stopped);assert.equal(h.controller.phase,'stopping');r.onend();assert.equal(h.controller.phase,'error');
  h.controller.start();r=h.instances[1];r.onstart();h.fire(30000);assert.ok(r.stopped);h.fire(3000);
  assert.equal(h.controller.active,false);assert.equal(h.controller.phase,'error');
});
test('Navigation/cancel detaches callbacks and ignores queued late recognition results',()=>{
  const h=harness();h.controller.start();const r=h.instances[0],late=r.onresult;h.controller.cancel();
  late({results:[[{transcript:'late words'}]]});assert.deepEqual(h.texts,[]);assert.ok(r.aborted);
  assert.equal(r.onresult,null);assert.equal(h.timers.size,0);
});
test('Recognition ending with no text offers keyboard dictation; results are capped at the saved-answer limit',()=>{
  const h=harness();h.controller.start();h.instances[0].onend();assert.ok(h.states.at(-1).message.includes('без текста'));
  h.controller.start();h.instances[1].onresult({results:[[{transcript:'a'.repeat(3000)}]]});assert.equal(h.texts[0].length,2000);h.controller.cancel();
});
test('Speech and feedback are required at startup; keyboard fallback remains visible when focusing input',()=>{
  const html=require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
  assert.match(html,/if \(!window\.EnglishCore[^\n]+!window\.EnglishSpeech[^\n]+!window\.EnglishFeedback/);
  const action=html.slice(html.indexOf("if(action==='keyboard-dictation')"));
  assert.match(action,/stopVoice\(\);[^\n]+status\.textContent=EnglishSpeech\.fallback;[^\n]+focus\(\)/);
});
