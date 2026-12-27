{
const $=i=>document.getElementById(i),LV=Object.keys(BANK),esc=s=>String(s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DB={};for(const l of LV){DB[l]={};for(const k in BANK[l])DB[l][k]=BANK[l][k].split('\n').map(s=>s.split('|'))}
const STEPS=[['الدرس','M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5'],['كلمات','M4 5h7v14H4zM13 5h7v14h-7z'],['قواعد','M4 20l1-5L16 4l4 4L9 19z'],['جمل','M4 7h16M4 12h10M4 17h6'],['محادثة','M4 5h16v11h-9l-5 4v-4H4z'],['اختبار','M5 12l5 5L20 7']];
const SKULL='M5 10V4l4 3h6l4-3v6a7 7 0 0 1-14 4zM9 12h.01M15 12h.01M9 20h6',CHECK='M5 12l5 5L20 7';
const ico=(d,c='')=>`<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true"><path d="${d}"/></svg>`;
const STAR='M12 3l2.7 5.8 6.3.800-4.6 4.3 1.2 6.200L12 17l-5.6 3.1 1.2-6.200L3 9.600l6.3-.800z',HEART='M12 20S3 14.5 3 8.500A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.500C21 14.5 12 20 12 20z',LOCK='M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',FIRE='M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3 0-6 2-10z',COIN='M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v8';
const stars=n=>[1,2,3].map(i=>ico(STAR,i<=n?'y':'')).join('');

/* ===== الحفظ ===== */
const KEY='thaloub1',today=(d=new Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
let S={xp:0,coins:0,stars:{},seen:{},miss:{},skins:['classic'],skin:'classic',streak:0,last:'',best:0,snd:1,mus:1,voice:1,pace:1,lv:0,box:{},un:{}};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
let cloud=null,cloudT;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}
 clearTimeout(cloudT);cloudT=setTimeout(()=>{if(cloud)cloud.set({json:JSON.stringify(S)}).catch(()=>{})},1200)}
(async()=>{try{if(!window.claude?.use)return;const [db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;
 const ref=db.doc('data/users/'+id+'/runner'),s=await ref.get();if(s.metadata?.fromCache&&!s.exists)return;
 if(s.exists){const r=JSON.parse(s.data().json);if(r.xp>S.xp){S={...S,...r};if(!G)home()}}
 cloud=ref;if(!s.exists||S.xp)save()}catch{}})();
const st=(l,i)=>S.stars[l+i]||0;
const open=l=>l===0||st(LV[l-1],4)>0;
const ukey=(l,u,s)=>LV[l]+'u'+u+'s'+s,us=(l,u,s)=>S.stars[ukey(l,u,s)]||0,done=(l,u)=>us(l,u,5)>0;
const unitOpen=(l,u)=>u===0||done(l,u-1)||done(l,u)||us(l,u,0)>0;
/* المراجعة المتباعدة: بعد يوم، 3، 7، 16، 35، 70 */
const IV=[0,1,3,7,16,35,70],dayN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function srs(k,ok){const d=dayN(),b=S.box[k];if(!ok)S.box[k]=[0,d];else if(!b)S.box[k]=[1,d+1];else if(b[1]<=d){const n=Math.min(6,b[0]+1);S.box[k]=[n,d+IV[n]]}}
const due=()=>[...Object.keys(S.box).filter(k=>S.box[k][1]<=dayN()).sort((a,b)=>S.box[a][1]-S.box[b][1]),...Object.keys(S.miss)];

/* ===== الصوت ===== */
let AC,beat=0,nextB=0;
function audio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume().catch(()=>{})}catch{}}
function tone(f,t=0,d=.12,type='triangle',v=.14,to){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+d)}
const sfx=(n,c=0)=>{if(!S.snd)return;({ok:()=>[523,659,784,1047].forEach((f,i)=>tone(f*2**(Math.min(c,10)/12),i*.055,.16)),no:()=>{tone(220,0,.3,'sawtooth',.1,90)},lane:()=>tone(340,0,.07,'sine',.09,520),dash:()=>tone(200,0,.3,'sawtooth',.05,900),coin:()=>{tone(988,0,.07,'square',.04);tone(1319,.06,.13,'square',.04)},win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i*.11,.25)),hit:()=>tone(150,0,.25,'square',.09,50)})[n]()};
function music(){if(!AC||!S.snd||!S.mus||!G||G.mode!=='run')return;if(nextB<AC.currentTime)nextB=AC.currentTime+.02;
 const step=.2-Math.min(G.combo,10)*.006,sc=[220,261.6,293.7,329.6,392,440];
 while(nextB<AC.currentTime+.15){const a=nextB-AC.currentTime,b=beat%32,root=[110,110,87.3,98][b>>3];if(b%4===0)tone(root,a,.22,'triangle',.09);if(b%2===0||G.combo>4)tone(sc[(b*5+(b>>2)*2)%6]*(b>>3===3?1.122:1),a,.1,'square',.013);if(b%4===2)tone(5200,a,.025,'square',.006);nextB+=step;beat++}}
let voices=[];const SY=window.speechSynthesis;
const getV=()=>{try{voices=SY.getVoices().filter(v=>/^en/i.test(v.lang))}catch{}};
if(SY){getV();SY.addEventListener?.('voiceschanged',getV)}
const canSay=()=>{getV();return voices.length>0};
function say(t,rate=.92){if(!SY||!canSay())return;try{SY.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=voices.find(v=>/Samantha|Google US|Ava|Aria/.test(v.name))||voices.find(v=>/en.US/.test(v.lang))||voices[0];u.lang=u.voice.lang;u.rate=rate;SY.speak(u)}catch{}}

