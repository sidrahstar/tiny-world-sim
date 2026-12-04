/* Species-specific procedural animal drawings (all facing right, feet/ground at y=0). */
(function(){
const pr=h=>h[0]==='#'?[1,3,5].map(i=>parseInt(h.substr(i,2),16)):h.match(/\d+/g).slice(0,3).map(Number);
const hx=v=>'#'+v.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');
const sh=(h,a)=>hx(pr(h).map(x=>a>0?x+(255-x)*a:x*(1+a)));
const mix=(a,b,t)=>{const x=pr(a),y=pr(b);return hx(x.map((v,i)=>v+(y[i]-v)*t));};
const E=(c,x,y,rx,ry,col,rot)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,7);c.fill();};
const L=(c,x1,y1,x2,y2,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
const T=(c,pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();};
const eye=(c,x,y,r)=>{E(c,x,y,r,r,'#fff');E(c,x+r*.25,y,r*.6,r*.6,'#111');};
/* quadruped parameter table: bl/bh body half length/height, leg, neck, hr head radius, sn snout */
const Q={
rabbit:{bl:8,bh:5.5,leg:3,neck:1,hr:4.2,sn:2.5,ear:'long',tail:'cotton',hop:1,graze:1,belly:'#f3ebe0'},
hare:{bl:9,bh:6,leg:4,neck:1,hr:4.5,sn:3,ear:'long',tail:'cotton',hop:1,graze:1,belly:'#ffffff',tip:'#222'},
invader:{bl:9,bh:6.5,leg:4,neck:1,hr:4.8,sn:3,ear:'point',tail:'short',hop:1,graze:1,horn:1,belly:'#e6a09a'},
rat:{bl:7,bh:3.5,leg:2,neck:1,hr:3.2,sn:4,ear:'round',tail:'whip',lw:2,belly:'#cdb9a6'},
deer:{bl:14,bh:7,leg:14,neck:9,hr:4.2,sn:5,ear:'point',tail:'short',antler:1,spots:1,graze:1,lw:2.6,belly:'#f1e2c8'},
rein:{bl:14,bh:7.5,leg:12,neck:8,hr:4.5,sn:5,ear:'point',tail:'short',antler:2,graze:1,lw:3,belly:'#e8e2d6'},
gaz:{bl:12,bh:5.5,leg:13,neck:8,hr:3.8,sn:4.5,ear:'point',tail:'short',horn:2,stripe:1,graze:1,lw:2.2,belly:'#f5ead6'},
zeb:{bl:14,bh:8,leg:12,neck:8,hr:4.6,sn:5.5,ear:'round',tail:'tuft',stripes:1,mane:1,graze:1,lw:3,belly:'#f4f4f4'},
fox:{bl:10,bh:4.8,leg:7,neck:3,hr:4.2,sn:6,ear:'point',tail:'bushy',tip:'#fff',lw:2.4,belly:'#f5ece0'},
afox:{bl:10,bh:5,leg:6,neck:3,hr:4.2,sn:5,ear:'point',tail:'bushy',lw:2.6,belly:'#ffffff'},
wolf:{bl:14,bh:6.5,leg:11,neck:4,hr:5,sn:7,ear:'point',tail:'bushy',down:1,lw:3,belly:'#d7dadc'},
lion:{bl:16,bh:8,leg:11,neck:4,hr:5.5,sn:3.5,ear:'round',tail:'tuft',lionmane:1,lw:3.6,belly:'#ecd9a8'},
hyena:{bl:14,bh:7,leg:10,neck:4,hr:5.5,sn:5,ear:'round',tail:'short',spots:2,slope:1,lw:3,belly:'#b4a483'},
monk:{bl:8,bh:5,leg:8,neck:2,hr:4.5,sn:2,ear:'round',tail:'curl',face:1,lw:2.6,belly:'#d9b78c'},
cat:{bl:9,bh:4.5,leg:6,neck:2,hr:4.2,sn:2,ear:'point',tail:'up',stripes:2,lw:2.4,belly:'#f1dcc0'}};
function quad(c,p,col,t,ph,st){
 const mv=st!=='rest',sw=mv?Math.sin(t*(st==='run'?14:6)+ph):0,hy=p.hop&&mv?-Math.abs(Math.sin(t*6+ph))*9:0;c.translate(0,hy);
 const by=-p.leg-p.bh,dk=sh(col,-.3),lw=p.lw||3,bl=p.bl,bh=p.bh;
 const leg=(x,s,cc)=>{const a=sw*s*(p.leg*.45+1);L(c,x,by+bh*.4,x+a,-1,lw,cc);E(c,x+a,-1,lw*.55,lw*.4,'#2b2118');};
 // tail
 const tx=-bl,ty=by-bh*.2;
 if(p.tail==='cotton')E(c,tx-1,ty+1,2.6,2.6,'#fff');else if(p.tail==='short')E(c,tx-1,ty,2.5,1.8,dk);
 else if(p.tail==='bushy'){E(c,tx-6,p.down?ty+5:ty+1,8,3.2,col,p.down?.6:.25);if(p.tip)E(c,tx-12,p.down?ty+8:ty+3,2.8,2.4,p.tip);}
 else if(p.tail==='tuft'){L(c,tx,ty,tx-7,ty+bh,1.6,dk);E(c,tx-7,ty+bh+2,2.5,3.5,'#3a2a1a');}
 else if(p.tail==='whip'){c.strokeStyle='#d5a8a0';c.lineWidth=1.3;c.beginPath();c.moveTo(tx,ty+1);c.quadraticCurveTo(tx-8,ty+6,tx-13,ty+1+Math.sin(t*3+ph)*2);c.stroke();}
 else if(p.tail==='curl'){c.strokeStyle=dk;c.lineWidth=2;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx-10,ty-2,tx-9,ty-12);c.quadraticCurveTo(tx-8,ty-16,tx-4,ty-13);c.stroke();}
 else if(p.tail==='up'){c.strokeStyle=col;c.lineWidth=2.2;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx-8,ty-3,tx-6,ty-12+Math.sin(t*2+ph)*2);c.stroke();}
 leg(-bl*.6,-1,dk);leg(bl*.65,1,dk);
 const hx0=bl*.7+p.neck*.7,grz=!mv&&p.graze;
 if(p.lionmane)E(c,bl*.75+3,by-1,bh*1.1,bh*1.15,'#7a4a1e');
 E(c,0,by,bl,bh,col,p.slope?.12:0);E(c,0,by+bh*.45,bl*.85,bh*.5,p.belly||sh(col,.2));
 if(p.stripes===1)for(let i=-3;i<=3;i++)L(c,i*bl*.3,by-bh*.9,i*bl*.3-1,by+bh*.9,1.6,'#222');
 if(p.stripes===2)for(let i=-2;i<=2;i++)L(c,i*bl*.35,by-bh*.8,i*bl*.35,by-bh*.2,1.2,sh(col,-.45));
 if(p.spots)for(let i=-2;i<=2;i++){E(c,i*bl*.35,by-bh*.2+(i%2)*2,1.4,1.4,p.spots===2?'#3a2f22':'#fff');E(c,i*bl*.35+3,by+bh*.4,1.2,1.2,p.spots===2?'#3a2f22':'#fff');}
 if(p.stripe)L(c,-bl*.8,by+bh*.15,bl*.7,by+bh*.15,1.6,'#3a2a1a');
 leg(-bl*.6,1,col);leg(bl*.65,-1,col);
 const hx=grz?bl*.75+p.neck*.5+2:bl*.7+p.neck,hyy=grz?-p.hr*.9-1:by-bh*.4-p.neck*.9-(p.ear==='long'?0:0);
 if(p.mane){c.strokeStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(bl*.5,by-bh);c.lineTo(hx-2,hyy-p.hr);c.stroke();}
 L(c,bl*.6,by-bh*.2,hx,hyy,p.neck>2?p.hr*1.2:p.hr*1.6,col);
 if(p.lionmane)E(c,hx-1,hyy,p.hr*1.6,p.hr*1.5,'#7a4a1e');
 // ears behind head
 const ex=hx-p.hr*.3,ey=hyy-p.hr*.8;
 if(p.ear==='long'){E(c,ex,ey-4.5,1.8,6,col,-.25);E(c,ex,ey-4.5,.8,4.5,'#f2b5b5',-.25);}else if(p.ear==='point')T(c,[[ex-2.5,ey+1],[ex+.5,ey-6.5],[ex+2.5,ey+1]],dk);else if(p.ear==='round')E(c,ex,ey,2.6,2.6,col);
 if(p.antler){const a=p.antler===2?1.4:1;c.strokeStyle='#e0d2b0';c.lineWidth=1.5;c.beginPath();c.moveTo(ex+1,ey);c.lineTo(ex-3,ey-9*a);c.moveTo(ex-1,ey-4*a);c.lineTo(ex+4,ey-8*a);c.moveTo(ex-2,ey-7*a);c.lineTo(ex-7,ey-10*a);c.moveTo(ex+1,ey-2);c.lineTo(ex+5,ey-5*a);c.stroke();}
 if(p.horn){c.strokeStyle='#2b2b2b';c.lineWidth=1.6;c.beginPath();c.moveTo(ex,ey);c.quadraticCurveTo(ex-5,ey-9,ex-9,ey-8);c.stroke();}
 E(c,hx,hyy,p.hr*1.1,p.hr,col);E(c,hx+p.hr*.9+p.sn*.3,hyy+p.hr*.25,p.sn,p.hr*.62,p.face?'#e8c9a0':sh(col,.12));
 if(p.face)E(c,hx+1,hyy,p.hr*.8,p.hr*.7,'#e8c9a0');
 E(c,hx+p.hr*.9+p.sn*1.1,hyy+p.hr*.1,1.5,1.3,'#1a1a1a');eye(c,hx+p.hr*.4,hyy-p.hr*.25,1.5);
 if(p.hop&&p.ear==='long')E(c,bl*.4,by+bh*.5,3,4,col);
}
function reptile(c,col,t,ph,st){const mv=st!=='rest',w=mv?Math.sin(t*10+ph)*2:0,up=!mv?Math.abs(Math.sin(t*2+ph))*2:0;
 c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.moveTo(-6,-4);c.quadraticCurveTo(-16,-2+w,-24,-6+w*1.5);c.stroke();
 [[-4,1],[5,-1]].forEach(([x,s])=>{L(c,x,-3,x-3+w*s,0,1.8,sh(col,-.3));L(c,x,-3,x+4-w*s,0,1.8,col);});
 E(c,0,-5-up*.3,8,3.4,col);for(let i=-2;i<=2;i++)E(c,i*3,-6,1,1,sh(col,-.4));T(c,[[7,-8-up],[15,-5-up],[7,-2]],col);eye(c,10,-6-up,1.2);
 if(Math.sin(t*3+ph)>.8)L(c,15,-5-up,19,-5-up,.8,'#c33');}
