/* Dose – Medicine Reminder Prototype: logic */

const S={cur:null,voice:true,haptic:true,share:true,fs:18,hc:false};
const meds=[
{n:'Amlodipine',d:'5 mg',f:'Blood pressure',t:'8:00 AM',s:'taken',at:'8:05 AM',look:'White, round',sh:'round',how:'1 tablet after breakfast'},
{n:'Metformin',d:'500 mg',f:'Diabetes',t:'1:00 PM',s:'due',look:'White, oval',sh:'oval',how:'1 tablet with lunch'},
{n:'Vitamin D',d:'1000 IU',f:'Bones',t:'1:00 PM',s:'due',look:'Yellow, capsule',sh:'cap',how:'1 capsule with lunch'},
{n:'Atorvastatin',d:'20 mg',f:'Cholesterol',t:'9:00 PM',s:'later',look:'Pink, round',sh:'round pink',how:'1 tablet before bed'}];
const $=id=>document.getElementById(id);
const ic={today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',meds:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 5" transform="rotate(0)"/></svg>',settings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/></svg>'};
const notes={
home:[['Usability','One clear next action (“Take now”). Medicines grouped by time, so nothing to remember.'],['Accessibility','18pt base text, high contrast, 44pt+ tap rows, status uses words + shapes, not colour alone.']],
meds:[['Usability','Every medicine in one list with plain-language purpose (“Blood pressure”).'],['Affordance','Whole row looks like a card and has a chevron, so it clearly can be tapped.']],
detail:[['Error prevention','“I took it” opens a confirm sheet, so one accidental tap can’t log a dose. Already-taken doses can’t be logged twice.'],['Accessibility','Pill look is described in words (“White, oval”) for colour-blind users. “Read aloud” supports weak eyesight.']],
done:[['Feedback','Big tick, plain words and a vibration confirm the dose was saved. It also says when the next one is.'],['Error recovery','“Undo” is right there, no menu hunting.']],
settings:[['Accessibility','User controls text size, high contrast, voice and vibration. Switches show On/Off as words.'],['Usability','Safe defaults already set, nothing is required.']],
help:[['Usability','Three-step guide plus one-tap calls to family or pharmacist.'],['Error recovery','Missed-dose advice avoids unsafe “double up” guessing.']]};
function pill(m){return '<span class="pill" aria-hidden="true"><i class="'+m.sh+'"></i></span>'}
function chip(m){return m.s==='taken'?'<span class="chip taken">✓ Taken</span>':m.s==='due'?'<span class="chip due">● Due now</span>':'<span class="chip later">○ '+m.t+'</span>'}
function row(m,i){return '<button class="row" onclick="open_('+i+')">'+pill(m)+'<span class="m"><b>'+m.n+' '+m.d+'</b><span>'+(m.s==='taken'?'Taken at '+m.at:m.f+' · '+m.t)+'</span></span>'+chip(m)+'</button>'}
function render(){
 const due=meds.filter(m=>m.s==='due').length;
 let h='<p class="sub" style="margin-top:0">Sunday, 29 November</p><h1>Good afternoon, Mdm Lim</h1>';
 if(due){h+='<div class="hero"><b>'+due+' medicine'+(due>1?'s':'')+' to take now</b><span>It’s lunchtime. Take them with food.</span><button class="btn hero-b" onclick="open_('+meds.findIndex(m=>m.s==='due')+')">Take now</button></div>'}
 else{h+='<div class="hero" style="background:var(--ok);color:var(--card)"><b>✓ All done for now</b><span>Your next medicine is at 9:00 PM.</span></div>'}
 h+='<h2>This morning</h2>'+meds.map((m,i)=>m.t==='8:00 AM'?row(m,i):'').join('');
 h+='<h2>Lunch · 1:00 PM</h2>'+meds.map((m,i)=>m.t==='1:00 PM'?row(m,i):'').join('');
 h+='<h2>Tonight</h2>'+meds.map((m,i)=>m.t==='9:00 PM'?row(m,i):'').join('');
 $('home').innerHTML=h;
 $('meds').innerHTML='<h1>My Medicines</h1><p class="sub">Tap one to see details.</p>'+meds.map(row).join('')+'<div class="card"><p><b>Need to change something?</b></p><p class="sub">Ask Mei Ling or your pharmacist to update your list.</p></div>';
}
function open_(i){S.cur=i;const m=meds[i];
 let h='<button class="back" onclick="go(\'home\')">‹ Today</button><div class="big center">'+pill(m)+'<h1 style="margin-top:.4em">'+m.n+'</h1><p class="sub">'+m.d+' · '+m.f+'</p></div>';
 h+='<div class="card"><div class="set"><span>When<small>'+m.t+'</small></span>'+chip(m)+'</div><div class="set"><span>How to take<small>'+m.how+'</small></span></div><div class="set"><span>What it looks like<small>'+m.look+'</small></span></div></div>';
 h+='<button class="btn sec" onclick="speak(\''+m.n+', '+m.d+'. '+m.how+'. It is for '+m.f+'.\')">🔊 Read aloud</button>';
 if(m.s==='due')h+='<button class="btn" onclick="confirmSheet()">I took it</button>';
 else if(m.s==='taken')h+='<div class="card center" style="margin-top:.8em"><b style="color:var(--ok)">✓ Taken at '+m.at+'</b><p class="sub">No need to take it again.</p></div><button class="btn plain" onclick="undo()">Tapped by mistake? Undo</button>';
 else h+='<div class="card center" style="margin-top:.8em"><b>Not time yet</b><p class="sub">We’ll remind you at '+m.t+'.</p></div>';
 $('detail').innerHTML=h;go('detail');
}
function confirmSheet(){const m=meds[S.cur];$('sheet').innerHTML='<h1 style="font-size:1.4em">Mark '+m.n+' as taken?</h1><p class="sub">Only tap yes if you’ve swallowed it.</p><button class="btn" onclick="markTaken()">Yes, I took it</button><button class="btn sec" onclick="closeSheet()">Not yet</button>';$('sheetbg').classList.add('on')}
function closeSheet(){$('sheetbg').classList.remove('on')}
function markTaken(){closeSheet();const m=meds[S.cur];m.s='taken';m.at='1:04 PM';buzz();render();
 const left=meds.filter(x=>x.s==='due').length;
 $('done').innerHTML='<div class="center" style="padding-top:1.5em"><div class="check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h1>Well done!</h1><p>'+m.n+' '+m.d+' saved at '+m.at+'.</p><p class="sub">'+(left?left+' more to take now.':'Next medicine: 9:00 PM tonight.')+'</p></div>'+(S.share?'<div class="card center"><p class="sub" style="margin:0">✓ Mei Ling was told you took it.</p></div>':'')+(left?'<button class="btn" onclick="open_('+meds.findIndex(x=>x.s==='due')+')">Next medicine</button>':'')+'<button class="btn '+(left?'sec':'')+'" onclick="go(\'home\')">Back to Today</button><button class="btn plain" onclick="undo()">Tapped by mistake? Undo</button>';
 go('done');if(S.voice)speak('Well done. '+m.n+' saved.');
}
function undo(){const m=meds[S.cur];m.s='due';delete m.at;render();toast('Undone. Nothing was recorded.');open_(S.cur)}
function settings(){
 const sw=(k,l,s)=>'<div class="set"><span>'+l+'<small>'+s+'</small></span><button class="sw" role="switch" aria-checked="'+S[k]+'" aria-label="'+l+'" onclick="tog(\''+k+'\')">'+(S[k]?'On':'Off')+'</button></div>';
 $('settings').innerHTML='<h1>Settings</h1><p class="sub">Make Dose comfortable for you.</p><div class="card"><b>Text size</b><div class="seg" role="group" aria-label="Text size">'+[[16,'Normal'],[18,'Large'],[21,'Extra large']].map(a=>'<button class="'+(S.fs===a[0]?'on':'')+'" onclick="fs('+a[0]+')">'+a[1]+'</button>').join('')+'</div></div><div class="card">'+sw('hc','High contrast','Darker text and borders')+sw('voice','Read aloud','Speaks reminders and confirmations')+sw('haptic','Vibration','Buzz when a dose is saved')+sw('share','Tell my daughter','Mei Ling sees when you take a dose')+'</div>';
}
function tog(k){S[k]=!S[k];if(k==='hc')document.body.classList.toggle('hc',S.hc);settings();toast((k==='hc'?'High contrast':k==='voice'?'Read aloud':k==='haptic'?'Vibration':'Sharing')+' is now '+(S[k]?'on':'off'))}
function fs(v){S.fs=v;$('phone').style.setProperty('--fs',v+'px');document.documentElement.style.setProperty('--fs',v+'px');settings()}
function helpScreen(){$('help').innerHTML='<h1>Help</h1><p class="sub">Simple answers, nothing to remember.</p><div class="card"><b>How Dose works</b><div class="step"><span class="num">1</span><span>We remind you at each medicine time.</span></div><div class="step"><span class="num">2</span><span>Tap the medicine and check the picture and words.</span></div><div class="step"><span class="num">3</span><span>Tap “I took it”. We save it for you.</span></div></div><a class="btn" style="text-decoration:none" href="tel:+60123456789">📞 Call Mei Ling (daughter)</a><a class="btn sec" style="text-decoration:none" href="tel:+60312345678">📞 Call my pharmacist</a><div class="card" style="margin-top:.8em"><b>Missed a dose?</b><p class="sub">Don’t take two at once. Call your pharmacist and ask what to do.</p></div>'}
function go(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));const tabOf={home:'home',detail:'home',done:'home',meds:'meds',settings:'settings',help:'help'}[id];
 $('tabs').innerHTML=[['home','Today','today'],['meds','Medicines','meds'],['settings','Settings','settings'],['help','Help','help']].map(t=>'<button class="tab '+(t[0]===tabOf?'on':'')+'" aria-current="'+(t[0]===tabOf)+'" onclick="go(\''+t[0]+'\')">'+ic[t[2]]+t[1]+'</button>').join('');
 $(id).scrollTop=0;
 $('notes').innerHTML='<h3>HCI notes</h3><p style="margin:0;color:var(--tx2)">Screen: <b>'+({home:'Home',meds:'Medicines',detail:'Main task',done:'Confirmation',settings:'Settings',help:'Help'}[id])+'</b></p>'+notes[id].map(n=>'<div class="n"><b>'+n[0]+'</b>'+n[1]+'</div>').join('')+'<div class="n"><b>Input / output</b>Touch with big targets, voice read-aloud, vibration, and clear text.</div>';
}
function speak(t){if(!S.voice&&!event)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
function buzz(){if(S.haptic)try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2500)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
$('sheetbg').addEventListener('click',e=>{if(e.target.id==='sheetbg')closeSheet()});
render();settings();helpScreen();go('home');