/* ===== الأسئلة ===== */
const pick=(l,k,n)=>DB[l][k].map((r,i)=>[i,(S.seen[l+k+i]||0)+Math.random()*1.5]).sort((a,b)=>a[1]-b[1]).slice(0,n).map(x=>x[0]);
function mk(o,right,wrong){const a=shuf([right,...wrong]);return{...o,opts:a,a:a.indexOf(right)}}
const gap=(s,w)=>s.replace('___',w);
function make(l,k,i,hear){const r=DB[l][k][i],key=l+':'+k+':'+i;
 if(k==='words'){const o=shuf(DB[l].words.filter(x=>x!==r&&x[0].startsWith('to ')===r[0].startsWith('to '))).slice(0,2);
  if(hear)return mk({key,l,k,i,kind:'اسمع واختر المعنى',html:'',hear:r[0],full:r[0],exp:r[1],rtl:1},r[1],o.map(x=>x[1]));
  return Math.random()<.5?mk({key,l,k,i,kind:'وش معناها؟',html:esc(r[0]),full:r[0],exp:r[1],rtl:1},r[1],o.map(x=>x[1])):mk({key,l,k,i,kind:'وش الكلمة بالإنجليزي؟',html:esc(r[1]),ar:1,full:r[0],exp:r[1]},r[0],o.map(x=>x[0]))}
 if(k==='cloze')return mk({key,l,k,i,kind:'كمّل الجملة',html:gap(esc(r[0]),'<u></u>'),full:gap(r[0],r[1]),exp:r[4]},r[1],[r[2],r[3]]);
 if(k==='err'){const p=r.slice(0,3),a=r[3]-1,f=[...p];f[a]=r[4]==='-'?'':r[4];return{key,l,k,i,kind:'وين الغلط؟ اركض للجزء الخطأ',html:esc(p.join(' ')),full:f.join(' ').replace(/\s+/g,' '),exp:r[5],opts:p,a}}
 if(k==='listen'){const w=r[rnd(3)];return mk({l,k,i,kind:'وش الكلمة اللي سمعتها؟',html:'',hear:w,full:w,exp:'ركّز على الفرق: '+r.join(' / ')},w,r.filter(x=>x!==w))}
}
const span=r=>r[2].match(/\*(.+?)\*/)[1],bare=t=>t.replace(/^to /,'');
function makeU(L,u,k,i,style){const U=UNITS[L][u],r=U[k][i],b={key:['u',L,u,k,i].join(':'),l:L,k:k==='w'?'words':k==='c'?'cloze':'read',i,style};
 if(k==='c')return mk({...b,kind:U.g[0],html:gap(esc(r[0]),'<u></u>'),full:gap(r[0],r[1]),exp:r[4]},r[1],[r[2],r[3]]);
 if(k==='q')return mk({...b,kind:'من المحادثة',html:esc(r[0]),full:r[0]+' '+r[1],exp:'ارجع للمحادثة وبتلقى الجواب فيها'},r[1],[r[2],r[3]]);
 const o=shuf(U.w.filter(x=>x!==r)).slice(0,2),full=r[2].replace(/\*/g,''),exp=r[0]+' = '+r[1];
 if(style==='ctx')return mk({...b,k:'ctx',kind:'المعنى المطلوب: '+r[1],html:esc(r[2]).replace(/\*.+?\*/,'<u></u>'),full,exp},span(r),o.map(span));
 if(style==='hear')return mk({...b,kind:'اسمع واختر المعنى',html:'',hear:bare(r[0]),full,exp},r[1],o.map(x=>x[1]));
 if(style==='en')return mk({...b,kind:'وش الكلمة بالإنجليزي؟',html:esc(r[1]),ar:1,full,exp},bare(r[0]),o.map(x=>bare(x[0])));
 return mk({...b,kind:'وش معناها؟',html:esc(r[0]),full,exp},r[1],o.map(x=>x[1]))}
function remake(q){if(q.key[0]!=='u')return make(q.l,q.k,q.i,!!q.hear);const[,L,u,k,i]=q.key.split(':');return makeU(L,+u,k,+i,q.style)}
function fromKey(key){if(key[0]!=='u'){const[a,b,i]=key.split(':');return make(a,b,+i)}const[,L,u,k,i]=key.split(':'),b=S.box[key]?.[0]||0;return makeU(L,+u,k,+i,b<1?'mean':b<2?'en':'ctx')}
function makeOrder(l,r,i,all){const w=r[0].split(' '),pool=shuf([...new Set(all.flatMap(x=>x[0].split(' ').slice(1)))]);
 return w.map((x,j)=>{const no=s=>s.toLowerCase()!==x.toLowerCase();let o=shuf([...new Set(w.slice(j+1).filter(no))]).slice(0,2);for(const p of pool)if(o.length<2&&no(p)&&!w.includes(p))o.push(p);
  return mk({l,k:'order',i,fast:1,part:j,last:j===w.length-1,kind:r[1],html:`<span class="got">${esc(w.slice(0,j).join(' '))}</span> <u></u>`,full:r[0],exp:r[1]},x,o)})}
const R5=[0,1,2,3,4],R8=[0,1,2,3,4,5,6,7];
const randU=(L,k,st)=>makeU(L,rnd(6),k,rnd(k==='c'?5:8),st);
function some(L,k,n,st){const s=new Set;while(s.size<n)s.add(rnd(6)+':'+rnd(k==='c'?5:8));return[...s].map(x=>{const[u,i]=x.split(':');return makeU(L,+u,k,+i,st)})}
function build(l,s,u){
 if(u===undefined){const M=(k,n)=>pick(l,k,n).map(i=>make(l,k,i));return shuf([...M('err',5),...M('cloze',3),...some(l,'c',4),...some(l,'w',4,'ctx')])}
 const h=canSay(),U=UNITS[l][u];
 if(s===1)return[...shuf(R8).map((i,j)=>makeU(l,u,'w',i,h&&j>4?'hear':j%2?'en':'mean')),...shuf(R8).map(i=>makeU(l,u,'w',i,'ctx'))];
 /* قواعد الوحدة، ثم خلطة مع قواعد الوحدات اللي قبلها */
 if(s===2){const old=u?shuf(R5.flatMap(i=>[...Array(u).keys()].map(v=>[v,i]))).slice(0,5).map(([v,i])=>makeU(l,v,'c',i)):shuf(R5).map(i=>makeU(l,u,'c',i));return[...R5.map(i=>makeU(l,u,'c',i)),...old]}
 if(s===3){const clean=U.x.filter(r=>/^[^.?!]+[.?!]$/.test(r[0])&&r[0].split(' ').length>3).map(r=>[r[0].replace(/[.,?!]/g,''),r[1]]);const a=[...shuf(clean).slice(0,1),...U.o];return a.flatMap((r,i)=>makeOrder(l,r,i,U.o))}
 if(s===4)return[...[0,1,2].map(i=>makeU(l,u,'q',i)),...shuf(R8).slice(0,4).map(i=>makeU(l,u,'w',i,h?'hear':'ctx'))];
 return shuf([...shuf(R8).slice(0,5).map(i=>makeU(l,u,'w',i,'ctx')),...shuf(R8).slice(0,3).map(i=>makeU(l,u,'w',i,'en')),...R5.map(i=>makeU(l,u,'c',i))]);
}

