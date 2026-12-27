// What to do next, one thing at a time. A picture, a few words, how far you are and what you get; a touch takes you there.
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
// k: what counts (see hit), n: how many times, p: the gift, at: where it is
const G_=[['fish','🎣','3 മീൻ പിടിക്കൂ','Catch 3 fish',3,40],['sip','🌅','ചായ വാങ്ങി കടലിനരികെ ഇരിക്കൂ','Sit by the sea with a tea',1,30],['ride','🛵','ഒരു വണ്ടി വാടകയ്ക്ക് എടുത്ത് ഓടിക്കൂ','Rent something and ride it',1,50],['run','🏃','Stadium-ൽ ഒരു റൗണ്ട് ഓടൂ','Run a lap at the stadium',1,50],['cricket','🏏','ഒരു cricket match കളിക്കൂ','Play a cricket match',1,60],['snake','🐍','പാമ്പും കോണിയും കളിക്കൂ','Play Snakes and Ladders',1,40],['bus','🚌','Bus-ൽ ഒരു യാത്ര പോകൂ','Take a ride on the bus',1,30],['board','🏆','പുതിയ ബസ് സ്റ്റാൻഡിലെ leaderboard നോക്കൂ','See the leaderboard at the New Bus Stand',1,20],['win','⭐','3 കളി ജയിക്കൂ','Win 3 games',3,100],['friend','👫','ഒരു കൂട്ടുകാരനോട് കളിക്കൂ','Play with a friend',1,150]];
// after these the same few come round again
const AGAIN=[8,0,4,3,1];
export function Goals(c,H){const{S,keep,gain}=H,ml=()=>c.lang()!=='en';S.go=Number.isInteger(S.go)?S.go:0;S.gp=Number.isInteger(S.gp)?S.gp:0;
 const cur=()=>G_[S.go<G_.length?S.go:AGAIN[(S.go-G_.length)%AGAIN.length]],pay=()=>S.go<G_.length?cur()[5]:Math.round(cur()[5]/2);let done=0,shown='',w1=0;
 const e=el('button',{id:'wgl',type:'button',hidden:true,onclick:()=>{if(!done)H.go(cur()[0])}},el('i'),el('span',{},el('b'),el('u')),el('em'));document.body.append(e);
 function draw(){const g=cur(),k=done?'d':S.go+'/'+S.gp+c.lang();if(k===shown)return;shown=k;e.classList.toggle('ok',!!done);if(done)return;e.children[0].textContent=g[1];e.querySelector('b').textContent=g[ml()?2:3];const u=e.querySelector('u');u.textContent=g[4]>1?`${S.gp}/${g[4]}`:'';u.hidden=g[4]<2;e.children[2].textContent='₹'+pay();e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}
 return{get k(){return cur()[0]},
  hit(k,n=1){if(S.tu<9||done||k!==cur()[0])return;S.gp+=n;if(S.gp>=cur()[4]){done=3.4;const p=pay();e.children[0].textContent='✓';e.querySelector('b').textContent=ml()?'കൊള്ളാം!':'Well done!';const u=e.querySelector('u');u.hidden=true;e.children[2].textContent='+₹'+p;S.gp=0;S.go++;gain(p);c.chime?.();setTimeout(()=>c.pluck?.(1047,0,.1,.5),180)}keep();draw()},
  tick(dt,show){if(done&&(done-=dt)<=0)done=0;const v=S.tu>=9&&show;if(e.hidden===v){e.hidden=!v;shown=''}if(v||done)draw();document.body.classList.toggle('gl',v)}}}
