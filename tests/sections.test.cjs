const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {BLOCKS}=require('../course.js');
const css=fs.readFileSync(require.resolve('../sections.css'),'utf8');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
function palettes(source){
  return Object.fromEntries([...source.matchAll(/\[data-section="([a-z]+)"\]\{([^}]+)\}/g)].map(([,id,body])=>[id,Object.fromEntries([...body.matchAll(/--section-([a-z]+):([^;}]+)/g)].map(([,key,value])=>[key,value]))]));
}
const split=css.indexOf(':root[data-theme="dark"]');
const light=palettes(css.slice(0,split)),dark=palettes(css.slice(split));
function luminance(hex){
  return hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
test('All nine real sections have individual light and dark palettes, without changing course IDs',()=>{
  const ids=BLOCKS.map(b=>b.id);
  assert.deepEqual(Object.keys(light),ids);assert.deepEqual(Object.keys(dark),ids);
  for(const bank of [light,dark]){
    assert.equal(new Set(Object.values(bank).map(p=>p.accent)).size,9);
    for(const id of ids)for(const token of ['accent','soft','line'])assert.match(bank[id][token],/^#[0-9a-f]{6}$/);
  }
  assert.equal(new Set(Object.values(light).map(p=>p.shape)).size,9);
});
test('Section accents, captions and primary buttons retain readable contrast in both themes',()=>{
  for(const [bank,card,text] of [[light,'#ffffff','#ffffff'],[dark,'#1b2639','#182131']])for(const [id,p] of Object.entries(bank)){
    for(const [a,b] of [[p.accent,p.soft],[p.accent,card],[text,p.accent]])assert.ok(contrast(a,b)>=4.5,`${id}: ${a} / ${b} = ${contrast(a,b)}`);
  }
});
test('Section styling is scoped to cards and the learning canvas, not navigation or semantic answer feedback',()=>{
  assert.match(html,/class="card block" data-section="\$\{b\.id\}"/);
  assert.match(html,/class="card section-hero"/);
  assert.match(html,/document\.body\.dataset\.section=section/);
  assert.match(html,/else delete document\.body\.dataset\.section/);
  assert.match(html,/classList\.add\('section-page'\)/);
  assert.match(html,/state\.session&&!test\?current\(\)\?\.block/);
  assert.match(css,/\.section-page\{--blue:var\(--section-accent\);--blue-soft:var\(--section-soft\)\}/);
  assert.ok(!/\.result|\.option\.(correct|wrong)|\.tabs\b|\.brand\b/.test(css));
  assert.ok(!/url\(|@import/.test(css));
});
test('The section stylesheet is included after base styles and in the atomic offline cache',()=>{
  const sw=fs.readFileSync(require.resolve('../sw.js'),'utf8');
  assert.ok(html.indexOf('href="./sections.css"')>html.indexOf('</style>'));
  assert.ok(sw.includes("'./sections.css'"));
  assert.match(sw,/cache\.addAll\(FILES\.map\(path => new Request\(path, \{cache:'reload'\}\)\)\)/);
});
test('A new worker reloads the complete asset bundle instead of reusing stale HTTP-cached HTML',async()=>{
  const handlers={},batches=[];
  require('node:vm').runInNewContext(fs.readFileSync(require.resolve('../sw.js'),'utf8'),{
    self:{addEventListener:(name,handler)=>{handlers[name]=handler;}},
    caches:{open:async()=>({addAll:async requests=>{batches.push(requests);}})},
    Request:class{constructor(url,options){this.url=url;this.cache=options.cache;}}
  });
  let installation;
  handlers.install({waitUntil:promise=>{installation=promise;}});
  await installation;
  assert.equal(batches.length,1);
  for(const path of ['./','./index.html','./sections.css','./core.js'])assert.ok(batches[0].some(r=>r.url===path));
  assert.ok(batches[0].every(r=>r.cache==='reload'));
});