/* ===== حالة اللعب ===== */
let G=null,W=0,H=0,D=1,lane=1,px=1,T=0,off=0,parts=[],props=[],shake=0,paused=false,worldL=LV[S.lv]||'A1';
const cv=$('cv'),c=cv.getContext('2d');
function size(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D}
addEventListener('resize',size);size();
for(let i=0;i<14;i++)props.push({z:1+i*2.2,d:i%2?1:-1,k:i%3,o:1.7+(i*7%5)*.34});
const V=5.5;
function start(l,s,mode='stage',u,ready){
 if(mode==='unit'&&s===0)return lesson(l,u);
 if(mode==='unit'&&s===4&&!ready)return dialogue(l,u);
 audio();if(SY&&S.voice)try{SY.speak(new SpeechSynthesisUtterance(''))}catch{}
 const q=mode==='stage'?build(LV[l],4):mode==='unit'?build(LV[l],s,u):mode==='review'?shuf(due().slice(0,15)).map(fromKey):[];
 worldL=LV[l];lane=1;px=1;parts=[];paused=false;
 G={mode:'run',type:mode,l,s,u,q,i:-1,total:q.length,hearts:3,score:0,combo:0,maxc:0,ok:0,all:0,coins:0,bad:[],items:[],boss:mode==='stage'&&s===4?10:0,el:l,run:0,slip:0,rush:0};
 $('home').hidden=true;$('modal').hidden=true;$('hud').hidden=false;$('bossbar').hidden=!G.boss;$('prog').style.visibility=mode==='endless'?'hidden':'';$('hint').hidden=S.xp>0;
 $('bossbar').firstElementChild.style.width='100%';hearts();hud();next();
}
const hearts=()=>$('hearts').innerHTML=[1,2,3].map(i=>ico(HEART,i<=G.hearts?'':'off')).join('');
function next(){
 G.i++;
 if(G.type==='endless'){const l=LV[G.el],k=['words','cloze','err','uw','uc'][rnd(5)];G.q.push(k==='uw'?randU(l,'w',rnd(2)?'ctx':'en'):k==='uc'?randU(l,'c'):make(l,k,pick(l,k,1)[0]));worldL=l}
 if(G.i>=G.q.length||(G.type==='stage'&&G.s===4&&G.boss<=0))return finish(true);
 const q=G.cur=G.q[G.i];G.fifth=(G.fifth||0)+1;
 if(!q.fast&&G.fifth%4===0&&!G.rush){G.rush=1;G.i--;if(G.type==='endless')G.q.pop();return rush()}
 G.rush=0;G.items=[];
 const n=(q.html.replace(/<[^>]+>/g,' ')+' '+q.opts.join(' ')).split(/\s+/).length;
 let t=(q.fast?3.4:q.k==='words'||q.k==='listen'?4.2:(q.k==='read'?5.2:4.2)+n*.27)*[1.350,1,.78][S.pace]*(1-Math.min(G.combo,10)*.022);
 G.T=t;G.z=1+V*t;G.dash=false;G.res=null;
 $('qk').textContent=q.kind;$('qt').innerHTML=q.html;$('qt').dir=q.ar?'rtl':'ltr';$('qt').hidden=!q.html;$('say').hidden=!q.hear;$('q').style.visibility='';
 $('prog').firstElementChild.style.width=G.i/G.q.length*100+'%';
 if(q.hear)setTimeout(()=>{if(G&&G.cur===q)say(q.hear)},250);
}
function rush(){G.cur=null;$('q').style.visibility='hidden';let p=rnd(3);G.items=[];
 for(let i=0;i<5;i++){const z=9+i*4.2;const r=(p+1+rnd(2))%3;for(let j=0;j<3;j++)G.items.push({z:z+j*.9,l:p,k:i===4&&j===2&&G.hearts<3?'heart':'coin'});G.items.push({z:z+1,l:r,k:'rock'});p=Math.max(0,Math.min(2,p+(rnd(2)?1:-1)))}}
