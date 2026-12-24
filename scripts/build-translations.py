"""Build-time local EN→RU translation, no runtime service or learner data.
Requires torch, transformers, sentencepiece and sacremoses in a separate dev env.
Model: Helsinki-NLP/opus-mt-en-ru, Apache-2.0. Authored pairs take precedence.
Usage: python scripts/build-translations.py path/to/cache.json path/to/model-cache
"""
import json
import html
import pathlib
import subprocess
import sys
import torch
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

ROOT = pathlib.Path(__file__).resolve().parent.parent
corpus = json.loads(subprocess.check_output(['node', 'scripts/translation-corpus.cjs'], cwd=ROOT, encoding='utf-8'))
cache_path = pathlib.Path(sys.argv[1])
cache = json.loads(cache_path.read_text(encoding='utf-8')) if cache_path.exists() else {}
cache.update(corpus['seeds'])
cache.update(json.loads((ROOT / 'scripts/translation-overrides.json').read_text(encoding='utf-8')))
units = list(dict.fromkeys(unit for text in corpus['texts'] if text not in corpus['seeds'] for unit in corpus['segments'][text]))
pending = [text for text in units if text not in cache]
torch.set_num_threads(4)
# This official 2023 Marian checkpoint predates PyTorch's zip format.
# Pin the reviewed upstream revision; never point this legacy loader at user files.
revision = 'bb09c99d180016eac6819df3dae68edb1690fdee'
tokenizer = AutoTokenizer.from_pretrained('Helsinki-NLP/opus-mt-en-ru', revision=revision, cache_dir=sys.argv[2])
model = AutoModelForSeq2SeqLM.from_pretrained('Helsinki-NLP/opus-mt-en-ru', revision=revision, cache_dir=sys.argv[2], weights_only=False).eval()
print(f'Translating {len(pending)} phrases; {len(corpus["texts"])} distinct contexts', flush=True)
with torch.inference_mode():
    for offset in range(0, len(pending), 16):
        batch = pending[offset:offset+16]
        encoded = tokenizer(batch, return_tensors='pt', padding=True, truncation=False)
        result = model.generate(**encoded, max_new_tokens=256, num_beams=2)
        for text, translated in zip(batch, tokenizer.batch_decode(result, skip_special_tokens=True)):
            cache[text] = translated.strip()
        cache_path.write_text(json.dumps(cache, ensure_ascii=False), encoding='utf-8')
        if offset % 160 == 0:
            print(f'{offset+len(batch)}/{len(pending)}', flush=True)
overrides = json.loads((ROOT / 'scripts/translation-overrides.json').read_text(encoding='utf-8'))
sources = {**cache, **corpus['seeds'], **overrides}
entries = {text: html.unescape(overrides.get(text) or corpus['seeds'].get(text) or ' '.join(sources[unit] for unit in corpus['segments'][text])) for text in corpus['texts']}
output = '// Full-context translations: authored pairs + local OPUS-MT; see translations-LICENSE.html.\n'
output += '(function(root){const entries=' + json.dumps(entries, ensure_ascii=False, separators=(',', ':')) + ';\n'
output += "if(typeof module!=='undefined'&&module.exports)module.exports=entries;else root.EnglishPhraseTranslations=entries;})(typeof globalThis!=='undefined'?globalThis:this);\n"
(ROOT / 'phrase-translations.js').write_text(output, encoding='utf-8', newline='\n')
print(f'Wrote {len(entries)} contexts / {len(output.encode())} bytes', flush=True)
