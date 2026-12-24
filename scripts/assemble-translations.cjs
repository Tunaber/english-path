/* Apply editorial corrections without running the translation model again.
   --preview is only for local UI work; the coverage test rejects incomplete banks. */
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),corpus=require('./translation-corpus.cjs');
const cache=fs.existsSync(process.argv[2])?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):{};
const overrides=require('./translation-overrides.json'),sources={...cache,...corpus.seeds,...overrides};
const joined=Object.fromEntries(corpus.texts.filter(t=>corpus.segments[t].every(unit=>sources[unit])).map(t=>[t,corpus.segments[t].map(unit=>sources[unit]).join(' ')]));
const entries={...joined,...corpus.seeds,...overrides};
const missing=corpus.texts.filter(t=>!entries[t]);
if(missing.length&&!process.argv.includes('--preview'))throw Error(`Missing ${missing.length} translations`);
const plain=text=>text.replace(/&(quot|apos|amp|lt|gt|#39|#34);/g,(_,name)=>({quot:'"',apos:"'",amp:'&',lt:'<',gt:'>','#39':"'",'#34':'"'}[name]));
const output=Object.fromEntries(corpus.texts.filter(t=>entries[t]).map(t=>[t,plain(entries[t])]));
fs.writeFileSync(path.join(root,'phrase-translations.js'),'// Full-context translations: authored pairs + local OPUS-MT; see translations-LICENSE.html.\n(function(root){const entries='+JSON.stringify(output)+';\n'+"if(typeof module!=='undefined'&&module.exports)module.exports=entries;else root.EnglishPhraseTranslations=entries;})(typeof globalThis!=='undefined'?globalThis:this);\n");
console.log({contexts:Object.keys(output).length,missing:missing.length,preview:process.argv.includes('--preview')});
