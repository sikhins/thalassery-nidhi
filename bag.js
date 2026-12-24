// What the game is about in one look, and what you have in one look.
const TX={ml:{
 steps:[['🎣','Task ചെയ്യൂ'],['💰','Cash നേടൂ'],['🏪','കടയും വണ്ടിയും വാങ്ങൂ'],['🏬','Mall വരെ വളരൂ']],
 h:'ഈ കളി ഇങ്ങനെയാണ്',goal:'ഒന്നുമില്ലാതെ തുടങ്ങി Shopping Mall സ്വന്തമാക്കണം.',
 how:[['🎣','Task ചെയ്യൂ','Fishing, Cricket, Cooking, Auto, Mission'],['💰','Cash നേടൂ','ജയിച്ചാൽ മാത്രം Cash കിട്ടും'],['🏪','കടയും വണ്ടിയും വാങ്ങൂ','നീ കളിക്കാത്തപ്പോഴും കട Cash തരും'],['❤️','Health നോക്കൂ','ക്ഷീണിച്ചാൽ ഭക്ഷണം കഴിക്കൂ, Stadium-ൽ ഓടൂ']],
 joy:['🕹️','ഇടതുവശത്തെ Joystick കൊണ്ട് നടക്കാം, വണ്ടി ഓടിക്കാം. വലതുവശത്ത് വിരൽ നീക്കിയാൽ ചുറ്റും കാണാം.','⌨️','W A S D കൊണ്ട് നടക്കാം, വണ്ടി ഓടിക്കാം. Mouse വലിച്ചാൽ ചുറ്റും കാണാം. E അമർത്തിയാൽ കയറാം, എടുക്കാം.'],
 start:'തുടങ്ങാം',bag:'എന്റെ കൈയിലുള്ളത്',cash:'Cash',inc:'ഒരു മിനിറ്റിൽ',hp:'Health',fit:'Fitness',own:'കടകളും വണ്ടികളും',next:'അടുത്തത്',can:'ഇപ്പോൾ വാങ്ങാം!',board:'Leaderboard',av:'Avatar',help:'എങ്ങനെ കളിക്കാം?',close:'Close',none:'കടയൊന്നും ആയിട്ടില്ല',all:'എല്ലാം നിന്റേത്!',lv:'Level',min:'/ min',jobs:'ചെയ്ത Task',earn:'ആകെ സമ്പാദിച്ചത്',pts:'Points'},
en:{steps:[['🎣','Do tasks'],['💰','Earn cash'],['🏪','Buy shops and vehicles'],['🏬','Grow up to the mall']],
 h:'How this game works',goal:'Start with nothing and end up owning the shopping mall.',
 how:[['🎣','Do tasks','Fishing, cricket, cooking, auto, missions'],['💰','Earn cash','You are paid only when you win'],['🏪','Buy shops and vehicles','They pay you even while you are away'],['❤️','Mind your health','Eat when tired, run at the stadium']],
 joy:['🕹️','The stick on the left walks and drives. Slide a finger on the right to look around.','⌨️','W A S D walks and drives. Drag the mouse to look around. E gets in and picks up.'],
 start:'Let’s go',bag:'What I have',cash:'Cash',inc:'Every minute',hp:'Health',fit:'Fitness',own:'Shops and vehicles',next:'Next',can:'You can buy it now!',board:'Leaderboard',av:'Avatar',help:'How to play',close:'Close',none:'No shop yet',all:'All of it is yours!',lv:'Level',min:'/ min',jobs:'Tasks done',earn:'Earned so far',pts:'Points'}};
export const X=l=>TX[l]||TX.en,f=v=>Math.round(v).toLocaleString('en-IN'),k=v=>v<1000?'₹'+f(v):v<1e5?'₹'+(+(v/1e3).toFixed(1))+'K':'₹'+(+(v/1e5).toFixed(1))+'L';
export const steps=l=>X(l).steps.map(([i,t])=>`<span><i>${i}</i>${t}</span>`).join('<em>›</em>');
export function Bag(c){
 const{L,$}=c,n=L.n,x=()=>X(c.lang()),pz=()=>c.pz(),own=()=>pz().P.map((_,i)=>i).filter(pz().lv),next=()=>pz().P.findIndex((_,i)=>!pz().lv(i)),inc=()=>own().reduce((a,i)=>a+((n['k'+i]||0)>1?pz().rate(i):0),0);
 function how(after){const t=x();c.open(`<h2>${t.h}</h2><p class="gl">${t.goal}</p><div class="hw">${t.how.map(([i,a,b],q)=>`<div><i>${i}</i><p><b>${q+1}. ${a}</b>${b}</p></div>`).join('')}</div><p class="jsk"><i>${t.joy[document.body.classList.contains('tc')?0:2]}</i>${t.joy[document.body.classList.contains('tc')?1:3]}</p><button id="ok">${after?t.start:t.close}</button>`);$('ok').onclick=()=>{c.shut();after?.()}}
 function page(){const t=x(),P=pz(),o=own(),nx=next(),tile=(i,a,b,w='')=>`<div class="tl ${w}"><i>${i}</i><b>${b}</b><span>${a}</span></div>`;
  c.open(`<button id="ok" class="xx">${t.close}</button><h2>${t.bag}</h2><div class="tls">${tile('💰',t.cash,'₹'+f(L.cash),'g')}${tile('📈',t.inc,'+₹'+f(inc()))}${tile('❤️',t.hp,Math.round(L.food),L.food<25?'r':'')}${tile('🏃',t.fit,Math.round(n.ft??60),(n.ft??60)<25?'r':'')}</div>
  <h3 class="sh">${t.own} <b>${o.length}/${P.P.length}</b></h3><div class="gr">${P.P.map((p,i)=>{const l=P.lv(i);return`<button data-i="${i}" class="${l?'on':i===nx?'nx':''}"><i>${p.i}</i><b>${c.esc(P.txt().it[i])}</b><span>${l?'★'.repeat(l):k(p.c)}</span></button>`}).join('')}</div>
  <p class="rw"><span>${t.jobs}</span><b>${L.jobs}</b></p><p class="rw"><span>${t.earn}</span><b>₹${f(L.earned)}</b></p><p class="rw"><span>${t.pts}</span><b>${f(P.points()[1]||0)}</b></p>
  <button id="hp" class="alt">${t.help}</button> <button id="lbb" class="alt">${t.board}</button> <button id="ab" class="alt">${t.av}</button>`);
  $('ok').onclick=c.shut;$('ok').focus({preventScroll:true});$('hp').onclick=()=>how();$('lbb').onclick=()=>{c.shut();P.board()};$('ab').onclick=()=>{c.shut();c.avatar()};for(const b of $('pg').querySelectorAll('.gr button'))b.onclick=()=>P.mine()}
 // one line above the choices: what is mine, and how far the next one is
 function strip(){const t=x(),P=pz(),o=own(),nx=next(),e=document.createElement('button');e.className='ow';const ic=o.slice(-6).map(i=>`<i>${P.P[i].i}</i>`).join('')||`<span>${t.none}</span>`,p=P.P[nx],r=p?Math.min(1,L.cash/p.c):1;
  e.innerHTML=`${ic}${o.length?`<em>+${k(inc())} ${t.min}</em>`:''}<s></s>${p?`<span>${r>=1?t.can:t.next}</span><i>${p.i}</i><u><i style="width:${r*100}%"></i></u><em>${k(p.c)}</em>`:`<span>${t.all}</span>`}`;e.onclick=()=>{c.pluck(660,0,.05,.3);r>=1&&p?P.mine():page()};return e}
 return{how,page,strip,inc}}