function pop(t){const e=$('pop');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
function burst(x,y,col,n=18){if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=90+Math.random()*330;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,t:0,l:.5+Math.random()*.5,c:col[i%col.length],r:3+Math.random()*7,q:Math.random()*6})}}
function resolve(){
 const q=G.cur,ok=lane===q.a,g=geo();G.res={ok,p:lane};G.all++;
 const x=g.x(lane,1),y=g.y(1)-g.L*.9;
 if(ok){G.ok++;G.combo++;G.maxc=Math.max(G.maxc,G.combo);G.run++;
  const m=mult(),b=G.left>.35&&G.dash?Math.round(G.left*10):0;G.score+=10*m+b;G.coins+=m;S.coins+=m;S.xp+=10;
  if(q.key){if(q.key[0]==='u'){if(q.k!=='read')srs(q.key,true)}else{S.seen[q.l+q.k+q.i]=(S.seen[q.l+q.k+q.i]||0)+1;if(S.miss[q.key]&&--S.miss[q.key]<=0)delete S.miss[q.key]}}
  sfx('ok',G.combo);burst(x,y,['#ffc93c','#fff','#1fd1a0']);
  pop(G.combo===5?'نار!':G.combo===10?'أسطوري!':b?'سريع! +'+(10*m+b):'+'+10*m);
  if(G.boss&&G.type==='stage'){G.boss--;G.hurt=.5;setTimeout(()=>sfx('hit'),120);$('bossbar').firstElementChild.style.width=G.boss*10+'%'}
  if(S.voice&&!q.hear&&(!q.fast||q.last))say(q.full,1);
  if(G.type==='endless'&&G.run>=5&&G.el<4){G.el++;G.run=0;pop('صعدت '+LV[G.el]+'!');sfx('win')}
  if(S.xp>=30)$('hint').hidden=true;
  G.wait=.35;
 }else{
  G.hearts--;G.combo=0;G.run=0;hearts();sfx('no');shake=calm?0:.4;burst(x,y,['#e8304a','#2a1433'],12);
  if(q.key){if(q.key[0]!=='u')S.miss[q.key]=2;else if(q.k!=='read')srs(q.key,false);const test=G.type==='unit'&&G.s===5;if(G.type!=='endless'&&!q.again&&!test)G.q.splice(Math.min(G.q.length,G.i+4),0,{...remake(q),again:1})}
  if(!G.bad.some(b=>b.full===q.full))G.bad.push(q);
  if(G.type==='endless'&&G.el>G.l&&++G.slip>=2){G.el--;G.slip=0}
  G.mode='explain';explain(q,q.opts[lane]);
 }
 save();hud();
}
const mult=()=>G.combo>=10?4:G.combo>=6?3:G.combo>=3?2:1;
function hud(){$('score').textContent=G.score;const m=mult();$('combo').hidden=G.combo<2;$('combo').textContent=G.combo+' ورا بعض'+(m>1?'، ×'+m:'')}
function card(h){$('card').innerHTML=h;$('modal').hidden=false;$('card').scrollTop=0;$('card').querySelector('.go')?.focus({preventScroll:true})}
function explain(q,you){
 card(`<h2>${['قريبة!','بسيطة، تتعلمها الآن','ولا يهمك'][rnd(3)]}</h2><p class="you">اخترت: <bdi>${esc(you)}</bdi></p><div class="ans"><div class="en">${esc(q.full)}</div><p>${q.k==='order'?'الكلمة الصحيحة هنا: <bdi>'+esc(q.opts[q.a])+'</bdi><br>':q.k==='err'?'الغلط كان في: <bdi>'+esc(q.opts[q.a])+'</bdi><br>':''}${esc(q.exp)}</p></div>
 ${canSay()?'<button class="alt" id="hearit" style="width:100%">اسمع النطق</button>':''}<button class="go" id="cont">${G.hearts>0?'كمّل الركض':'شوف نتيجتك'}</button>`);
 if($('hearit'))$('hearit').onclick=()=>say(q.full,.85);
 $('cont').onclick=()=>{$('modal').hidden=true;if(G.hearts<=0)finish(false);else{G.mode='run';next()}};
 if(S.voice)say(q.full,.88);
}
function daily(){const t=today();if(S.last===t)return;const y=new Date;y.setDate(y.getDate()-1);S.streak=S.last===today(y)?S.streak+1:1;S.last=t}
function finish(win){
 const g=G;g.mode='end';$('hud').hidden=true;$('hint').hidden=true;daily();
 const acc=g.all?g.ok/g.all:0;let n=0,extra='',nxt=null,lab='',title=win?'خلصتها!':'خلصت القلوب';
 const stars3=()=>acc>=.9?3:acc>=.75?2:1;
 if(g.type==='stage'){win=g.boss<=0;
  if(win){n=stars3();const was=g.l<4&&open(g.l+1);S.stars[LV[g.l]+4]=Math.max(n,st(LV[g.l],4));S.coins+=n*20;g.coins+=n*20;title='هزمت الغول!';
   if(g.l<4){S.lv=g.l+1;const nu=S.un[g.l+1]||0;nxt=[g.l+1,0,'unit',nu];lab='ادخل '+LV[g.l+1];extra=was?'':`انفتح لك مستوى ${LV[g.l+1]}: ${WORLDS[LV[g.l+1]].name}`}else extra='خلصت منهج اللعبة كامل! حافظ على المراجعة اليومية'}
  else{title='الغول نجا هالمرة';extra='ذاكر وحدات المستوى وارجع له أقوى'}
 }
 if(g.type==='unit'){
  if(win){n=stars3();const k=ukey(g.l,g.u,g.s);S.stars[k]=Math.max(n,S.stars[k]||0);S.coins+=n*10;g.coins+=n*10;
   if(g.s<5){nxt=[g.l,g.s+1,'unit',g.u];lab='التالي: '+STEPS[g.s+1][0]}
   else{title='نجحت في الوحدة!';extra='صرت تقدر: '+UNITS[LV[g.l]][g.u].goal;if(g.u<5){S.un[g.l]=g.u+1;nxt=[g.l,0,'unit',g.u+1];lab='الوحدة '+(g.u+2)}else{nxt=[g.l,4,'stage'];lab='واجه الزعيم'}}}
  else{title=g.s===5?'باقي لك شوي':title;extra=g.s===5?'راجع الدرس وأعد الاختبار، ثلاث غلطات توقفه':'';nxt=[g.l,0,'unit',g.u];lab='راجع الدرس'}
 }
 if(g.type==='endless'){title='نهاية التحدي';if(g.score>S.best){S.best=g.score;extra='رقم قياسي جديد!'}else extra='أفضل نتيجة لك: '+S.best;win=true}
 if(g.type==='review'){const d=due().length;extra=d?'باقي '+d+' للمراجعة اليوم':'خلصت مراجعة اليوم، ارجع بكرة'}
 save();sfx(win?'win':'no');
 card(`<h2>${title}</h2>${extra?`<p>${extra}</p>`:''}${g.type==='stage'||g.type==='unit'?`<div class="big">${stars(n)}</div>`:''}<div class="nums"><div><b>${Math.round(acc*100)}%</b><span>الدقة</span></div><div><b>${g.maxc}</b><span>أطول سلسلة</span></div><div><b>${g.coins}</b><span>عملات</span></div></div>
 ${g.bad.length?`<h2 style="font-size:22px">راجعها بسرعة</h2>${g.bad.map(q=>`<div class="miss"><div class="en">${esc(q.full)}</div><p>${esc(q.exp)}</p></div>`).join('')}`:''}
 <button class="go" id="fw">${nxt?lab:'العب مرة ثانية'}</button><div class="duo two"><button class="alt" id="again">أعد المرحلة</button><button class="alt" id="hm">الرئيسية</button></div>`);
 const re=()=>g.type==='review'&&!due().length?home():start(g.l,g.s,g.type,g.u);
 $('fw').onclick=()=>nxt?start(...nxt):re();$('again').onclick=re;$('hm').onclick=home;
}

