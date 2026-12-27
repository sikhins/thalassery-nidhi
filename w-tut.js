// The first minutes: walk to a table, win a short game, drink a tea, and see where the rest is. It can be left at any time.
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
const TX={ml:{s:['മേശയിലേക്ക് നടക്കൂ','ഇരുന്ന് കളിക്കൂ','കരു വീട്ടിലെത്തിക്കൂ','തട്ടുകടയിൽ ചായ കുടിക്കൂ','മീൻ പിടിച്ചാലും cash','ദൂരെ പോകാൻ bus, auto','കൂട്ടുകാരെ വിളിക്കാം'],skip:'ഒഴിവാക്കാം',way:'വഴി കാണിക്കൂ',next:'അടുത്തത്',done:n=>`എല്ലാം പഠിച്ചു! സമ്മാനം ₹${n}`,again:'Tutorial വീണ്ടും',vo:o=>`Leela-യുടെ ശബ്ദം: ${o?'On':'Off'}`},
 en:{s:['Walk to the table','Sit down and play','Bring your piece home','Drink a tea at the stall','Fishing earns cash too','A bus or an auto takes you far','Call your friends'],skip:'Skip',way:'Show the way',next:'Next',done:n=>`You know it all! A gift of ₹${n}`,again:'Tutorial again',vo:o=>`Leela's voice: ${o?'On':'Off'}`}};
export const GIFT=50;
export function Tut(c,H){const S=H.S,{G,pl}=c,X=()=>TX[c.lang()==='en'?'en':'ml'],Vo=H.voice;let on=false,t=0,said=-1,tb=null,tbl=null,hold=0;
 const bar=el('div',{id:'wtu',hidden:true},el('i'),el('b'),el('button',{type:'button',className:'n',onclick:()=>step()}),el('button',{type:'button',className:'k',onclick:()=>finish(false)})),hand=el('div',{id:'wth',hidden:true});hand.innerHTML='<i></i><svg viewBox="0 0 48 60"><path d="M17 4c3 0 5 2 5 5v17l3-1c2-1 5 0 6 2 2-1 5 0 6 2 3-1 6 1 6 4v11c0 9-6 14-14 14-7 0-11-3-14-8L5 37c-2-3 0-6 3-6 2 0 3 1 4 2V9c0-3 2-5 5-5z" fill="#fff" stroke="#17120a" stroke-width="2.4"/></svg>';document.body.append(bar,hand);
 const D=(x,z)=>Math.hypot(pl.p.x-x,pl.p.z-z),free=()=>H.idle();
 function draw(){const x=X(),k=S.tu;bar.children[0].replaceChildren(...x.s.map((_,i)=>el('u',{className:i<k?'d':i===k?'c':''})));bar.children[1].textContent=x.s[k]||'';bar.children[2].textContent=k>3?x.next:x.way;bar.children[3].textContent=x.skip}
 function set(k){S.tu=k;H.keep();t=0;draw();const V=['t1','t2','t3','t4','t5','t6','t7'][k];if(V&&said!==k){said=k;Vo.say(V,true)}if(k===0||k===3)way()}
 const spotT=()=>[tbl.x+Math.sin(tbl.yaw)*1.8,tbl.z+Math.cos(tbl.yaw)*1.8],stall=()=>H.town().stalls.find(q=>q.k==='kadal')||H.town().stalls[0];
 function way(){if(!free())return;if(S.tu===0){const[x,z]=H.town().spot(...spotT());c.goTo(x,z,'')}else if(S.tu===3){const q=stall(),[x,z]=H.town().spot(q.x+Math.cos(q.a)*-1.9,q.z+Math.sin(q.a)*1.9);tb=[x,z];c.goTo(x,z,'')}}
 function step(){if(S.tu>3)S.tu>5?finish(true):set(S.tu+1);else way()}
 function finish(ok){window.tlyStat?.(ok?'tutorial_complete':'tutorial_skip',{step:S.tu+1});on=false;S.tu=9;H.keep();bar.hidden=hand.hidden=true;c.nav0?.();if(!ok)Vo.stop();if(ok&&!S.tg){S.tg=1;H.gain(GIFT);c.say(X().done(GIFT),null,4200)}}
 function start(again){if(again){S.tu=0;S.hp=Math.min(S.hp,70)}if(S.tu>=9)return;S.tu=S.tu<3?0:S.tu>3?4:3;on=true;said=-1;const L=H.tables().filter(t=>t.k==='kadal');tbl=(L.length?L:H.tables()).slice().sort((a,b)=>D(a.x,a.z)-D(b.x,b.z))[0];set(S.tu)}
 // the finger over the thing to touch
 function point(){let e=null;const k=S.tu,v=document.getElementById('t5v'),open=!v.hidden;if(k===1&&!open)e=document.getElementById('act');else if(k===2)e=document.querySelector('#wm .rl:not([hidden])');else if(k===3){e=open?v.querySelector('.fd button'):D(...(tb||[1e9,0]))<4.6?document.getElementById('act'):null}else if(!open&&k>3){const N=document.querySelectorAll('#wnav button');e=[N[1],N[0],N[3]][k-4]}
  const r=e&&!e.hidden&&e.getBoundingClientRect();if(!r||!r.width||H.eating()){hand.hidden=true;return}hand.hidden=false;hand.style.transform=`translate(${(r.left+r.width*.6).toFixed(0)}px,${(r.top+r.height*.45).toFixed(0)}px)`}
 return{X,start,finish,get on(){return on},way,
  // sitting down for the first game goes straight to a short Ludo, two steps from home
  sit(){if(!on||S.tu>1)return null;return{l:X().s[1],f:()=>{H.first(tbl);set(2)}}},
  near:t=>on&&S.tu<2&&t===tbl,
  over(){if(on&&S.tu===2)hold=1},
  ate(){if(on&&S.tu===3)set(4)},
  tick(dt){if(!on)return;t+=dt;const play=G.mode==='play',m=H.match();bar.hidden=!play||!!m||H.eating();if(!play)return;
   if(S.tu===0&&D(tbl.x,tbl.z)<3.3){c.nav0?.();c.stop?.();set(1)}else if(S.tu===1&&D(tbl.x,tbl.z)>5)S.tu=0,draw();
   else if(S.tu===2&&!m&&(hold||t>3)){hold=0;set(3)}
   if(S.tu===3&&t>1&&t-dt<=1&&!G.nav&&free())way();
   if(S.tu>3&&t>(Vo.now?20:7)&&!Vo.now&&free()){step();if(!on)return}
   bar.children[2].hidden=S.tu===1||S.tu===2||!!G.nav||!free();point()}}}
