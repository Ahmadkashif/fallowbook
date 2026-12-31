import re,csv,sys,collections
D=sys.argv[1]
SRC={'tb98-1':(1997,),'tb99-1':(1998,),'tb00-3':(1999,),'tb01-2':(2000,),'tb04-5':(2001,2002),'tb12-1':(2003,2004,2005),'tb12-2':(2006,2007),'tb13-2':(2008,2009)}
def year(cap,ys):
    m=[int(y) for y in re.findall(r'\b(?:19|20)\d\d\b',cap) if int(y) in ys]
    if m: return m[-1]
    m=re.search(r'(19|20)(\d\d) ?- ?(\d\d)\b',cap)
    return None
def nums(s): return [float(x.strip('()+').replace('+','')) for x in re.findall(r'\(?[+-]?\d+(?:\.\d+)?\)?|(?<= )-(?= )',s) if x!='-']
SW=[];Y=[]
for f,ys in SRC.items():
    L=[re.sub(r'W ?\(W ?\)','W(W)',l.replace('\f','')) for l in open(f'{D}/{f}.txt',errors='ignore')]
    L=[l.replace('Ta ble','Table').replace('Ava ilable','Available').replace('W HE AT','WHEAT').replace('Table 2 6','Table 26') for l in L]
    starts=[i for i,l in enumerate(L) if re.match(r' *Table +A? ?\d+',l)]+[len(L)]
    for a,b in zip(starts,starts[1:]):
        cap=' '.join(x.strip() for x in L[a:a+3]); body=L[a:b][:75]
        if re.search(r'\d+\s*$',L[a]) and not re.search(r'(19|20)\d\d\.?\s*$',L[a]) : continue
        isw=re.search(r'vailable soil water',cap) and re.search(r'WHEAT',cap)
        isy=re.search(r'[Gg]rain',cap) and re.search(r'WHEAT',cap) and re.search('yields?',cap,re.I) and any('Bu' in x for x in body)
        if not(isw or isy): continue
        y=year(cap,ys)
        site=None
        for l in body[1:]:
            m=re.match(r'\s*\W*(STERLING|STRATTON|WALSH|BRIGGSDALE|AKRON|LAMAR|NUNN)',l,re.I)
            if m and (isy or ':' in l): site=m.group(1).title()
            if isw and re.match(r'\s*TOTAL',l) and site: SW.append((f,y,site,re.sub(r'\s+',' ',cap)[:130],l.strip()))
            if isy and site:
                m=re.match(r'\s*(W[A-Za-z0-9()]*|\(W\)[A-Za-z]*|OPP)\*?\s+(\S.*)$',l)
                if m: Y.append((f,y,site,m.group(1),m.group(2).strip()))

def rot(cap,site):
    if 'OPP' in cap[:120]: return 'opp'
    m=re.search(r'WHEAT ?(1|2)',cap)
    if m: return 'w'+m.group(1)
    if '(W)W' in cap: return 'w1'
    if 'W(W)' in cap: return 'w2'
    m=re.search(r'of the (\S+) rotation|in the (\S+) rotation',cap); r=(m.group(1) or m.group(2))
    return {'WF':'wf','WCF':'wcf','WCSF':'wcsf'}.get(r,'c')
def yrot(r,site):
    if r=='OPP': return 'opp'
    if r.startswith('(W)W') or r.startswith('W1'): return 'w1'
    if r.startswith('W(W)') or r.startswith('WW2'): return 'w2'
    return {'WF':'wf','WCF':'wcf','WSF':'wcf','WCSF':'wcsf','WSSF':'wcsf','W':'wcf'}.get(r,'c')
def cells(s): return [None if t=='-' else float(t.strip('()+-').replace('+','')) for t in re.findall(r'\(\s*[+-]?\d+\.?\d*\)|-?\d+\.?\d*|-(?=\s|$)',s)]
out={}; bad=[]
for f,y,site,cap,l in SW:
    if y is None: y=2006
    if site not in('Sterling','Stratton','Walsh'): continue
    c=cells(l[5:]); k=(site,y,rot(cap,site))
    if len(c)==9: p=[c[0],c[3],c[6]]
    elif len(c)==3 and y==1999: p=c
    else: bad.append((*k,'sw',len(c))); continue
    if len(c)==9:
        for i in (0,3,6):
            if None not in c[i:i+3] and abs(abs(c[i]-c[i+1])-abs(c[i+2]))>2: bad.append((*k,'sum off slope',i//3))
    for i,x in enumerate(p):
        if x is not None: out.setdefault((*k,i),{}).setdefault('sw',x)
for f,y,site,r,l in Y:
    if y is None or site not in('Sterling','Stratton','Walsh'): continue
    k=(site,y,yrot(r,site)); c=cells(l)
    if len(c)==12: g=[c[0:2],c[4:6],c[8:10]]
    elif len(c)==8: g=[c[0:2],c[4:6],[None,None]]
    elif len(c)==11 and y==1998: g=[c[0:2],c[4:6],c[7:9]]
    elif len(c)==10 and y==2000: g=[c[0:2],c[4:6],c[8:10]]
    else: bad.append((*k,'yield',len(c))); continue
    for i,x in enumerate(g):
        x=[v for v in x if v is not None]
        if not x and y==2002: x=[0.0]   # printed as a dash: crop failed
        if x: out.setdefault((*k,i),{})['y']=sum(x)/len(x)
H=csv.writer(open('harvest.csv','w')); H.writerow('site year rot slope left'.split())
for f,y,site,cap,l in SW:
    c=cells(l[5:]); y=y or 2006
    if len(c)==9 and site in('Sterling','Stratton','Walsh'):
        for i in range(3):
            if c[3*i+1] is not None: H.writerow([site,y,rot(cap,site),i,c[3*i+1]])
w=csv.writer(open('cases.csv','w')); w.writerow('site year rot slope sw y'.split())
for k,v in sorted(out.items()): w.writerow([k[0],k[1],k[2],k[3],v.get('sw',''),v.get('y','')])
print('odd rows',bad)
print(collections.Counter((k[1],'both' if len(v)==2 else list(v)[0]) for k,v in out.items()))
