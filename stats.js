// How many come and what they play: Google Analytics, loaded only after the game itself is ready.
// Never sent: names, home towns, chat, account ids, the id in a friend's link. Ads features are off. A player can switch it off in privacy.html (tly-nostat).
const ID='G-7N42R7Z766';// the measurement id of the web stream, G-XXXXXXXXXX.
const Q=new URLSearchParams(location.search),test=location.hash==='#stat';
// a friend's link (?t=his id&g=the game): Google reads the address itself, so the id must be out of it before Google's script loads. A reload brings it back until the invitation is used (hail in world.js)
const INV='tly-inv';try{const w=sessionStorage.getItem(INV);if(w&&Q.get('t'))sessionStorage.removeItem(INV);else if(w)history.replaceState(history.state,'',location.pathname+'?'+w+location.hash)}catch{}
const tidy=()=>{const u=new URL(location.href),t=u.searchParams.get('t');if(!t)return;try{sessionStorage.setItem(INV,new URLSearchParams({t,g:u.searchParams.get('g')||''}).toString())}catch{}u.searchParams.delete('t');u.searchParams.delete('g');history.replaceState(history.state,'',u.pathname+u.search+u.hash)};
const inv=()=>new URLSearchParams(location.search).has('t');
const off=()=>{try{return localStorage.getItem('tly-nostat')==='1'}catch{return false}};
if(ID&&(test||location.hostname==='thalasserivaa.in'&&!navigator.webdriver)&&!off()){
 window.dataLayer=window.dataLayer||[];const g=function(){window.dataLayer.push(arguments)};
 const no={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 g('consent','default',{...no,analytics_storage:'granted'});
 // where the law asks for a yes first: counted without cookies
 g('consent','default',{...no,analytics_storage:'denied',region:'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ')});
 g('js',new Date());g('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false,...(test?{debug_mode:true}:{})});
 const once=new Set();window.tlyStat=(n,p={},one)=>{try{if(off())return;if(one){if(once.has(n))return;once.add(n)}g('event',n,p)}catch{}};
 if(inv())window.tlyStat('invite_open');
 const go=()=>{tidy();if(inv())return;const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s)};
 // after the town has loaded and read the invitation; a visitor who leaves before that is still counted from the ninth second on
 let t=0;const i=setInterval(()=>{const p=document.getElementById('play');if(p&&!p.hidden&&window.__g?.life||++t>18&&!inv()){clearInterval(i);go()}},500);
}