function frog(c,col,t,ph,st){const j=st!=='rest'?Math.abs(Math.sin(t*3+ph)):0,y=-j*8;c.translate(0,y);
 c.strokeStyle=sh(col,-.25);c.lineWidth=3;c.beginPath();c.moveTo(-3,-4);c.lineTo(-9,-2-j*2);c.lineTo(-14+j*4,0);c.stroke();
 E(c,0,-5,8,5,col);E(c,1,-2,6,2.5,'#e8f0b0');E(c,7,-6,5,4,col);E(c,7,-10,2,2,col);E(c,10,-10,2,2,col);eye(c,7,-10.5,1.2);eye(c,10.5,-10.5,1.2);L(c,5,-4,12,-4,.9,'#2b4a22');
 for(let i=0;i<4;i++)E(c,-3+i*2.5,-8+(i%2),.9,.9,sh(col,-.4));}
function snake(c,col,t,ph,st){c.lineCap='round';
 if(st==='rest'){[[0,-3,9,3.6],[0,-7,7,3.2],[0,-11,5,2.8]].forEach((r,i)=>{c.strokeStyle=i%2?sh(col,-.25):col;c.lineWidth=5;c.beginPath();c.ellipse(r[0],r[1],r[2],r[3],0,0,6.3);c.stroke();});E(c,4,-15,4,3,col);eye(c,5.5,-15.5,1);return;}
 let px=-20,py=-3;const sp=st==='run'?9:5;for(let i=1;i<=18;i++){const x=-20+i*2.2,y=-4+Math.sin(x*.45+t*sp+ph)*3,w=1.2+3.2*Math.min(1,i/9);c.strokeStyle=(i>>1)%2?sh(col,-.3):col;c.lineWidth=w;c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke();px=x;py=y;}
 E(c,px+3,py-.5,4.2,3,col);eye(c,px+4,py-1.5,1);if(Math.sin(t*4+ph)>.6){L(c,px+7,py,px+11,py,.8,'#d22');L(c,px+11,py,px+13,py-1.5,.8,'#d22');L(c,px+11,py,px+13,py+1.5,.8,'#d22');}}
