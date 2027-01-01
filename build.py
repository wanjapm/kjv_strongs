import re,glob,json,collections
B="Gen Exo Lev Num Deu Jos Jdg Rth 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Eze Dan Hos Joe Amo Oba Jon Mic Nah Hab Zep Hag Zec Mal Mat Mar Luk Jhn Act Rom 1Co 2Co Gal Eph Phl Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jo 2Jo 3Jo Jde Rev".split()
import collections
V={}
for f in B:
    s=open(f'kjv/{f}.json',encoding='utf-8-sig').read()
    M=re.findall(r'"(\w+)\|(\d+)\|(\d+)"\s*:\s*\{\s*"en"\s*:\s*"((?:\\.|[^"\\])*)"',s)
    for a,c,v,t in M:
        if a!=f: continue
        t=json.loads('"'+t+'"').replace('[fn]','').replace('[[','<i>')
        V[(f,int(c),int(v))]=re.sub(r'\]\](?!\])','</i>',t)
print(len(V),[(b,n) for b,n in collections.Counter(k[0] for k in V).items() if n!=len({(c,v) for a,c,v in V if a==b})]); print(sorted({f[4:-5] for f in glob.glob('kjv/*.json')}-set(B)))
assert len(V)==31102, len(V)
occ=collections.defaultdict(list)
def dump(n,o):json.dump(o,open('site/data/'+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
for i,b in enumerate(B):
    ch=collections.defaultdict(list)
    for k in sorted(x for x in V if x[0]==b):
        ch[k[1]].append(V[k])
        for s in dict.fromkeys(re.findall(r'\[([HG]\d+)\]',V[k])):occ[s].append([i,k[1],k[2]])
    dump(b,[ch[c] for c in sorted(ch)])
dic={}
for p in('hebrew/strongs-hebrew','greek/strongs-greek'):
    s=open(f'strongs/{p}-dictionary.js').read()
    dic.update(json.JSONDecoder().raw_decode(s[s.index('= {')+2:])[0])
def chunks(pre,d):
    g=collections.defaultdict(dict)
    for k,v in d.items():g[k[0]+str(int(k[1:])//500)][k]=v
    for n,o in g.items():dump(pre+n,o)
chunks('d-',dic);chunks('o-',occ)
dump('index',{'books':B})
print(len(dic),len(occ),len(occ['H7225']))
