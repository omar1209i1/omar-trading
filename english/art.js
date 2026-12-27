/* الرسم: العوالم والثعلب والغول. كل شي مرسوم بالكود. */
const WORLDS = {
 A1:{name:'الصحراء',sky:['#1f9fc4','#ffdf9e'],sun:'#fff3c4',far:'#e59a57',near:'#d97b3a',road:'#fbe0ae',alt:'#f4d197',line:'#b4562a',prop:['cactus','palm','rock']},
 A2:{name:'المدينة',sky:['#3a2068','#ff8a66'],sun:'#ffd27a',far:'#6d3677',near:'#33204f',road:'#584272',alt:'#4e3a68',line:'#ffc93c',prop:['tower','lamp','tower']},
 B1:{name:'البحر',sky:['#0f74c2','#aeeef0'],sun:'#fffbe0',far:'#1693b4',near:'#13a5b5',road:'#eebd7c',alt:'#e2ab66',line:'#94592a',prop:['boat','palm','rock']},
 B2:{name:'الثلج',sky:['#4f9fe0','#eaf6ff'],sun:'#ffffff',far:'#6c8fc4',near:'#f2f7fd',road:'#bcd2ec',alt:'#adc6e5',line:'#33588f',prop:['pine','pine','snowman']},
 C1:{name:'الفضاء',sky:['#0b0a2a','#6a2a90'],sun:'#ffb1d8',far:'#3b1f74',near:'#251553',road:'#43308c',alt:'#392779',line:'#ff5fa2',prop:['crystal','rocket','crystal']}
};
const SKINS=[
 {id:'classic',n:'ثعلوب',c:0,f:'#f58b2e',d:'#cf6714',t:'#fff3de',s:'#1f9fc4'},
 {id:'shmagh',n:'أبو شماغ',c:120,f:'#eda24c',d:'#c77b27',t:'#fff3de',s:'#e8304a',x:'shmagh'},
 {id:'ice',n:'القطبي',c:250,f:'#eaf3fb',d:'#b9cfe4',t:'#ffffff',s:'#2f6fd0'},
 {id:'dj',n:'الليلي',c:450,f:'#5a4a86',d:'#3d3064',t:'#cbbdf0',s:'#ff5fa2',x:'phones'},
 {id:'astro',n:'رائد الفضاء',c:700,f:'#f58b2e',d:'#cf6714',t:'#fff3de',s:'#ffffff',x:'helmet'},
 {id:'gold',n:'الذهبي',c:1200,f:'#ffcf3f',d:'#d99a00',t:'#fffbe0',s:'#2a1433',x:'crown'}
];
const TAU=Math.PI*2;
function ell(c,x,y,a,b,f,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()}
function poly(c,f,p){c.fillStyle=f;c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.fill()}
/* الثعلب من الخلف، القدمين عند (x,y) والطول s */
function fox(c,x,y,s,t,k,lean=0){
 c.save();c.translate(x,y);
 const u=s/100,b=Math.abs(Math.sin(t*11))*7,r=Math.sin(t*11);c.scale(u,u);
 ell(c,0,1,30-b,7,'#0003');
 c.translate(0,-b);c.rotate(lean);
 for(const d of [-1,1]){const l=Math.max(0,r*d)*13;c.fillStyle=k.d;c.beginPath();c.roundRect(d*12-7,-22-l,14,24,7);c.fill();ell(c,d*12,1-l,8,5,'#3b2140')}
 ell(c,0,-34,23,24,k.f);ell(c,9,-32,13,21,k.d+'66');
 for(const d of [-1,1]){c.save();c.translate(d*20,-42);c.rotate(d*-.5+r*d*.55);c.fillStyle=k.d;c.beginPath();c.roundRect(-5,-2,10,21,5);c.fill();c.restore()}
 /* الذيل */
 c.save();c.translate(0,-20);c.rotate(.75+Math.sin(t*7)*.3);
 c.fillStyle=k.d;c.beginPath();c.moveTo(-6,5);c.bezierCurveTo(-30,-10,-24,-48,0,-62);c.bezierCurveTo(27,-46,30,-10,6,5);c.fill();
 c.fillStyle=k.f;c.beginPath();c.moveTo(-4,3);c.bezierCurveTo(-25,-10,-20,-46,0,-58);c.bezierCurveTo(17,-46,18,-10,3,3);c.fill();
 c.fillStyle=k.t;c.beginPath();c.moveTo(-19,-36);c.lineTo(-10,-30);c.lineTo(-3,-37);c.lineTo(5,-30);c.lineTo(12,-37);c.lineTo(21,-33);c.quadraticCurveTo(17,-51,0,-62);c.quadraticCurveTo(-15,-52,-19,-36);c.fill();c.restore();
 /* الوشاح والرأس */
 const w=Math.sin(t*9)*5;
 poly(c,k.s,[[8,-58],[30,-50+w],[33,-39+w],[4,-50]]);
 c.fillStyle=k.s;c.beginPath();c.roundRect(-20,-62,40,11,6);c.fill();
 for(const d of [-1,1]){c.fillStyle=k.d;c.beginPath();c.moveTo(d*5,-88);c.quadraticCurveTo(d*20,-128,d*41,-129);c.quadraticCurveTo(d*46,-100,d*24,-76);c.fill();
  c.fillStyle=k.f;c.beginPath();c.moveTo(d*8,-88);c.quadraticCurveTo(d*21,-121,d*37,-124);c.quadraticCurveTo(d*39,-100,d*23,-78);c.fill()}
 ell(c,0,-78,29,23,k.f);ell(c,-7,-85,15,9,'#ffffff40',-.3);
 for(const d of [-1,1])poly(c,k.t,[[d*24,-82],[d*37,-70],[d*22,-61]]);
 if(k.x==='shmagh'){c.fillStyle='#fff';c.beginPath();c.moveTo(-27,-84);c.quadraticCurveTo(0,-114,27,-84);c.lineTo(31,-50);c.quadraticCurveTo(0,-38,-31,-50);c.fill();
  c.strokeStyle='#e8304a';c.lineWidth=2.2;c.beginPath();for(let i=-2;i<3;i++){c.moveTo(i*8,-92+Math.abs(i)*3);c.lineTo(i*11,-46)}for(let i=0;i<4;i++){c.moveTo(-27,-82+i*10);c.lineTo(27,-82+i*10)}c.stroke();
  c.strokeStyle='#1b1020';c.lineWidth=5;c.beginPath();c.moveTo(-26,-85);c.quadraticCurveTo(0,-102,26,-85);c.stroke()}
 if(k.x==='phones'){c.strokeStyle=k.s;c.lineWidth=6;c.beginPath();c.arc(0,-78,30,Math.PI,TAU);c.stroke();for(const d of[-1,1]){c.fillStyle=k.s;c.beginPath();c.roundRect(d*32-7,-88,14,24,7);c.fill()}}
 if(k.x==='helmet'){ell(c,0,-90,49,46,'#bfe6ff55');c.strokeStyle='#fff';c.lineWidth=4;c.stroke();c.fillStyle='#e6e9f2';c.beginPath();c.roundRect(-17,-58,34,30,8);c.fill();ell(c,-7,-44,4,4,'#e8304a');ell(c,6,-44,4,4,'#1f9fc4')}
 if(k.x==='crown'){poly(c,'#e8304a',[[-17,-95],[-21,-117],[-9,-107],[0,-122],[9,-107],[21,-117],[17,-95]]);ell(c,0,-103,3.5,3.5,'#fff')}
 c.restore();
}
function ghoul(c,x,y,r,t,hurt,look,col){
 c.save();c.translate(x+(hurt?Math.sin(t*70)*r*.09:0),y+Math.sin(t*2.2)*r*.05);c.scale(r/100,r/100);
 for(const d of[-1,1]){c.fillStyle='#fff3de';c.beginPath();c.moveTo(d*42,-70);c.quadraticCurveTo(d*86,-88,d*80,-142);c.quadraticCurveTo(d*112,-86,d*72,-44);c.fill();
  c.save();c.translate(d*92,20);c.rotate(d*(-.4+Math.sin(t*3)*.18));ell(c,d*10,0,34,20,col[1]);c.restore()}
 c.fillStyle=col[0];c.beginPath();c.moveTo(-96,100);for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI;const q=i%2?106:94;c.lineTo(Math.cos(a)*q,Math.sin(a)*q-4)}c.lineTo(96,100);c.fill();
 c.fillStyle=col[1];c.beginPath();c.moveTo(30,-88);c.quadraticCurveTo(108,-50,96,100);c.lineTo(52,100);c.quadraticCurveTo(80,-10,30,-88);c.fill();
 for(const d of[-1,1]){ell(c,d*32,-26,26,hurt?8:29,'#fff');if(!hurt)ell(c,d*32+look*9,-18,11,13,'#2a1433');c.strokeStyle='#2a1433';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(d*58,-66);c.lineTo(d*14,-50);c.stroke()}
 c.fillStyle='#2a1433';c.beginPath();c.moveTo(-48,20);c.quadraticCurveTo(0,hurt?6:34,48,20);c.quadraticCurveTo(34,68,0,68);c.quadraticCurveTo(-34,68,-48,20);c.fill();
 for(const q of[-28,-6,16])poly(c,'#fff',[[q,25],[q+15,25],[q+7,42]]);
 c.restore();
}
function prop(c,k,x,y,s,w){
 c.save();c.translate(x,y);c.scale(s/100,s/100);
 if(k!=='boat')ell(c,8,0,34,6,'#0002');
 if(k==='cactus'){c.lineCap='round';c.lineJoin='round';for(const[p,l,o]of[['#1d7a5a',24,0],['#2fa577',14,-4]]){c.strokeStyle=p;c.lineWidth=l;c.beginPath();c.moveTo(o,-8);c.lineTo(o,-104);c.moveTo(o,-40);c.lineTo(-32+o,-46);c.lineTo(-32+o,-74);c.moveTo(o,-55);c.lineTo(32+o,-60);c.lineTo(32+o,-90);c.stroke()}ell(c,0,-118,8,6,'#ff5c8a')}
 if(k==='palm'){c.strokeStyle='#8a4f28';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(12,-70,2,-130);c.stroke();for(let i=0;i<7;i++){const a=-2.9+i*.44;c.strokeStyle=i%2?'#1d7a5a':'#2fa577';c.lineWidth=12;c.beginPath();c.moveTo(2,-130);c.quadraticCurveTo(2+Math.cos(a)*42,-150+Math.sin(a)*26,2+Math.cos(a)*68,-116+Math.sin(a)*22);c.stroke()}ell(c,-6,-120,8,9,'#c2602a');ell(c,9,-119,8,9,'#a84d1d')}
 if(k==='rock'){poly(c,'#b0623a',[[-44,0],[-34,-34],[-6,-52],[24,-38],[44,0]]);poly(c,'#8d4727',[[-6,-52],[24,-38],[44,0],[10,0]])}
 if(k==='tower'){c.fillStyle='#7a4a9c';c.fillRect(-36,-190,46,190);c.fillStyle='#5a3380';c.fillRect(10,-190,26,190);c.fillStyle='#ffd27a';for(let i=0;i<8;i++)for(let j=0;j<3;j++)if((i*3+j*5)%4)c.fillRect(-30+j*13,-180+i*21,8,11)}
 if(k==='lamp'){c.fillStyle='#1d1030';c.fillRect(-4,-140,8,140);c.fillRect(-4,-142,38,7);ell(c,34,-130,24,20,'#ffd27a55');ell(c,34,-133,11,8,'#ffe9a8')}
 if(k==='boat'){poly(c,'#fff',[[-2,-24],[-2,-128],[-50,-28]]);poly(c,'#ff5f57',[[4,-24],[4,-110],[42,-28]]);poly(c,'#7a3f1f',[[-58,-20],[56,-20],[36,6],[-40,6]])}
 if(k==='pine'){c.fillStyle='#6a4632';c.fillRect(-7,-22,14,22);for(const[a,b]of[[50,-14],[40,-54],[28,-92]]){poly(c,'#1f6b62',[[-a,b],[0,b-60],[a,b]]);poly(c,'#174f4c',[[0,b],[0,b-60],[a,b]]);poly(c,'#fff',[[-a*.36,b-38],[0,b-60],[a*.36,b-38],[0,b-31]])}}
 if(k==='snowman'){ell(c,0,-24,30,27,'#fff');ell(c,0,-66,21,20,'#fff');ell(c,10,-22,18,25,'#d3e2f3');c.fillStyle='#e8304a';c.fillRect(-19,-54,38,9);poly(c,'#f58b2e',[[0,-68],[20,-63],[0,-61]]);ell(c,-7,-73,3,3,'#2a1433');ell(c,8,-73,3,3,'#2a1433')}
 if(k==='crystal'){poly(c,'#7be0ff',[[-20,0],[-28,-60],[-6,-116],[12,-66],[8,0]]);poly(c,'#3f9fe0',[[-6,-116],[12,-66],[8,0],[-6,0]]);poly(c,'#ff8cc4',[[8,0],[14,-52],[30,-72],[40,-40],[34,0]])}
 if(k==='rocket'){poly(c,'#e8304a',[[-34,0],[-16,-46],[16,-46],[34,0]]);c.fillStyle='#fff';c.beginPath();c.moveTo(-20,-10);c.bezierCurveTo(-28,-90,-10,-130,0,-140);c.bezierCurveTo(10,-130,28,-90,20,-10);c.fill();ell(c,0,-82,10,10,'#1f9fc4')}
 c.restore();
}
