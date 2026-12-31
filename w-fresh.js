// A page left open on a phone goes on with the old game for days. When one comes back to it, ask whether there is a newer one:
// at the title it is simply loaded, in the middle of play a small button offers it.
export function Fresh({G,lang,busy}){
 const me=(document.querySelector('script[src*="game.js?v="]')?.src.match(/v=(\w+)/)||[])[1];let last=Date.now(),b=null;if(!me)return;
 const go=v=>{try{sessionStorage.setItem('tlv_new',v)}catch{}location.reload()};
 async function ask(){if(document.hidden||Date.now()-last<9e4)return;last=Date.now();let v;try{v=((await(await fetch(location.pathname,{cache:'no-store'})).text()).match(/game\.js\?v=(\w+)/)||[])[1]}catch{return}
  if(!v||!(+v>+me))return;let was='';try{was=sessionStorage.getItem('tlv_new')||''}catch{}if(was===v)return;
  if(G.mode==='title'&&!busy()){go(v);return}
  if(b)return;b=document.createElement('button');b.type='button';b.id='wnw';b.textContent=lang()==='en'?'New version. Load it':'പുതിയ game വന്നു. തുറക്കാം';b.onclick=()=>go(v);document.body.append(b);setTimeout(()=>{b?.remove();b=null},20000)}
 document.addEventListener('visibilitychange',ask);addEventListener('pageshow',ask);setInterval(ask,6e5);
}