function bird(c,id,col,t,ph){const f=Math.sin(t*9+ph),par=id==='parrot',wc=par?'#2f6fd1':sh(col,-.25);
 if(par){c.strokeStyle='#c0272d';c.lineWidth=4;c.beginPath();c.moveTo(-6,1);c.lineTo(-20,6+f*2);c.stroke();c.strokeStyle='#2f6fd1';c.lineWidth=2;c.beginPath();c.moveTo(-8,2);c.lineTo(-20,8+f*2);c.stroke();}
 else T(c,[[-7,0],[-15,2+f],[-8,4]],sh(col,-.25));
 const wing=(k,cc)=>{const tip=-4-12*f*k;c.fillStyle=cc;c.beginPath();c.moveTo(3,-2);c.quadraticCurveTo(-1,tip*.7-3,-9,tip);c.quadraticCurveTo(-5,-2,-4,0);c.fill();};
 wing(.8,sh(wc,-.2));E(c,0,0,9,5,col);E(c,1,2,6,2.5,par?'#f4a3a3':sh(col,.25));wing(1,wc);
 if(par){c.strokeStyle='#f2d04a';c.lineWidth=2;c.beginPath();c.moveTo(-1,-6-12*f*.6);c.lineTo(-8,-4-12*f);c.stroke();}
 E(c,9,-3,4.2,4,par?'#e53935':col);if(!par)E(c,7,-1,3,2,'#2e8b6a');
 if(par){c.fillStyle='#f4e8c0';c.beginPath();c.moveTo(12,-5);c.quadraticCurveTo(17,-5,15.5,0);c.quadraticCurveTo(14,-2,12,-2);c.fill();}else T(c,[[12,-4],[16,-3],[12,-2]],'#e0a458');
 eye(c,10,-4.5,1.2);}
