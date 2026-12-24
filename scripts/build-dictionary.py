"""Reproducible course subset of WikDict en-ru (CC BY-SA 4.0).
Usage: python scripts/build-dictionary.py path/to/en-ru.sqlite3
No Python/database dependency is needed by the published application.
"""
import json
import pathlib
import re
import sqlite3
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
corpus = json.loads(subprocess.check_output(['node', 'scripts/word-corpus.cjs'], cwd=ROOT, encoding='utf-8'))
overrides = json.loads((ROOT / 'scripts/dictionary-overrides.json').read_text(encoding='utf-8'))
db = sqlite3.connect(sys.argv[1])
dictionary = {}
def clean(value):
    value = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]+)\]\]', r'\1', value)
    return re.sub(r'\s+', ' ', value.replace('\u0301', '')).strip()

for word, value in db.execute('select written_rep,trans_list from simple_translation order by written_rep != lower(written_rep), max_score desc, written_rep'):
    word = word.lower().replace('’', "'")
    if word in dictionary:
        continue
    meanings = list(dict.fromkeys(clean(s) for s in value.split(' | ')))
    dictionary[word] = '; '.join(meanings[:4])
dictionary.update(overrides)
learning = json.loads(subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require('./vocabulary-data.js')))"], cwd=ROOT, encoding='utf-8'))
dictionary.update({w['en']: w['ru'] for w in learning})
irregular = {}
for group in '''go went gone;take took taken;see saw seen;know knew known;give gave given;write wrote written;read read;make made;get got gotten;come came;find found;think thought;buy bought;bring brought;teach taught;catch caught;leave left;feel felt;keep kept;meet met;send sent;say said;pay paid;sell sold;tell told;hear heard;choose chose chosen;forget forgot forgotten;begin began begun;drink drank drunk;eat ate eaten;speak spoke spoken;break broke broken;drive drove driven;fly flew flown;grow grew grown;draw drew drawn;throw threw thrown;wear wore worn;win won;lose lost;build built;understand understood;run ran;sit sat;stand stood;hold held;lead led;sleep slept;fall fell fallen;rise rose risen;spend spent;mean meant;seek sought;fight fought;sing sang sung;swim swam swum;freeze froze frozen;become became;shake shook shaken;children child;men man;women woman;people person;feet foot;teeth tooth;mice mouse;better good;best good;worse bad;worst bad'''.split(';'):
    forms = group.split()
    # Noun/comparison groups above are written form -> lemma.
    if forms[0] in ['children','men','women','people','feet','teeth','mice','better','best','worse','worst']:
        irregular[forms[0]] = forms[1]
    else:
        for form in forms[1:]:
            irregular[form] = forms[0]

def candidates(word):
    if word in irregular:
        yield irregular[word]
    if word.endswith("'s"):
        yield word[:-2]
    if word.endswith("s'"):
        yield word[:-1]
    for ending in ['ies','ied']:
        if word.endswith(ending):
            yield word[:-3] + 'y'
    if word.endswith('s') and not word.endswith('ss'):
        yield word[:-1]
        if word.endswith('es'):
            yield word[:-2]
    for ending in ['ing','ed','er','est']:
        if word.endswith(ending) and len(word) > len(ending)+2:
            base = word[:-len(ending)]
            yield base + 'e'
            if len(base)>2 and base[-1]==base[-2]:
                yield base[:-1]
            yield base
            if base.endswith('i'):
                yield base[:-1] + 'y'

entries = {}
def resolve(word):
    if word in entries:
        return entries[word]
    if word in irregular and word not in overrides and irregular[word] in dictionary:
        base = irregular[word]
        entries[word] = [base, dictionary[base]]
        return entries[word]
    if word in dictionary:
        entries[word] = [word, dictionary[word]]
        return entries[word]
    for base in candidates(word):
        if base in dictionary:
            entries[word] = [base, dictionary[base]]
            return entries[word]
    return None

for word in sorted(set(corpus) | set(overrides) | {w['en'] for w in learning}):
    resolve(word)
missing = {w:n for w,n in corpus.items() if w not in entries}
output = '// Course subset adapted from WikDict / Wiktionary (CC BY-SA 4.0). See dictionary-LICENSE.html.\n'
output += '(function(root){const entries=' + json.dumps(dict(sorted(entries.items())), ensure_ascii=False, separators=(',',':')) + ';\n'
output += "if(typeof module!=='undefined'&&module.exports)module.exports=entries;else root.EnglishDictionary=entries;})(typeof globalThis!=='undefined'?globalThis:this);\n"
(ROOT / 'dictionary.js').write_text(output, encoding='utf-8', newline='\n')
print(json.dumps({'tokens':len(corpus),'covered':len(corpus)-len(missing),'entries':len(entries),'bytes':len(output.encode()),'missing':missing},ensure_ascii=True,indent=2))
