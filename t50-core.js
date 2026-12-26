// THALASSERY 50, the rules only: no screen, no 3D. Every copy a player owns is in exactly one place: hand, box or wall.
// A copy: {p place number, u its own id, f who found it first (their name then), d day found}
import{tier}from './t50-price.js?v=1798281546';
import{okMine}from './t50-mine.js?v=1798281546';
export const HAND=3,N=50,PURSE=20;
export const two=n=>String(n).padStart(2,'0');
const uid=()=>{const a=new Uint8Array(9);globalThis.crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_')};
export const fresh=()=>({v:1,id:uid(),hand:[null,null,null],box:[],wall:{},run:0,got:0,out:null,home:null,cash:PURSE,fish:[],fn:0,en:100,tk:[],gd:-1,sk:0,cl:[],ho:null,pl:null,tu:0,gs:0,le:0,my:null,cb:[],vq:0,tp:[],lv:0,lb:0,ct:{},dy:null,pb:0,fb:0});
// everybody starts with a little money
// where the room stands in town: x, z, the way its door looks
export const okHome=h=>Array.isArray(h)&&h.length===3&&h.every(Number.isFinite)&&Math.abs(h[0])<400&&Math.abs(h[1])<500;
const okCard=c=>c&&Number.isInteger(c.p)&&c.p>=1&&c.p<=N&&typeof c.u==='string'&&c.u.length>5&&typeof c.f==='string'&&typeof c.d==='string';
// read a save: anything broken is left out, a copy seen twice is kept once
export function load(s){const o=fresh();if(!s||typeof s!=='object'||s.v!==1)return o;const seen=new Set(),take=c=>{if(!okCard(c)||seen.has(c.u))return null;seen.add(c.u);return{p:c.p,u:c.u,f:c.f.slice(0,14),d:c.d.slice(0,10)}};
 if(typeof s.id==='string'&&s.id.length>5)o.id=s.id;for(const k in s.wall||{}){const c=take(s.wall[k]);if(c&&c.p===+k)o.wall[k]=c}
 for(let i=0;i<HAND;i++)o.hand[i]=take(s.hand?.[i]);for(const c of s.box||[]){const q=take(c);if(q)o.box.push(q)}
 o.run=Math.max(0,s.run|0);o.got=Math.max(0,s.got|0);if(Array.isArray(s.out)&&s.out.length===3&&s.out.every(Number.isFinite))o.out=s.out;if(okHome(s.home))o.home=s.home;if(Number.isFinite(s.cash))o.cash=Math.max(0,Math.min(1e6,Math.round(s.cash)));if(Array.isArray(s.fish))o.fish=s.fish.filter(f=>f&&/^(mathi|ayala|kili|chem|avoli|king)$/.test(f.k)&&Number.isFinite(f.rs)).slice(0,30).map(f=>({k:f.k,rs:Math.max(1,Math.min(150,Math.round(f.rs)))}));o.fn=Math.max(0,s.fn|0);if(Number.isFinite(s.en))o.en=Math.max(0,Math.min(100,s.en));o.tu=Number.isInteger(s.tu)&&s.tu<9&&!o.got?Math.max(0,s.tu):9;o.gs=Number.isInteger(s.gs)?s.gs>4?99:Math.max(0,s.gs):o.tu>=9?99:0;const num=(v,m)=>Number.isFinite(v)?Math.max(0,Math.min(m,Math.round(v))):0;for(const k of['sell','eat','buy','fly','bus','clean','perf','box','paste'])if(num(s.ct?.[k],1e6))o.ct[k]=num(s.ct[k],1e6);o.lb=num(s.lb,1e6);o.pb=num(s.pb,999);o.fb=num(s.fb,99);if(Number.isInteger(s.lv))o.lv=num(s.lv,14);else if(o.gs===99&&o.got>5)o.lv=3;{const d=s.dy,D=/^\d{4}-\d\d-\d\d$/;if(d&&D.test(d.d)&&Array.isArray(d.c)&&d.c.length===3){o.dy={d:d.d,b:{},c:d.c.map(q=>q?1:0),n:num(d.n,9999),w:D.test(d.w)?d.w:'',g:d.g?1:0};for(const k in d.b||{})if(/^[a-z]{2,6}$/.test(k))o.dy.b[k]=num(d.b[k],1e6)}}o.le=Number.isInteger(s.le)?Math.max(0,Math.min(4,s.le)):0;o.my=okMine(s.my);o.vq=s.vq?1:0;for(const c of(Array.isArray(s.cb)?s.cb:[]).slice(0,60)){const q=take(c);if(q)o.cb.push(q)}if(Array.isArray(s.tp))o.tp=s.tp.filter(k=>typeof k==='string').slice(0,24);if(Number.isFinite(s.gd))o.gd=s.gd;if(s.ho&&Number.isInteger(s.ho.i)&&s.ho.i>=0&&s.ho.i<10&&(s.ho.l===1||s.ho.l===2))o.ho={i:s.ho.i,l:s.ho.l,b:Math.max(0,Math.min(300,+s.ho.b||0)),t:Number.isFinite(s.ho.t)?s.ho.t:0};if(s.pl&&Number.isInteger(s.pl.p)&&s.pl.p>=1&&s.pl.p<=N&&Number.isInteger(s.pl.k)&&s.pl.k>=0&&s.pl.k<48)o.pl={p:s.pl.p,k:s.pl.k,on:s.pl.on?1:0};if(Number.isInteger(s.sk))o.sk=Math.max(0,Math.min(10,s.sk));if(Array.isArray(s.cl))o.cl=s.cl.filter(Number.isFinite).slice(0,40);if(Array.isArray(s.tk))o.tk=s.tk.filter(Number.isFinite).slice(0,40);return o}
export const free=s=>s.hand.indexOf(null);
export const full=s=>free(s)<0;
export const done=s=>Object.keys(s.wall).length;
export const owned=s=>{const a=new Set(Object.keys(s.wall).map(Number));for(const c of s.hand)if(c)a.add(c.p);for(const c of s.box)a.add(c.p);return a};
export const missing=(s,p)=>!s.wall[p];
// which place is on the back of the next hidden card
export function draw(s,pity,rng=Math.random){const have=owned(s),left=[];for(let p=1;p<=N;p++)if(!have.has(p))left.push(p);if(left.length&&s.run>=pity)return left[Math.floor(rng()*left.length)];return 1+Math.floor(rng()*N)}
export function collect(s,name,day,pity,rng){const i=free(s);if(i<0)return null;const p=draw(s,pity,rng),dup=owned(s).has(p),c={p,u:uid(),f:String(name||'').slice(0,14),d:day};s.run=dup?s.run+1:0;s.got++;s.hand[i]=c;return{c,i,dup}}
// which place is in a crate: mostly one you lack, near places far more often than the rare far ones. The golden chest: a rare one
export function pick(s,gold,rng=Math.random){const have=owned(s),all=Array.from({length:N},(_,i)=>i+1),left=all.filter(p=>!have.has(p)),w=p=>gold?(tier(p)===2?1:1e-5):[5,2.2,.5][tier(p)],L=left.length&&(gold||s.run>=2||rng()<.82)?left:all;let k=rng()*L.reduce((a,p)=>a+w(p),0);for(const p of L)if((k-=w(p))<=0)return p;return L.at(-1)}
// a ticket from the bus to place p
export function ticket(s,p,name,day){const i=free(s);if(i<0)return null;const dup=owned(s).has(p),c={p,u:uid(),f:String(name||'').slice(0,14),d:day};s.run=dup?s.run+1:0;s.got++;s.hand[i]=c;return{c,i,dup}}
// ---- the timetable: one bus every 20 seconds, the same for everybody. All fifty places run once in about 17 minutes, in a fresh order each round
export const STEP=20000;const mulb=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const decks=new Map();function deck(d){let L=decks.get(d);if(!L){L=Array.from({length:N},(_,i)=>i+1);const r=mulb(d*7919+50);for(let i=N-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}decks.set(d,L);if(decks.size>6)decks.delete(decks.keys().next().value)}return L}
export const busAt=i=>deck(Math.floor(i/N))[i%N];
export const slot=ms=>Math.ceil(ms/STEP);
export function nextBus(p,ms){for(let i=slot(ms),k=0;k<N*2+1;k++,i++)if(busAt(i)===p)return i*STEP;return null}
// paste: only the right spot takes it, only once
export function paste(s,i,p){const c=s.hand[i];if(!c||c.p!==p||s.wall[p])return false;s.wall[p]=c;s.hand[i]=null;return true}
export function store(s,i){const c=s.hand[i];if(!c)return false;s.box.push(c);s.hand[i]=null;return true}
export function takeOut(s,u){const i=free(s),k=s.box.findIndex(c=>c.u===u);if(i<0||k<0)return false;s.hand[i]=s.box.splice(k,1)[0];return true}
export const stacks=s=>{const m=new Map();for(const c of s.box){m.has(c.p)||m.set(c.p,[]);m.get(c.p).push(c)}return[...m].sort((a,b)=>a[0]-b[0])};
export function check(s){const a=[...s.hand.filter(Boolean),...s.box,...Object.values(s.wall)],u=new Set(a.map(c=>c.u));return u.size===a.length&&s.hand.length===HAND&&Object.entries(s.wall).every(([k,c])=>c.p===+k)&&a.every(okCard)}