function fish(c,id,col,t,ph){const w=Math.sin(t*8+ph)*3,P={carp:[15,7],fish:[15,7],pike:[21,4.5],sard:[11,3.8],tuna:[19,7],shark:[26,6.5]}[id]||[14,6],L_=P[0],H=P[1];
 const lite=id==='sard'?'#eef5fa':id==='shark'?'#eef2f4':sh(col,.45);
 const tail=()=>{c.fillStyle=sh(col,-.15);c.beginPath();const x=-L_*.9;if(id==='sard'||id==='tuna'){c.moveTo(x,0);c.quadraticCurveTo(x-4,-H*.6,x-9,-H*1.1+w);c.quadraticCurveTo(x-5,0,x-9,H*1.1+w);c.quadraticCurveTo(x-4,H*.6,x,0);}
  else if(id==='shark'){c.moveTo(x,0);c.lineTo(x-9,-H*1.9+w);c.lineTo(x-6,0);c.lineTo(x-9,H*.9+w);}else{c.moveTo(x,0);c.lineTo(x-8,-H*.9+w);c.quadraticCurveTo(x-5,0,x-8,H*.9+w);}c.fill();};
 tail();const g=c.createLinearGradient(0,-H,0,H);g.addColorStop(0,id==='shark'?'#6d7c86':col);g.addColorStop(.55,id==='shark'?'#7d8d97':col);g.addColorStop(.6,lite);g.addColorStop(1,lite);
 const fin=()=>{c.fillStyle=sh(col,-.25);c.beginPath();if(id==='shark'){c.moveTo(-2,-H*.95);c.lineTo(-7,-H*2.6);c.lineTo(-11,-H*.8);}else if(id==='pike'){c.moveTo(-L_*.5,-H*.5);c.lineTo(-L_*.8,-H*1.3);c.lineTo(-L_*.85,-H*.3);}else{c.moveTo(-L_*.3,-H*.9);c.quadraticCurveTo(-L_*.5,-H*1.9,-L_*.8,-H*.7);}c.fill();};
 fin();c.fillStyle=g;c.beginPath();c.moveTo(L_,0);c.bezierCurveTo(L_*.5,-H*1.35,-L_*.4,-H*1.1,-L_*.9,-H*.25);c.lineTo(-L_*.9,H*.25);c.bezierCurveTo(-L_*.4,H*1.1,L_*.5,H*1.3,L_,0);c.fill();
 if(id==='carp'||id==='fish')for(let i=0;i<9;i++)E(c,-L_*.5+(i%3)*5,-H*.5+Math.floor(i/3)*H*.45,1.6,1.6,sh(col,.18));
 if(id==='pike')for(let i=0;i<6;i++)E(c,-L_*.6+i*4.5,-H*.3+(i%2)*3,1.3,1.3,sh(col,-.35));
 if(id==='sard'||id==='tuna')L(c,-L_*.7,-H*.15,L_*.7,-H*.1,1.2,id==='sard'?'#6aa0c8':'#f2d04a');
 if(id==='shark'){c.strokeStyle='#4a5a64';c.lineWidth=.8;for(let i=0;i<3;i++){c.beginPath();c.moveTo(L_*.45-i*1.6,-H*.4);c.lineTo(L_*.45-i*1.6,H*.3);c.stroke();}}
 c.fillStyle=sh(col,-.2);c.beginPath();c.moveTo(L_*.1,H*.45);c.lineTo(-L_*.25,H*1.5+w*.4);c.lineTo(-L_*.3,H*.4);c.fill();
 eye(c,L_*.6,-H*.25,id==='shark'?1.2:1.7);if(id==='carp'||id==='fish'){L(c,L_,.5,L_-2,2.2,1,'#a06a30');}}