/* ===== الرئيسية ===== */
function home(){
 G=null;$('hud').hidden=true;$('hint').hidden=true;$('modal').hidden=true;$('home').hidden=false;try{SY?.cancel()}catch{}
 if(!open(S.lv))S.lv=0;const l=S.lv,L=LV[l];worldL=L;lane=1;
 const y=new Date;y.setDate(y.getDate()-1);const live=S.last===today()||S.last===today(y);
 $('stStreak').innerHTML=ico(FIRE)+(live?S.streak:0)+'<small>يوم</small>';$('stCoins').innerHTML=ico(COIN)+S.coins;
 $('snd').innerHTML=ico('M4 7h9M18 7h2M4 17h2M11 17h9M15.5 4.500a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM8.5 14.500a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z');$('snd').setAttribute('aria-label','الإعدادات');
 let un=S.un[l]??[0,1,2,3,4,5].find(u=>!done(l,u))??5;if(un<6&&!unitOpen(l,un))un=0;
 const boss=un===6,U=UNITS[L][un],cur=boss?0:([0,1,2,3,4,5].find(s=>!us(l,un,s))??5),dn=due().length;
 $('sheet').innerHTML=`<div id="lv" dir="ltr">${LV.map((x,i)=>`<button data-l="${i}" class="${i===l?'on':''}" ${open(i)?'':'disabled aria-label="'+x+' مقفل"'}>${x}${open(i)?'':ico(LOCK)}</button>`).join('')}</div>
 <div id="un">${[0,1,2,3,4,5].map(u=>`<button data-u="${u}" class="${u===un?'on':''} ${done(l,u)?'ok':''}" aria-label="الوحدة ${u+1}" ${unitOpen(l,u)?'':'disabled'}>${done(l,u)?ico(CHECK):unitOpen(l,u)?u+1:ico(LOCK)}</button>`).join('')}<button data-u="6" class="bs ${boss?'on':''}" aria-label="الزعيم">${ico(SKULL)}</button></div>
 ${boss?`<h2>غول ${WORLDS[L].name}</h2><p>أسئلة من وحدات ${L} كلها. لو مستواك أعلى من هنا، اهزمه وتعدّى المستوى مباشرة.</p><div class="stars bg">${stars(st(L,4))}</div>`:
 `<h2>${U.t}</h2><p>بعدها تقدر: ${U.goal}</p><div id="st">${STEPS.map((s,i)=>`<button data-s="${i}" class="${i===5?'boss':''} ${i===cur?'cur':''}"><span class="n">${ico(s[1])}</span>${s[0]}<span class="stars">${stars(us(l,un,i))}</span></button>`).join('')}</div>`}
 <div class="main"><button class="go" id="play">${boss?'واجه الزعيم':cur===0?'ابدأ الدرس':'كمّل: '+STEPS[cur][0]}</button><button class="go y" id="rev" ${dn?'':'disabled'}>مراجعة ${dn}</button></div>
 <div class="duo"><button class="alt" id="end">تحدي لا نهائي</button><button class="alt" id="prg">تقدمي</button><button class="alt" id="shop">الشخصيات</button></div>`;
 $('play').onclick=()=>boss?start(l,4):start(l,cur,'unit',un);$('end').onclick=()=>start(l,0,'endless');$('rev').onclick=()=>start(l,0,'review');$('shop').onclick=shop;$('prg').onclick=progress;
 $('sheet').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{S.lv=+b.dataset.l;save();home()});
 $('sheet').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{S.un[l]=+b.dataset.u;save();home()});
 $('sheet').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>start(l,+b.dataset.s,'unit',un));
}
/* ===== الدرس والمحادثة ===== */
const mark=t=>esc(t).replace(/\*(.+?)\*/,'<mark>$1</mark>');
function lesson(l,u,i=0){
 audio();G=null;worldL=LV[l];$('home').hidden=false;$('hud').hidden=true;const U=UNITS[LV[l]][u],n=U.w.length,r=U.w[i];
 const nav=`<div class="nav">${i?'<button class="alt" id="bk">السابق</button>':'<button class="alt" id="bk">خروج</button>'}<button class="go" id="nx">${i<n?'التالي':'فهمتها، نتدرب'}</button></div>`,bar=`<div class="bar lb"><i style="width:${(i+1)/(n+1)*100}%"></i></div>`;
 if(i<n)card(`${bar}<p>كلمة ${i+1} من ${n}</p><div class="wd" dir="ltr">${esc(r[0])}</div><div class="mean">${esc(r[1])}</div><div class="ans"><div class="en">${mark(r[2])}</div></div>${canSay()?'<button class="alt wide" id="hr">اسمعها مرة ثانية</button>':''}${nav}`);
 else card(`${bar}<h2>${esc(U.g[0])}</h2><p class="ex">${esc(U.g[1])}</p>${U.x.map((x,j)=>`<button class="ans xs" data-x="${j}"><span class="en">${esc(x[0])}</span><span>${esc(x[1])}</span></button>`).join('')}${nav}`);
 const sp=()=>say(bare(r[0])+'. '+r[2].replace(/\*/g,''),.85);
 if(i<n){if(S.voice)sp();if($('hr'))$('hr').onclick=sp}
 $('card').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>say(U.x[b.dataset.x][0],.85));
 $('bk').onclick=()=>i?lesson(l,u,i-1):home();
 $('nx').onclick=()=>{if(i<n)return lesson(l,u,i+1);if(!us(l,u,0)){S.xp+=20;S.coins+=10}S.stars[ukey(l,u,0)]=3;daily();save();start(l,1,'unit',u)};
}
function dialogue(l,u){
 audio();G=null;worldL=LV[l];$('home').hidden=false;$('hud').hidden=true;const U=UNITS[LV[l]][u],L=U.r.map(s=>{const i=s.indexOf(': ');return[s.slice(0,i),s.slice(i+2)]}),mail=L.every(x=>x[0]===L[0][0]);
 card(`<h2>${U.t}</h2><p>اقرأ وافهم، بعدها ثلاثة أسئلة وأنت تركض والنص مخفي.</p><div class="chat" dir="ltr">${L.map(x=>`<div class="${!mail&&x[0]!==L[0][0]?'me':''}">${mail?'':`<small>${esc(x[0])}</small>`}${esc(x[1])}</div>`).join('')}</div>${canSay()?'<button class="alt wide" id="hr">اسمع المحادثة</button>':''}<div class="nav"><button class="alt" id="bk">خروج</button><button class="go" id="nx">فهمتها، اركض</button></div>`);
 if($('hr'))$('hr').onclick=()=>say(L.map(x=>x[1]).join(' ... '),.88);
 $('bk').onclick=home;$('nx').onclick=()=>{try{SY?.cancel()}catch{}start(l,4,'unit',u,1)};
}
function progress(){
 const K=Object.keys(S.box),W=K.filter(k=>k.split(':')[3]==='w'),mas=W.filter(k=>S.box[k][0]>=3).length,Gm=K.filter(k=>k.split(':')[3]==='c'&&S.box[k][0]>=1).length;
 card(`<h2>تقدمي</h2><div class="nums"><div><b>${W.filter(k=>S.box[k][0]>=1).length}</b><span>كلمة تعلمتها</span></div><div><b>${mas}</b><span>كلمة ثبتت</span></div><div><b>${Gm}</b><span>جملة قواعد</span></div></div><p>الكلمة تثبت إذا جاوبتها صح في مراجعات على أيام متباعدة.</p>
 ${LV.map((x,l)=>{const d=[0,1,2,3,4,5].filter(u=>done(l,u)).length;return`<div class="lvp"><b>${x}</b><div class="bar"><i style="width:${d/6*100}%"></i></div><span>${d} من 6${st(x,4)?'، هزمت الزعيم':''}</span></div>`}).join('')}<button class="go" id="cl">تمام</button>`);$('cl').onclick=home;
}
function shop(){
 card(`<h2>الشخصيات</h2><p>عندك ${S.coins} عملة</p><div class="shop">${SKINS.map((k,i)=>`<button data-i="${i}" class="${S.skin===k.id?'on':''}"><canvas width="168" height="184"></canvas>${k.n}<small>${S.skin===k.id?'تلعب فيها':S.skins.includes(k.id)?'اختَر':S.coins>=k.c?'افتح بـ '+k.c:'تحتاج '+k.c}</small></button>`).join('')}</div><button class="go" id="cl">تمام</button>`);
 $('card').querySelectorAll('[data-i]').forEach(b=>{const k=SKINS[b.dataset.i];fox(b.firstElementChild.getContext('2d'),84,172,118,.2,k);b.onclick=()=>{if(!S.skins.includes(k.id)){if(S.coins<k.c)return;S.coins-=k.c;S.skins.push(k.id);audio();sfx('win')}S.skin=k.id;save();shop()}});
 $('cl').onclick=home;
}
function settings(){
 const o=(k,t,a)=>`<div class="opt"><span>${t}</span><div>${a.map((x,i)=>`<button class="alt ${S[k]===x[0]?'on':''}" data-k="${k}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>`,oo=[[1,'شغال'],[0,'طافي']];
 card(`<h2>الإعدادات</h2>${o('pace','السرعة',[[0,'هادية'],[1,'عادية'],[2,'مجنونة']])}${o('snd','المؤثرات',oo)}${o('mus','الموسيقى',oo)}${o('voice','نطق الجمل',oo)}${canSay()?'':'<p>متصفحك ما فيه صوت إنجليزي، فمرحلة الاستماع تتحول لمفردات.</p>'}<button class="go" id="cl">تمام</button>`);
 $('card').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{S[b.dataset.k]=+b.dataset.v;save();settings()});$('cl').onclick=home;
}
$('snd').onclick=settings;
function pause(){if(!G||G.mode!=='run'||paused)return;paused=true;try{SY?.cancel()}catch{}
 card(`<h2>استراحة</h2><p>خذ راحتك، السؤال ينتظرك.</p><button class="go" id="rs">كمّل</button><div class="duo two"><button class="alt" id="again">من البداية</button><button class="alt" id="hm">الرئيسية</button></div>`);
 const g=G;$('rs').onclick=()=>{$('modal').hidden=true;paused=false};$('again').onclick=()=>start(g.l,g.s,g.type,g.u);$('hm').onclick=()=>{paused=false;home()}}
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('say').onclick=()=>G?.cur?.hear&&say(G.cur.hear,.75);

