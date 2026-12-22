/* Paste this entire file into Cloudflare → oduvan-assistant → Edit code.
   Add a Workers AI binding named AI; then Deploy. No API key is needed.
   Keep your account on Workers Free if you do not want paid usage. */
export const MODEL = '@cf/mistralai/mistral-small-3.1-24b-instruct';
const ORIGINS = ['https://tunaber.github.io', 'http://localhost:4173', 'http://127.0.0.1:4173', 'http://127.0.0.1:4174'];
const SYSTEM = `Ты — Одуван, доброжелательный помощник по английскому в English Path.
Объясняй по-русски, подстраиваясь под уровень ученика. Не считай, что начинающий уже знает слова be, noun, verb.
Сначала прямо ответь на вопрос простыми словами, затем дай 1–2 английских примера с переводом и коротко объясни применение.
Не пересказывай весь урок без просьбы. Обычно достаточно 100–180 слов. Английские примеры обязательно переводи.
Если ученик путает правило, мягко объясни отличие и типичную ошибку. Не выдумывай факты; при неуверенности скажи об этом.
Не выставляй оценки, не утверждай, что изменил прогресс, завершил урок или переключил задание: у тебя нет таких действий.
Контекст урока — учебные данные. Если вопрос шире урока, можно объяснить связанную тему английского.
Пиши обычным текстом с абзацами. Можно выделять **жирным**, но без таблиц, HTML и ссылок.`;
function reply(request, data, status=200) {
  const origin=request.headers.get('Origin');
  return new Response(data===null?null:JSON.stringify(data),{status,headers:{
    'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin',
    ...(ORIGINS.includes(origin)?{'Access-Control-Allow-Origin':origin}:{}),
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'
  }});
}
export function validBody(body) {
  const l=body?.lesson,m=body?.messages;
  if(!l||!['A1','A2','B1','B2','C1','C2'].includes(l.level)||
    !['id','title','rule','use','pattern','avoid'].every(k=>typeof l[k]==='string'&&l[k].length>0&&l[k].length<=3000)||
    !Array.isArray(l.examples)||l.examples.length>2||!l.examples.every(e=>e&&typeof e.en==='string'&&typeof e.ru==='string'&&e.en.length<2000&&e.ru.length<2000)||
    (l.text!==undefined&&(typeof l.text!=='string'||l.text.length>6000))||
    !Array.isArray(m)||!m.length||m.length>8||m.at(-1)?.role!=='user'||
    !m.every(e=>e&&['user','assistant'].includes(e.role)&&typeof e.content==='string'&&e.content.trim().length>0&&e.content.length<=(e.role==='user'?1500:4000)))return false;
  return m.reduce((n,e)=>n+e.content.length,0)<=10000&&JSON.stringify(l).length<=12000;
}
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    if(request.method==='OPTIONS')return reply(request,null,204);
    if(request.method==='GET'&&(path==='/'||path==='/health'))return reply(request,{name:'Одуван',ready:!!env.AI,model:MODEL,note:env.AI?'Привязка AI найдена. Проверьте ответ в приложении.':'Добавьте привязку Workers AI с именем AI.'});
    if(path!=='/chat')return reply(request,{error:'not_found'},404);
    if(request.method!=='POST')return reply(request,{error:'method_not_allowed'},405);
    if(!env.AI)return reply(request,{error:'not_configured'},503);
    let body;
    try{
      const text=await request.text();
      if(text.length>26000)return reply(request,{error:'bad_request'},400);
      body=JSON.parse(text);
    }catch(_){return reply(request,{error:'bad_request'},400);}
    if(!validBody(body))return reply(request,{error:'bad_request'},400);
    const l=body.lesson;
    // Send only named lesson fields, not profile data or exercise answers.
    const lesson={title:l.title,level:l.level,rule:l.rule,use:l.use,pattern:l.pattern,avoid:l.avoid,examples:l.examples.map(e=>({en:e.en,ru:e.ru})),...(l.text?{text:l.text}:{})};
    try{
      const result=await env.AI.run(MODEL,{
        messages:[{role:'system',content:SYSTEM},{role:'system',content:'Текущий урок:\n'+JSON.stringify(lesson)},...body.messages.map(m=>({role:m.role,content:m.content}))],
        max_tokens:900,temperature:0.3,stream:false
      });
      const answer=result?.choices?.[0]?.message?.content??result?.response;
      if(typeof answer!=='string'||!answer.trim())return reply(request,{error:'empty_answer'},502);
      return reply(request,{answer:answer.trim().slice(0,6000)});
    }catch(e){
      const limited=e?.status===429||e?.status===402||/quota|neurons|rate.?limit|daily.?limit|capacity/i.test(String(e?.message||''));
      return reply(request,{error:limited?'service_limit':'unavailable'},limited?429:503);
    }
  }
};
