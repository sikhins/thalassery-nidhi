// How many come and what they play: Google Analytics, loaded only after the game itself is ready.
// Never sent: names, home towns, chat, account ids, the id in a friend's link. Ads features are off. A player can switch it off in privacy.html (tly-nostat).
const ID='G-7N42R7Z766';// the measurement id of the web stream, G-XXXXXXXXXX.
const Q=new URLSearchParams(location.search),test=location.hash==='#stat';
const off=()=>{try{return localStorage.getItem('tly-nostat')==='1'}catch{return false}};
const HOLD=true;
if(!HOLD&&ID&&(test||location.hostname==='thalasserivaa.in'&&!navigator.webdriver)&&!off()){
 window.dataLayer=window.dataLayer||[];const g=function(){window.dataLayer.push(arguments)};
 // only what tells where a visit came from stays in the address
 const u=new URL(location.origin+location.pathname);for(const k of['utm_source','utm_medium','utm_campaign','utm_content'])if(Q.get(k))u.searchParams.set(k,Q.get(k).slice(0,60));
 const no={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 g('consent','default',{...no,analytics_storage:'granted'});
 // where the law asks for a yes first: counted without cookies
 g('consent','default',{...no,analytics_storage:'denied',region:'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ')});
 g('js',new Date());g('config',ID,{page_location:u.href,page_title:'Thalasseri Vaa',allow_google_signals:false,allow_ad_personalization_signals:false,...(test?{debug_mode:true}:{})});
 const once=new Set();window.tlyStat=(n,p={},one)=>{try{if(off())return;if(one){if(once.has(n))return;once.add(n)}g('event',n,p)}catch{}};
 if(Q.get('t'))window.tlyStat('invite_open');
 const go=()=>{const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.append(s)};
 // after the town has loaded; a visitor who leaves before that is still counted from the ninth second on
 let t=0;const i=setInterval(()=>{const p=document.getElementById('play');if(p&&!p.hidden||++t>18){clearInterval(i);go()}},500);
}