/* ===== التحكم ===== */
const playing=()=>G&&G.mode==='run'&&!paused;
function move(d){if(!playing())return;const n=Math.max(0,Math.min(2,lane+d));if(n!==lane){lane=n;sfx('lane')}}
function dash(){if(playing()&&G.cur&&!G.res&&!G.dash){G.dash=true;sfx('dash')}}
addEventListener('keydown',e=>{if(!playing())return;const k=e.key;if(k==='ArrowLeft'||k==='a')move(-1);else if(k==='ArrowRight'||k==='d')move(1);else if(k==='ArrowUp'||k==='w'||k===' ')dash();else if(k==='Escape')return pause();else if(k==='r')return $('say').click();else return;e.preventDefault()});
let P=null;
cv.addEventListener('pointerdown',e=>{P={x:e.clientX,y:e.clientY,m:0};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!P)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)){move(Math.sign(dx));P={x:e.clientX,y:e.clientY,m:1}}else if(dy<-44&&Math.abs(dy)>Math.abs(dx)){dash();P={x:e.clientX,y:e.clientY,m:1}}});
cv.addEventListener('pointerup',e=>{if(P&&!P.m&&playing()){const g=geo(),l=Math.max(0,Math.min(2,Math.round((e.clientX-W/2)/g.L)+1));if(l!==lane){lane=l;sfx('lane')}else if(e.clientY<H*.62)dash()}P=null});
cv.addEventListener('pointercancel',()=>P=null);

