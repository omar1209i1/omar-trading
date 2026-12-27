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
console.log(n,'items,',bad,'bad');process.exit(bad?1:0);
