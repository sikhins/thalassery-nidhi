// THALASSERY 50: the first minute. Nothing to read: touch the fish, sell it, buy a card, see it land on the map.
// After that the town opens bit by bit, each thing with one line when it is first needed.
import{paint,map}from './t50-title.js';
import*as K from './t50-core.js';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null));return e};
const TX={ml:{sell:'മീൻ വിൽക്കാൻ പോകാം',buy:'പൈസ ആയി! ഒരു card വാങ്ങാം.',h:'ആദ്യത്തെ സ്ഥലം!',p:'ഇനി 49 കൂടി. മീൻ വിറ്റ് വാങ്ങാം, വഴിയിൽ നിന്ന് തപ്പിയെടുക്കാം.',ok:'തുടരാം',far:'ദൂരെയാണല്ലോ. Auto-യിൽ കയറാം (₹10), അല്ലെങ്കിൽ ബസ് പിടിക്കാം (₹5).',pal:n=>`${n} വന്നിട്ടുണ്ട്! Card കൈമാറാം, വള്ളത്തിൽ ഒരുമിച്ച് പോയാൽ ₹150 വീതം.`,tired:'നടന്ന് ക്ഷീണിച്ചു. ഊർജം കൂട്ടാൻ എന്തെങ്കിലും കഴിക്കാം.'},
 en:{sell:'Let us sell the fish',buy:'You have money! Now buy a card.',h:'Your first place!',p:'49 to go. Sell fish to buy cards, or find the ones hidden along the way.',ok:'Continue',far:'That is far. Take the auto (₹10) or the bus (₹5).',pal:n=>`${n} is here! Swap cards, or go out in the boat together for ₹150 each.`,tired:'All that walking makes you tired. Eat something to get your energy back.'}};
export function First(c,T,S){const X=()=>TX[c.lang()]||TX.en,{G,pl,$}=c;let hand=null,far=0;const W=()=>T.work;
 const put=n=>{S.tu=n;T.keep()},tip=k=>{if((S.tp??=[]).includes(k))return false;S.tp.push(k);T.keep();return true};
 function begin(){S.cash=0;S.en=100;T.chips();W().begin(true)}
 // from one step to the next you are walked, so that nobody has to look for the way
 function go(){const q=W().step();if(q)setTimeout(()=>{if(S.tu<9&&!G.auto&&!W().on)c.goTo(q.x,q.z,q.n)},350)}
 async function first(p){const i=S.hand.findIndex(q=>q?.p===p);if(i<0||!K.paste(S,i,p))return false;put(9);T.chips();const x=X(),cv=el('canvas',{width:1200,height:800}),n=el('b',{textContent:'0/50'}),img=await map(),t0=performance.now();T.lay('box first',el('div',{className:'t5r t5f1'},el('h2',{textContent:x.h}),el('div',{className:'mp'},cv,n),el('p',{textContent:x.p}),el('div',{className:'t5o'},el('button',{className:'go',textContent:x.ok,onclick:T.lift}))));
  let hit=false;const f=()=>{if(!cv.isConnected&&performance.now()-t0>300)return;const t=Math.min(1,Math.max(0,(performance.now()-t0-700)/1100));paint(cv,img,t>=1?new Set([p]):new Set(),t<1&&t>0?[[p,t]]:[]);if(t>=1){if(!hit){hit=true;n.textContent='1/50';n.classList.add('on');c.chime()}return}requestAnimationFrame(f)};f();return true}
 return{X,put,tip,first,buy(p){T.quiet(p);first(p)},get on(){if(S.tu<9&&(S.got>0||K.done(S)))S.tu=9;return S.tu<9},
  start(){if(S.tu===0)begin();else go()},
  caught(){if(S.tu<1)put(1);c.say(X().sell,null,3200);go()},
  sold(){if(S.tu<2)put(2);c.say(X().buy,null,3600);go()},
  // a hand that shows where to touch
  tick(dt){const f=W().fishing,Q=S.tu===0&&f.on&&f.S.st==='aim'?f.S.sh[0]:null;if(Q){hand??=c.hud.appendChild(el('div',{id:'t5hd',innerHTML:'<i></i><svg viewBox="0 0 48 60"><path d="M17 4c3.200 0 5.500 2.400 5.500 5.500V26l1.200.2c1.400-1.800 5.800-1.700 6.900.8 1.900-1.200 5.600-.6 6.300 2 2.300-.7 5.100.900 5.100 3.900V42c0 8.500-5.300 14.500-14 14.500-7 0-10.700-3-14-8.200L6.400 37.200c-1.500-2.500-.700-5 1.400-6 1.900-.9 3.700-.2 5 1.300V9.500C11.500 6.400 13.800 4 17 4z"/></svg>'}));const v=c.V(0,0,0);v.copy(f.at(Q.u,Q.d)).project(c.cam);hand.hidden=v.z>1;hand.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(0)}px,${((1-v.y)/2*innerHeight).toFixed(0)}px)`}else if(hand)hand.hidden=true;
   if(S.tu<9||G.mode!=='play'||!T.free())return;
   // each thing once, when it is first of use
   if((far+=dt)>1.5){far=0;if(S.got>=2&&!G.auto&&!G.bus){const q=T.target?.();if(q&&Math.hypot(q.x-pl.p.x,q.z-pl.p.z)>120&&S.cash>=10&&tip('far')){c.say(X().far,null,6000);return}}if(S.got>=1&&c.net.room&&c.net.others.size&&tip('pal'))c.say(X().pal([...c.net.others.values()][0].name||c.t().anon),null,7000)}}}}
