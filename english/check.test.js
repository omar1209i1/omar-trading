// node english/check.test.js : يفحص سلامة البنك
const B=require('./data.js');let bad=0,n=0;const f=(...a)=>{bad++;console.log(...a)};
for(const [l,b] of Object.entries(B)){
 const R=k=>b[k].split('\n').map(s=>s.split('|'));
 const en=new Set,ar=new Set;
 for(const r of R('words')){n++;if(r.length!==2||en.has(r[0])||ar.has(r[1]))f(l,'word',r);en.add(r[0]);ar.add(r[1])}
 for(const r of R('cloze')){n++;if(r.length!==5||r[0].split('___').length!==2||new Set(r.slice(1,4)).size!==3)f(l,'cloze',r)}
 for(const r of R('err')){n++;if(r.length!==6||!/^[123]$/.test(r[3]))f(l,'err',r)}
 for(const r of R('order')){n++;if(r.length!==2||r[0].split(' ').length<4)f(l,'order',r)}
 for(const r of R('listen')){n++;if(new Set(r).size!==3)f(l,'listen',r)}
}
const U=require('./units.js');
for(const [l,us] of Object.entries(U)){if(us.length!==6)f(l,'units',us.length);us.forEach((u,i)=>{const id=l+i+' '+u.t;
 if(u.w.length!==8||u.c.length!==5||u.o.length!==2||u.q.length!==3||u.r.length<4||!u.g||u.g.length!==2||u.x.length<2||!u.goal)f(id,'counts');
 const sp=u.w.map(r=>(r[2]||'').match(/\*(.+?)\*/)?.[1]);if(new Set(sp).size!==8||sp.includes(undefined)||new Set(u.w.map(r=>r[1])).size!==8||u.w.some(r=>r.length!==3))f(id,'words',sp);
 u.w.forEach((r,j)=>{if(sp[j]&&!r[0].toLowerCase().includes(sp[j].toLowerCase()))f(id,'span',r)});
 for(const r of u.c)if(r.length!==5||r[0].split('___').length!==2||new Set(r.slice(1,4)).size!==3)f(id,'c',r);
 for(const r of u.o)if(r.length!==2||r[0].split(' ').length<4)f(id,'o',r);
 for(const r of u.q)if(r.length!==4||new Set(r.slice(1)).size!==3)f(id,'q',r);
 for(const r of u.x)if(r.length!==2)f(id,'x',r);n+=8+5+2+3})}
const {STORIES:Z,TERMS:X}=require('./stories.js');
for(const s of Z){if(!B[s.lv]||s.lines.length<7)f('story',s.t);for(const x of s.lines){n++;if(!x.en||!x.ar||!x.gl||!x.gl.includes(' = ')||/[^\x20-\x7e]/.test(x.en))f('story line',s.t,x)}}
X.forEach(c=>{const sp=c.w.map(r=>(r[2]||'').match(/\*(.+?)\*/)?.[1]);if(c.w.length!==12||new Set(sp).size!==12||sp.includes(undefined)||new Set(c.w.map(r=>r[1])).size!==12)f('terms',c.t,sp);n+=c.w.length});
console.log(n,'items,',bad,'bad');process.exit(bad?1:0);