/* ===== الرسم ===== */
let hz=.3,py=.52;
function geo(){const h=H*hz,p=H*py,L=Math.min(W*.31,H*.21,230);return{h,p,L,y:z=>h+(p-h)/z,x:(l,z)=>W/2+(l-1)*L/z}}
function fit(t,w,m){const rtl=/[؀-ۿ]/.test(t);c.direction=rtl?'rtl':'ltr';let f=m,ls;for(;;){c.font=`700 ${f}px "Readex Pro",Tahoma,sans-serif`;ls=[''];for(const x of t.split(' ')){const n=(ls.at(-1)+' '+x).trim();if(c.measureText(n).width>w&&ls.at(-1))ls.push(x);else ls[ls.length-1]=n}
 if(f<=11||((ls.length<=2||f<=15&&ls.length<=3)&&ls.every(s=>c.measureText(s).width<=w)))return{f,ls};f--}}
function board(g,l,z,t,state){
 const min=Math.min(W*.27,H*.2,150),w=Math.max(g.L*.94/z,min),x=W/2+(l-1)*Math.max(g.L/z,min*1.070),yb=g.y(z),h=w*.56,lift=Math.max(g.L*1.28/z,12),k=w/110;
 const y=yb-lift-h,W0=WORLDS[worldL];
 if(z<3){c.fillStyle='#2a1433';c.fillRect(x-w*.42,y+h-2,5*k,lift);c.fillRect(x+w*.42-5*k,y+h-2,5*k,lift)}
 c.fillStyle='#2a1433';c.beginPath();c.roundRect(x-w/2,y,w,h+5*k,10*k);c.fill();
 c.fillStyle=state||'#fff';c.beginPath();c.roundRect(x-w/2+3*k,y+3*k,w-6*k,h-6*k,8*k);c.fill();
 const r=fit(t,w-16*k,Math.round(21*k));c.fillStyle='#2a1433';c.textAlign='center';c.textBaseline='middle';r.ls.forEach((s,i)=>c.fillText(s,x,y+h/2+(i-(r.ls.length-1)/2)*r.f*1.150+1));
}
function backdrop(g){
 const w=WORLDS[worldL],a=c.createLinearGradient(0,0,0,g.h);a.addColorStop(0,w.sky[0]);a.addColorStop(1,w.sky[1]);c.fillStyle=a;c.fillRect(-20,-20,W+40,g.h+22);
 const R=Math.min(W,H)*.13;ell(c,W*.8,g.h*.62,R*1.5,R*1.5,w.sun+'33');ell(c,W*.8,g.h*.62,R,R,w.sun);
 if(worldL==='C1'){for(let i=0;i<50;i++)ell(c,(i*137)%W,(i*71)%g.h,1+i%3*.6,1+i%3*.6,'#ffffffb0');c.strokeStyle='#ffd9ec';c.lineWidth=5;c.beginPath();c.ellipse(W*.8,g.h*.62,R*1.7,R*.4,-.3,0,TAU);c.stroke()}
 else if(worldL!=='A2')for(let i=0;i<4;i++){const x=((i*W*.37+T*7)%(W+240))-120,y=g.h*(.14+i*.13);ell(c,x,y,54,13,'#ffffffa0');ell(c,x-12,y-10,26,16,'#ffffffa0')}
 c.fillStyle=w.far;c.beginPath();c.moveTo(0,g.h+2);
 if(worldL==='A2'){for(let i=0,x=0;x<W;i++){const q=26+i*37%34,h=g.h*(.14+(i*53%9)*.03);c.lineTo(x,g.h-h);c.lineTo(x+q,g.h-h);x+=q}c.lineTo(W,g.h+2);c.fill();
  /* برج المملكة */ c.fillStyle='#8c4a86';const x=W*.2,h=g.h*.58,q=22;c.beginPath();c.moveTo(x-q,g.h);c.lineTo(x-q*.9,g.h-h);c.quadraticCurveTo(x,g.h-h*.42,x+q*.9,g.h-h);c.lineTo(x+q,g.h);c.fill();c.fillRect(x-q*.88,g.h-h*.93,q*1.760,5)}
 else if(worldL==='B2'){for(let i=0;i<=8;i++)c.lineTo(W*i/8,g.h-(i%2?g.h*(.26+i%3*.1):g.h*.08));c.lineTo(W,g.h+2);c.fill();for(let i=1;i<8;i+=2){const x=W*i/8,q=g.h*(.26+i%3*.1);poly(c,'#fff',[[x,g.h-q],[x-W*.045,g.h-q*.68],[x-W*.01,g.h-q*.74],[x+W*.012,g.h-q*.62],[x+W*.045,g.h-q*.7]])}}
 else if(worldL!=='B1'){for(let i=0;i<=W+20;i+=20)c.lineTo(i,g.h-g.h*.09-Math.sin(i*.013+1)*g.h*.055-Math.sin(i*.031)*g.h*.02);c.lineTo(W,g.h+2);c.fill()}
 c.fillStyle=w.near;c.fillRect(-20,g.h,W+40,H-g.h+20);
 c.fillStyle=w.far;if(worldL==='B1')c.fillRect(-20,g.h,W+40,H*.02);
 /* خطوط الأرض والطريق */
 const e=1.620*g.L,zN=(g.p-g.h)/(H-g.h+30),q=(z)=>g.y(z);
 poly(c,'#0000001f',[[W/2-3,g.h],[W/2-e*1.080/zN,H+30],[W/2+e*1.080/zN,H+30],[W/2+3,g.h]]);
 poly(c,w.road,[[W/2-2,g.h],[W/2-e/zN,H+30],[W/2+e/zN,H+30],[W/2+2,g.h]]);
 for(let i=0;i<16;i++){const z=zN+i*2-(off%2),y1=q(Math.max(z,zN)),y2=q(Math.max(z+1,zN));if(z+1<zN)continue;const a1=e/Math.max(z,zN),a2=e/Math.max(z+1,zN);poly(c,w.alt,[[W/2-a1,y1],[W/2+a1,y1],[W/2+a2,y2],[W/2-a2,y2]])}
 for(const d of[-1.5,-.5,.5,1.5]){const t=d*d>1?5:2.5;poly(c,w.line,[[W/2,g.h],[W/2+(d*g.L-t)/zN,H+30],[W/2+(d*g.L+t)/zN,H+30]])}
}
function item(g,o){const x=g.x(o.l,o.z),y=g.y(o.z),s=g.L/o.z;if(o.k==='rock')prop(c,worldL==='B2'?'snowman':worldL==='C1'?'crystal':'rock',x,y,s*.62);
 else if(o.k==='coin'){const w=Math.abs(Math.cos(T*4+o.z))*.13+.04;ell(c,x,y,s*.13,s*.03,'#0002');ell(c,x,y-s*.3,s*w,s*.17,'#d99a00');ell(c,x,y-s*.3,s*w*.72,s*.12,'#ffd84f')}
 else{c.save();c.translate(x,y-s*.35);c.scale(s/50,s/50);c.fillStyle='#e8304a';c.strokeStyle='#fff';c.lineWidth=2;const p=new Path2D(HEART);c.translate(-12,-12);c.fill(p);c.stroke(p);c.restore()}}
