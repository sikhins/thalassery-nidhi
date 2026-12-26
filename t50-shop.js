// The ticket shop: ask for the place whose ticket you want, pay, and take it home to the map. The further the place, the dearer.
import*as K from './t50-core.js?v=1798277311';
import{PLACES}from './t50-data.js?v=1798277311';
import{tier}from './t50-price.js?v=1798277311';
import{artOf}from './t50-map.js?v=1798277311';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(q=>q!=null&&q!==''));return e};
export const COST=[30,60,120],cost=p=>COST[tier(p)];
export const SHOPS=[{k:'pier',at:[-47,123.5,Math.PI],av:'my1120'},{k:'fort',at:[28.4,66,1.404],av:'mo0127'},{k:'bus',at:[178,214,-3.142],av:'mo3245'}];
const TX={ml:{n:'Card കട',buy:'Card വാങ്ങാം',h:'ഏത് നാടിന്റെ card വേണം?',p:'വാങ്ങിയ card മുറിയിലെ മാപ്പിൽ ഒട്ടിക്കണം. ദൂരം കൂടിയാൽ വില കൂടും.',no:n=>`₹${n} കൂടി വേണം. മീൻ പിടിച്ച് വിറ്റാൽ കിട്ടും.`,all:'എല്ലാ നാടും നിന്റെ കയ്യിലുണ്ട്!',have:n=>`കിട്ടിയത് ${n}`,note:'മുറിയിൽ കൊണ്ടുപോയി മാപ്പിൽ ഒട്ടിക്കൂ.'},
 en:{n:'Card shop',buy:'Buy a card',h:'Which place do you want?',p:'Paste the card on the map in your room. The further the place, the dearer.',no:n=>`You need ₹${n} more. Catch fish and sell them.`,all:'You have every place!',have:n=>`Have ${n}`,note:'Take it to your room and paste it on the map.'}};
export function Shop(c,T,S){const X=()=>TX[c.lang()]||TX.en,{pl}=c;
 const near=()=>{let b=null;for(const s of T.work?.built||[])if(s.kind==='card'){const d=Math.hypot(pl.p.x-s.fx,pl.p.z-s.fz);if(!b||d<b.d)b={x:s.fx,z:s.fz,y:s.y,d,s}}return b};
 function open(s){if(!T.free())return;if(K.full(S)){T.fullAsk();return}const x=X(),have=K.owned(S),L=PLACES.map(P=>P.n).filter(p=>!have.has(p)).sort((a,b)=>cost(a)-cost(b)||a-b),msg=el('p',{className:'t5m0'});if(c.lang()==='ml')T.guide.speak('cask');
  T.lay('box tks',el('div',{className:'t5p'},el('button',{className:'t5x',textContent:'✕',ariaLabel:'Close',onclick:T.lift}),el('div',{className:'t5bh'},el('h3',{textContent:x.h}),el('b',{textContent:'₹'+S.cash}),el('p',{textContent:x.p})),msg,L.length?el('div',{className:'t5g many'},...L.map(p=>{const a=artOf(p),P=PLACES[p-1],f=cost(p),ok=S.cash>=f,b=el('button',{className:'t5c'+(ok?'':' no'),onclick(){if(S.cash<f){c.bad();msg.textContent=x.no(f-S.cash);msg.scrollIntoView({block:'nearest'});return}T.lift();T.work.pay(-f);T.count('buy');if(s)s.give=1.6;T.give(p,x.note);if(c.lang()==='ml')T.guide.speak('ctake')}},el('i',{style:`background-image:${a.url};background-position:${a.pos}`}),el('b',{textContent:K.two(p)}),el('span',{textContent:c.lang()==='ml'?P.m:P.e}),el('small',{textContent:'₹'+f}));b.style.setProperty('--pp',a.pp);return b})):el('p',{textContent:x.all})))}
 return{X,open,near}}