function turtle(c,col,t,ph){const f=Math.sin(t*3+ph)*4;E(c,-12,-1,3,1.6,sh(col,-.2),.3);
 c.fillStyle=sh(col,-.2);c.beginPath();c.ellipse(-4,5+f*.3,6,2.5,.5+f*.1,0,7);c.ellipse(5,5-f*.3,6,2.5,-.5,0,7);c.fill();
 E(c,0,-1,12,7,'#7a5a2e');E(c,0,-2,10,5.5,col);c.strokeStyle='#2d5a34';c.lineWidth=1;for(let i=-1;i<=1;i++){c.beginPath();c.ellipse(i*5,-2,2.8,3.4,0,0,7);c.stroke();}
 E(c,0,3,11,2,'#e8d9a0');E(c,13,0,4.2,3.4,sh(col,-.2));eye(c,14.5,-1,1);E(c,-3,-9,0,0,col);
 c.fillStyle=sh(col,-.2);c.beginPath();c.ellipse(5,-3-f*.2,7,2.2,-.7-f*.08,0,7);c.fill();}
function insect(c,kind,col,t,ph){c.scale(1.1,1.1);const fl=Math.abs(Math.sin(t*(kind==='butterfly'?10:28)+ph));
 if(kind==='butterfly'){const w=1.5+5*fl;E(c,-1,-5,w,5.5,col,-.3);E(c,-2,-1,w*.8,4,sh(col,-.25),.5);E(c,-1,-5,w*.45,2.2,'#fff');L(c,0,-6,0,3,1.6,'#222');L(c,0,-6,-2,-9,.6,'#222');L(c,0,-6,2,-9,.6,'#222');}
 else if(kind==='beetle'){for(let i=-1;i<=1;i++){L(c,i*2.5,-1,i*2.5-2,2,.8,'#111');L(c,i*2.5,-1,i*2.5+2,2,.8,'#111');}E(c,0,-3,4.5,3.2,col);L(c,0,-6,0,0,.7,'#555');E(c,5,-3,1.8,1.6,'#111');E(c,0,-4,2,1,'rgba(255,255,255,.3)');}
 else if(kind==='hopper'){L(c,-1,-2,-6,-5,1.2,sh(col,-.2));L(c,-6,-5,-8,0,1.2,sh(col,-.2));L(c,1,-2,2,1,.8,sh(col,-.3));E(c,0,-3,5.5,1.9,col);E(c,6,-4,1.8,1.6,col);E(c,-1,-4.5,4,1,sh(col,-.25),.1);L(c,7,-5,10,-9,.5,'#333');eye(c,7,-4.6,.7);}
 else if(kind==='ant'){for(let i=-1;i<=1;i++){L(c,i*2,-1,i*2-1.5,2,.7,'#4a3a2a');L(c,i*2,-1,i*2+1.5,2,.7,'#4a3a2a');}E(c,-3.5,-2.5,2.6,2,col);E(c,0,-2.5,1.5,1.2,col);E(c,3,-3,1.8,1.6,col);L(c,4,-4,6,-6,.5,'#333');}
 else if(kind==='shrimp'){c.strokeStyle=col;c.lineWidth=2.4;c.beginPath();c.moveTo(5,-3);c.quadraticCurveTo(-1,-8,-5,-2);c.quadraticCurveTo(-7,0,-8+Math.sin(t*10+ph),2);c.stroke();E(c,5,-3,1.6,1.4,col);E(c,6,-4,.8,.8,'#111');for(let i=0;i<4;i++)L(c,2-i*2,-4,2-i*2-1,-1+Math.sin(t*12+i),.6,sh(col,.3));}
 else{E(c,0,-3,3.2,2,'rgba(200,235,170,.85)');E(c,2.5,-3.4,.8,.8,'#222');L(c,3,-4,6,-7+fl,.5,'#cfe');L(c,3,-3,6,-1-fl,.5,'#cfe');E(c,-3,-3,1.5,1,'#ae8');}}