let last=0;
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(W!==innerWidth||H!==innerHeight)size();
 const play=G&&!paused,run=play&&G.mode==='run';
 const th=G?(W>H?.47:.43):(H<700?.24:.28),tp=G?.85:Math.min(.4,th+.13);hz+=(th-hz)*Math.min(1,dt*7);py+=(tp-py)*Math.min(1,dt*7);
 if(!paused)T+=dt;const sp=paused?0:G?(run?(G.dash?V*4:V):.6):2.4;off+=sp*dt;px+=(lane-px)*Math.min(1,dt*14);
 const g=geo();
 if(run){music();
  if(G.cur&&!G.res){G.z-=sp*dt;G.left=(G.z-1)/(V*G.T);if(G.dash&&!G.dl)G.dl=G.left;$('time').firstElementChild.style.width=Math.max(0,G.left*100)+'%';if(G.z<=1.120){G.left=G.dl||0;G.dl=0;resolve()}}
  else if(G.res){G.z-=sp*dt;G.dash=false;if((G.wait-=dt)<=0)next()}
  else{for(const o of G.items){o.z-=sp*dt;if(!o.x&&o.z<1.150&&o.z>.7&&o.l===lane){o.x=1;const x=g.x(lane,1),y=g.p-g.L*.4;
    if(o.k==='coin'){G.coins++;S.coins++;sfx('coin');burst(x,y,['#ffd84f'],5)}else if(o.k==='heart'){G.hearts=Math.min(3,G.hearts+1);hearts();sfx('win');pop('قلب!')}else{sfx('hit');shake=calm?0:.3;G.combo=0;hud();pop('انتبه!')}}}
   G.items=G.items.filter(o=>o.z>.6&&!(o.x&&o.k!=='rock'));if(!G.items.length)next()}}
 if(G)G.hurt=Math.max(0,(G.hurt||0)-dt);
 for(const p of props){p.z-=sp*dt;if(p.z<.55){p.z+=30.8;p.k=rnd(3);p.o=1.750+Math.random()*1.6}}
 /* رسم */
 c.setTransform(D,0,0,D,0,0);c.save();if(shake>0){shake-=dt;c.translate((Math.random()-.5)*14*shake*2,(Math.random()-.5)*14*shake*2)}
 backdrop(g);
 if(G&&G.boss>0){c.save();c.beginPath();c.rect(-20,0,W+40,g.h);c.clip();ghoul(c,W/2,g.h-Math.min(W,H)*.045,Math.min(W*.2,H*.12),T,G.hurt>0,lane-1,[['#7a3fc0','#5a2797'],['#1fae8f','#13826b'],['#e8553f','#b23626'],['#7a3fc0','#5a2797'],['#1fae8f','#13826b']][G.l]);c.restore()}
 const ob=props.map(p=>[p.z,()=>{const x=W/2+p.d*p.o*g.L*1.250/p.z;if(x>-200&&x<W+200)prop(c,WORLDS[worldL].prop[p.k],x,g.y(p.z),g.L*1.150/p.z)}]);
 const sk=SKINS.find(k=>k.id===S.skin)||SKINS[0];
 ob.push([1,()=>{const x=g.x(px,1),s=G?g.L*.8:Math.min(H*.17,150);if(G&&(G.combo>=5||G.dash))for(let i=1;i<6;i++){c.globalAlpha=.34-i*.05;ell(c,x+Math.sin(T*16+i)*6,g.p+i*s*.13-s*.2,s*(.33-i*.035),s*.2,i%2?'#ffc93c':'#ff6a3d')}c.globalAlpha=1;fox(c,x,g.p,s,paused||(G&&G.mode!=='run')?0:T,sk,(lane-px)*.35)}]);
 if(G){for(const o of G.items)if(!o.x||o.k==='rock')ob.push([o.z,()=>item(g,o)]);
  if(G.cur&&G.z>.6&&(G.mode==='run'||G.mode==='explain'))ob.push([G.z,()=>{for(let i=0;i<3;i++){if(G.res&&G.res.ok&&i===G.res.p)continue;board(g,i,G.z,G.cur.opts[i],G.res?(i===G.cur.a?'#8df0cd':i===G.res.p?'#ff9aa6':0):i===lane?'#ffe28a':0)}}])}
 ob.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
 parts=parts.filter(p=>(p.t+=dt)<p.l);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=760*dt;c.save();c.translate(p.x,p.y);c.rotate(p.q+p.t*8);c.globalAlpha=1-p.t/p.l;c.fillStyle=p.c;c.fillRect(-p.r/2,-p.r/2,p.r,p.r);c.restore()}
 c.restore();
}
home();requestAnimationFrame(frame);
/* للاختبار الآلي فقط */
window.__t={home,due,g:()=>G,go:n=>lane=n,start,S,make,DB};
}
