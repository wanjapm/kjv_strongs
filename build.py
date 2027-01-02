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
M=json.load(open('kjs/json/strong_pure.json'))['maps']
assert len(M)==len(V)
added=skipped=fixed=0
w=lambda s:re.sub(r'[^a-z]','',re.sub(r'<[^>]*>|\[[HG]\d+\]','',s).lower())
P=json.load(open('kjs/json/kjv_pure.json'))['verses']
L=lambda s:re.sub(r'[^a-z]','',re.sub(r'<[^>]*>|\[[HG]\d+\]','',re.sub(r'<i>.*?</i>','',s)).lower())
K=sorted(V,key=lambda k:(B.index(k[0]),k[1],k[2]))
for n,k in enumerate(K):
    full=P[n]['v'][0];a,f=L(V[k]),L(full)
    if f==a or not f.startswith(a):continue
    ends={};x=0
    for ph,nums in M[n]['v']:
        x+=len(L(ph))
        if nums:ends[x]=''.join(f'[{s}]' for s in nums)
    cut=x=0
    while x<len(a):x+=full[cut].isascii() and full[cut].isalpha();cut+=1
    while cut<len(full) and full[cut] in ',;:.?!%)':cut+=1
    head=V[k].rstrip()
    if not re.search(r'\](</\w+>|\W)*$',head):head+=ends.get(x,'')
    out='';pend=''
    for ch in full[cut:]:
        if ch.isascii() and ch.isalpha():
            out+=pend;pend='';x+=1;out+=ch;pend=ends.get(x,'')
        elif ch==' ':out+=pend+ch;pend=''
        else:out+=ch
    out=re.sub(r'\$([^%]*)%',r'<em>\1</em>',(out+pend).strip())
    V[k]=(head+' '+out).strip();fixed+=1
print('restored',fixed)
for n,k in enumerate(sorted(V,key=lambda k:(B.index(k[0]),k[1],k[2]))):
    t=V[k].rstrip();ph,nums=M[n]['v'][-1]
    if not nums or re.search(r'\[[HG]\d+\](</\w+>|\W)*$',t):continue
    a,b=w(t),w(ph)
    if b and a[-6:].endswith(b[-6:]):V[k]=t+''.join(f'[{x}]' for x in nums);added+=1
    else:skipped+=1
print('added',added,'skipped',skipped)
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
