#!/usr/bin/env python3
"""Run this in the root of the repo before every push: python3 tools/stamp.py
It gives all scripts and styles one new build number, and writes the head of index.html and world/index.html
(what the phone should fetch at once). Edit the files in this repo directly: they are the source."""
import os,re,time,glob,posixpath
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));B=str(int(time.time()))
rd=lambda f:open(f,encoding='utf8').read()
def wr(f,s): open(f,'w',encoding='utf8').write(s)
for f in glob.glob('*.js'):
    if f=='sw.js': continue
    t=re.sub(r"(from\s*|import\s*\(\s*|import\s*)(['\"])(\./[\w-]+\.js)(?:\?v=[\w@]+)?\2",lambda m:m[1]+m[2]+m[3]+'?v='+B+m[2],rd(f));wr(f,t)
def deps(f,seen):
    if f in seen or not os.path.isfile(f): return
    seen.append(f)
    for m in re.finditer(r"""(?:from\s*|import\s*\(\s*|import\s*)['"](\.{1,2}/[^'"]+|three[^'"]*)['"]""",rd(f)):
        q=m[1].split('?')[0];q='lib/build/three.module.min.js' if q=='three' else 'lib/jsm/'+q[13:] if q.startswith('three/addons/') else posixpath.normpath(posixpath.join(posixpath.dirname(f),q));deps(q,seen)
D=[];deps('game.js',D);deps('online.js',D);D=[f for f in D if f!='lib/firebase.js']
IM='<script type="importmap">{"imports":{"three":"./lib/build/three.module.min.js","three/addons/":"./lib/jsm/"}}</script>'
for f in('index.html','world/index.html','50/index.html'):
    t=rd(f);t=re.sub(r'((?:src|href)="\./(?:brand/)?(?:[\w-]+\.(?:js|css)|intro1\.webp))(?:\?v=[\w@]+)?"',lambda m:m[1]+'?v='+B+'"',t)
    if not f.startswith('50'):
        t=re.sub(r'<!--fast-->.*?<!--/fast-->','',t,flags=re.S);t=re.sub(r'<script type="importmap">.*?</script>\n?','',t,flags=re.S)
        h=IM+'<link rel="preload" as="font" type="font/woff2" crossorigin href="./fonts/anek-ml.woff2"><link rel="preload" as="font" type="font/woff2" crossorigin href="./fonts/anek-la.woff2">'
        h+='<script>'+('window.TLV=1;' if os.path.exists('sound/vaa.mp3') else '')+"""(()=>{const L=matchMedia('(pointer:coarse)').matches||/lite/.test(location.hash),f=(u,a)=>{const l=document.createElement('link');l.rel='preload';l.as=a;if(a==='fetch')l.crossOrigin='anonymous';l.href=u;document.head.append(l)};if(typeof DecompressionStream!=='undefined')for(const n of['models','props','folk_men'])f('./slim/'+(L?'low_':'')+n+'.bin','fetch');f('./world2.json','fetch');if(L)f('./wpacks/w_core.json','fetch')})()</script>"""
        h+=''.join(f'<link rel="modulepreload" href="./{q}{"?v="+B if "/" not in q else ""}">' for q in D)+'<style>html,body{background:#060504!important}</style>'
        t=t.replace('</title>','</title><!--fast-->'+h+'<!--/fast-->',1)
        if 'serviceWorker' not in t:
            r="<script>addEventListener('load',()=>{if(!('serviceWorker'in navigator)||window.__nosw)return;setTimeout(()=>navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(r=>setTimeout(()=>r.active?.postMessage({l:performance.getEntriesByType('resource').map(e=>e.name)}),9000)).catch(()=>{}),12000)});try{performance.setResourceTimingBufferSize(600)}catch{}</script>\n"
            i=t.rindex('<script type="module" src="./online.js');t=t[:i]+r+t[i:]
    wr(f,t)
print('build',B,'modules',len(D))
