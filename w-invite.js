// THALASSERY WORLD: bring a friend. A WhatsApp button at the end of a game; when somebody who never played before comes in through the link, both get game cash.
// How the one who sent the link hears of it: an ordinary note with iv:1, so it waits for him if he is away, and an older version of the game simply shows the words.
export const GIFT=100,MAX=5;// for each friend, and how many a day are paid
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const TX={ml:{b:'WhatsApp-ൽ കൂട്ടുകാരനെ വിളിക്ക്',s:'പുതിയ ആൾ വന്നാൽ രണ്ടുപേർക്കും ₹100 game cash',sign:'കൂട്ടുകാരനെ വിളിക്കാൻ ഒന്ന് Sign in ചെയ്യൂ.',now:'ശരി! ഇനി പച്ച button തൊട്ട് WhatsApp-ൽ അയക്കൂ.',
  win:(n,g,l)=>`${n?n+': ':''}ഡാ, ഞാൻ ${g} ജയിച്ചു! എന്നെ തോൽപ്പിക്കാൻ പറ്റുമോ? തലശ്ശേരിയിലേക്ക് വാ!\n${l}`,msg:(n,g,l)=>`${n?n+': ':''}ഡാ, ഒരു ${g} കളിച്ചാലോ? ഞാൻ തലശ്ശേരിയിലുണ്ട്, വാ!\n${l}`,
  me:'<b>സ്വാഗതം!</b> കൂട്ടുകാരൻ വിളിച്ചിട്ട് വന്നതിന് ₹100 game cash.',note:'നീ അയച്ച link വഴി ഞാൻ എത്തി! രണ്ടുപേർക്കും ₹100 game cash 🎉',got:n=>`<b>${n} എത്തി!</b> നീ വിളിച്ചതിന് ₹100 game cash.`},
 en:{b:'Call a friend on WhatsApp',s:'When someone new comes, you both get ₹100 game cash',sign:'Sign in to call a friend.',now:'Done! Now touch the green button to send it on WhatsApp.',
  win:(n,g,l)=>`${n?n+': ':''}I won at ${g}! Can you beat me? Come to Thalassery!\n${l}`,msg:(n,g,l)=>`${n?n+': ':''}How about a game of ${g}? I am in Thalassery, come!\n${l}`,
  me:'<b>Welcome!</b> ₹100 game cash for coming with a friend\'s link.',note:'I came with your link! We both get ₹100 game cash 🎉',got:n=>`<b>${n} is here!</b> ₹100 game cash for calling.`}};
export function Invite(c,{S,keep,online,net,link,game,doing,sign,paid,day,stat}){const X=()=>TX[c.lang()]||TX.en;
 // the green button. Signed in it is a plain link, so that no browser holds back the new window
 function button(g,won,from){const x=X(),q=doing?.(from),k=[el('b',{textContent:x.b}),el('small',{textContent:x.s})];
  if(!online())return el('button',{type:'button',className:'wab',onclick(){sign(()=>c.say(X().now,null,5200),x.sign)}},el('i'),el('span',{},...k));
  return el('a',{className:'wab',target:'_blank',rel:'noopener',href:'https://wa.me/?text='+encodeURIComponent(q?q.t+'\n'+q.u:x[won?'win':'msg'](net.name,game(g),link(g))),onclick(){stat('invite_link',{game:q?q.k:g,from,by:'whatsapp'})}},el('i'),el('span',{},...k))}
 // a first visit through somebody's link: kept until the player is signed in
 function first(by){if(!S.hi&&by&&/^[\w-]{4,128}$/.test(by)){S.by=by;keep()}}
 function tick(){if(!S.by||!online()||!window.tlyNote||!c.closed())return;const by=S.by;delete S.by;if(by===window.tlyMe){keep();return}S.cash+=GIFT;keep();paid(GIFT);c.say(X().me,null,6000);stat('invite_joined');const go=n=>window.tlyNote(by,X().note,{iv:1}).then(ok=>{if(!ok&&n<3)setTimeout(()=>go(n+1),4000)});go(0)}
 // a friend came through mine
 function came(from,name){const u=S.iu||=[];if(u.includes(from))return;const d=day();if(S.ic?.[0]!==d)S.ic=[d,0];if(S.ic[1]>=MAX)return;S.ic[1]++;u.push(from);if(u.length>80)u.shift();S.cash+=GIFT;keep();paid(GIFT);c.say(X().got(c.esc(name)),null,6000);stat('invite_reward')}
 return{button,first,tick,came,X}}