function human(c,col,t,ph,st){const mv=st!=='rest',w=mv?Math.sin(t*6+ph)*5:0,sc=['#3a6ea5','#c0392b','#27ae60','#f39c12','#8e44ad'][Math.floor(ph*10)%5],hair=['#2a1a10','#6a4a2a','#b08a50','#222'][Math.floor(ph*7)%4],skin=['#f0c9a0','#c68e5e','#8a5a3a'][Math.floor(ph*3)%3];
 L(c,-1.5,-13,-1.5+w,0,3,'#2b3a55');L(c,1.5,-13,1.5-w,0,3,'#2b3a55');E(c,-1.5+w,0,2.4,1.2,'#222');E(c,1.5-w,0,2.4,1.2,'#222');
 L(c,0,-14,-w*.6,-22,2,skin);c.fillStyle=sc;c.beginPath();c.roundRect(-3.6,-26,7.2,13,2);c.fill();L(c,0,-24,w*.6,-15,2.2,skin);
 E(c,0,-30,3.6,3.8,skin);E(c,0,-32,3.8,2.2,hair);E(c,1.6,-30,.6,.6,'#111');}
TW.U={sh,E,L,T,eye,mix};
const KEY={ins:{rainforest:'butterfly',temperate:'butterfly',desert:'beetle',grassland:'hopper'},zoo:'plankton',krill:'shrimp',term:'ant'};
TW.Animals={draw(c,o){const{sh:shape,id,key,col,t,ph,st}=o;
 if(shape==='quad'){if(id==='lizard')return reptile(c,col,t,ph,st);if(id==='frog')return frog(c,col,t,ph,st);return quad(c,Q[id]||Q.rabbit,col,t,ph,st);}
 if(shape==='bird')return bird(c,id,col,t,ph);if(shape==='fish')return id==='turtle'?turtle(c,col,t,ph):fish(c,id,col,t,ph);
 if(shape==='insect'){const k=typeof KEY[id]==='object'?KEY[id][key]||'hopper':KEY[id]||'hopper';return insect(c,k,col,t,ph);}
 if(shape==='snake')return snake(c,col,t,ph,st);if(shape==='human')return human(c,col,t,ph,st);}};
})();
