# Genera assets/indice.txt (buscador; .json está bloqueado por .htaccess de medpedia.net) con los títulos ES/EN de las webs pedia clonadas en /tmp/pedias.
# Uso: python3 herramientas/build_indice.py assets/indice.txt
import subprocess, re, json, html, sys
SITES=[("cardiolopedia","cardiolopedia.com","origin/claude/project-thread-tmzlkx"),("geneticapedia","geneticapedia.com","origin/main"),("hormonapedia","hormonapedia.com","origin/main"),("microbiolopedia","microbiolopedia.com","origin/main"),("neurolopedia","neurolopedia.com","origin/main"),("oncolopedia","oncolopedia.com","origin/main"),("psycholopedia","psycholopedia.com","origin/main"),("pulmonopedia","pulmonopedia.com","origin/main"),("uronephropedia","uronephropedia.com","origin/main")]
SKIP=re.compile(r'^(404|aviso-legal|cookies|privacidad|politica|legal|examenes|quiz|buscar|search|quien-esta-detras|enfoque-editorial|google|assets)')
def g(repo,*a): return subprocess.run(["git","-C","/tmp/pedias/"+repo,*a],capture_output=True,text=True).stdout
def title(t):
    m=re.search(r'<h1[^>]*>(.*?)</h1>',t,re.S) or re.search(r'<title>(.*?)</title>',t,re.S)
    if not m: return ""
    s=html.unescape(re.sub(r'<[^>]+>','',m.group(1))); s=re.sub(r'\s+',' ',s).strip()
    s=re.split(r'\s[|·–—]\s',s)[0].strip()
    return s
out=[]; secs={}
for i,(repo,dom,ref) in enumerate(SITES):
    files=[f for f in g(repo,"ls-tree","-r","--name-only",ref).split() if f.endswith("index.html")]
    es=[f for f in files if not f.startswith("en/") and f!="index.html" and not SKIP.match(f)]
    n=0
    for f in es:
        path=f[:-len("index.html")]
        src=g(repo,"show",ref+":"+f)
        tes=title(src)
        if not tes or len(tes)>110: continue
        ten=""; pen=""
        m=re.search(r'hreflang="en" href="https?://[^/]+(/[^"]*)"',src)
        if m and m.group(1).startswith("/en/") and (m.group(1)[1:]+"index.html") in files:
            pen=m.group(1); ten=title(g(repo,"show",ref+":"+pen[1:]+"index.html"))
        sec=path.split("/")[0]
        out.append([i,"/"+path,tes,pen,ten if ten!=tes else "",sec]); n+=1
    print(repo,n,file=sys.stderr)
json.dump({"s":[d for _,d,_ in SITES],"e":out},open(sys.argv[1],"w"),ensure_ascii=False,separators=(",",":"))
