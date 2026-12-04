/* Animated ecosystem renderer: cached layered backgrounds per biome/season + live agents, water, weather. */
(function(){
const clamp=TW.clamp,rnd=Math.random,{sh,E,mix}=TW.U;
const rng=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};
TW.World=class{
 constructor(cv,onClick){this.cv=cv;this.c=cv.getContext('2d');this.ag=[];this.parts=[];this.cars=[];this.t=0;this.hit=[];this.on=false;this.onClick=onClick;this.bg=document.createElement('canvas');this.bgKey='';
  this.clouds=Array.from({length:6},()=>({x:rnd(),y:.04+rnd()*.14,s:.7+rnd()*.9,v:.004+rnd()*.01}));
  cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=1e9;
   for(const h of this.hit){const d=Math.hypot(h.x-x,h.y-y);if(d<h.r+6&&d<bd){bd=d;best=h;}}onClick(best?{type:'sp',id:best.id}:{type:'bg',x:x/this.W,y:y/this.H});});}
 setSim(sim){this.sim=sim;this.ag=[];this.parts=[];this.cars=[];this.bgKey='';}
 G(){const B=this.sim.B;return B.aquatic?{hz:.2,y0:.3,y1:.9}:B.urban?{hz:.5,y0:.66,y1:.95}:{hz:.4,y0:.47,y1:B.stream?.83:.93};}
 spawn(s){const sh_=s.d.shape,a={id:s.d.id,sh:sh_,x:rnd(),d:rnd(),ph:rnd()*6.28,vx:(rnd()<.5?-1:1)*(.02+rnd()*.03),st:'walk',tt:rnd()*4,y:rnd()};if(sh_==='bird'){a.y=.06+rnd()*.28;a.vx*=3;}return a;}
 sync(){const sim=this.sim;for(const id of sim.order){const s=sim.sp[id],t=s.d.type;const cap=t==='P'?(s.d.shape==='tree'?6:10):t==='D'?3:t==='U'?8:t==='C'?2:s.d.shape==='insect'?5:6;let want=s.n<.5?0:Math.min(cap,Math.max(1,Math.round(s.n/(s.k0/(t==='P'?cap:cap+1)))));if(t==='C')want=Math.min(want,Math.max(1,Math.round(s.n)));
   const mine=this.ag.filter(a=>a.id===id);while(mine.length<want){const a=this.spawn(s);this.ag.push(a);mine.push(a);}while(mine.length>want)this.ag.splice(this.ag.indexOf(mine.pop()),1);}
  if(sim.B.urban){const h=sim.sp.human,w=clamp(Math.round((h?h.n/h.k0:.5)*8),1,9);while(this.cars.length<w)this.cars.push({x:rnd(),v:(rnd()<.5?-1:1)*(.05+rnd()*.05),c:['#c0392b','#2980b9','#f1c40f','#ecf0f1','#27ae60','#8e44ad'][Math.floor(rnd()*6)],tr:rnd()<.2});this.cars.length=w;}}
 pos(a){const B=this.sim.B,W=this.W,H=this.H,g=this.G();let y;
  if(B.aquatic)y=a.sh==='aqua'||a.sh==='fungus'?H*(.8+.14*a.d):a.sh==='quad'?H*(.72+.18*a.d):H*(.28+.5*a.y);
  else if(a.sh==='bird')y=H*a.y;else{y=H*(g.y0+a.d*(g.y1-g.y0));if(a.sh==='insect')y-=H*.04+Math.abs(Math.sin(this.t*2+a.ph))*H*.03;}
  return[a.x*W,y,.5+.8*a.d];}
 update(dt){const land=['tree','shrub','flower','grass','cactus','moss','aqua','fungus'];for(const a of this.ag){const s=a.sh;a.tt-=dt;
   if(s==='bird'||s==='fish'||s==='insect'){a.x+=a.vx*dt*(s==='insect'?.4:1);if(a.tt<0){a.tt=3+rnd()*5;if(rnd()<.3)a.vx*=-1;}if(s==='fish')a.y=clamp(a.y+Math.sin(this.t+a.ph)*.0007,0,1);}
   else if(!land.includes(s)){if(a.tt<0){a.st=rnd()<.35?'rest':(rnd()<.2?'run':'walk');a.tt=2+rnd()*5;a.vx=(rnd()<.5?-1:1)*(.012+rnd()*.025)*(a.st==='run'?3:1);}if(a.st!=='rest')a.x+=a.vx*dt;a.d=clamp(a.d+Math.sin(this.t*.3+a.ph)*.0004,0,1);}
   if(a.x>1.05)a.x=-.05;if(a.x<-.05)a.x=1.05;}
  this.cars.forEach(c=>{c.x+=c.v*dt;if(c.x>1.1)c.x=-.1;if(c.x<-.1)c.x=1.1;});}
 frame(dt){const cv=this.cv,dpr=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H||!this.sim)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  this.W=W;this.H=H;this.dpr=dpr;this.t+=dt;this.c.setTransform(dpr,0,0,dpr,0,0);this.sync();this.update(dt);this.draw();}
 /* ---------- cached static background ---------- */
 buildBg(se,snow){const W=this.W,H=this.H,B=this.sim.B,g=this.G(),cv=this.bg;cv.width=Math.round(W*this.dpr);cv.height=Math.round(H*this.dpr);const c=cv.getContext('2d');c.setTransform(this.dpr,0,0,this.dpr,0,0);
  const hz=H*g.hz,r=rng(B.name.length*977+se*13+(snow?7:0)+Math.round(W)),amp=B.amp,seas=amp>5,k=B.name;
  const win=se===3&&seas||snow,aut=se===2&&seas,spr=se===0&&seas;
  let top=B.sky[0],bot=B.sky[1];if(win){top=mix(top,'#9aa8b8',.3);bot=mix(bot,'#d8dee4',.3);}
  const sk=c.createLinearGradient(0,0,0,hz);sk.addColorStop(0,top);sk.addColorStop(1,bot);c.fillStyle=sk;c.fillRect(0,0,W,H);
  const sg=c.createRadialGradient(W*.78,H*.12,4,W*.78,H*.12,170);sg.addColorStop(0,'rgba(255,248,210,.95)');sg.addColorStop(.12,'rgba(255,240,190,.55)');sg.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=sg;c.fillRect(0,0,W,hz+40);
  const ridge=(y,a,f,sd,col,jag)=>{const q=rng(sd),p=[q()*9,q()*9,q()*9];c.fillStyle=col;c.beginPath();c.moveTo(0,hz+3);for(let x=0;x<=W;x+=5){let v=Math.sin(x*f+p[0])*.5+Math.sin(x*f*2.3+p[1])*.3+Math.sin(x*f*5.1+p[2])*.2;if(jag)v=1-Math.abs(v)*1.7;c.lineTo(x,y-a*v);}c.lineTo(W,hz+3);c.fill();};
  const trees=(y,size,col,sd,con)=>{const q=rng(sd);for(let x=-10;x<W+10;x+=size*(.45+q()*.4)){const s=size*(.7+q()*.6);c.fillStyle=col;c.beginPath();if(con){c.moveTo(x,y-s*1.7);c.lineTo(x-s*.42,y);c.lineTo(x+s*.42,y);}else{c.arc(x,y-s*.7,s*.5,0,7);c.arc(x+s*.3,y-s*.5,s*.42,0,7);c.arc(x-s*.3,y-s*.45,s*.42,0,7);}c.fill();}};
  const haze=(a)=>{const h=c.createLinearGradient(0,hz-90,0,hz+6);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(1,'rgba('+[1,3,5].map(i=>parseInt(mix(bot,'#ffffff',.2).substr(i,2),16))+','+a+')');c.fillStyle=h;c.fillRect(0,hz-90,W,96);};
  const lf=aut?'#b5651d':win?'#7a8a84':spr?'#6fae4a':'#3f7f3a';
  let gc=B.ground;
  if(B.aquatic){ridge(hz-4,16,.006,5,mix('#5c7a6a',bot,.35));if(k.startsWith('Fresh'))trees(hz+2,36,mix('#2f5a40',bot,.2),6,true);else{ridge(hz-2,12,.01,7,mix('#3a6a5a',bot,.2));}haze(.6);}
  else{
   if(k==='Tropical rainforest'){ridge(hz-10,50,.004,1,mix('#4a8a74',bot,.4));ridge(hz,36,.007,2,'#2f6a52');trees(hz+8,60,'#24593f',3);trees(hz+16,84,'#1c4a33',4);haze(.55);gc='#2d5a2f';}
   else if(k==='Temperate forest'){ridge(hz-14,46,.004,1,mix('#7f9fb0',bot,.35),0);ridge(hz-2,30,.008,2,mix('#6b8f7a',bot,.2));trees(hz+6,50,mix(lf,'#40604a',.5),3,true);trees(hz+12,64,lf,4);haze(.4);}
   else if(k==='Desert'){ridge(hz-6,26,.004,1,'#e4b878');[[.2,70,150],[.72,50,110]].forEach(([fx,mh,mw])=>{const x=W*fx;c.fillStyle='#c27c4a';c.beginPath();c.moveTo(x-mw/2,hz);c.lineTo(x-mw*.4,hz-mh);c.lineTo(x+mw*.4,hz-mh);c.lineTo(x+mw/2,hz);c.fill();c.fillStyle='#a8623a';for(let i=1;i<4;i++)c.fillRect(x-mw*.45+i*3,hz-mh+i*mh/4,mw*.9-i*6,3);});ridge(hz+2,18,.006,2,'#d9a566');haze(.35);gc='#dcb070';}
   else if(k==='Arctic tundra'){ridge(hz-24,96,.005,1,'#dce8f2',true);ridge(hz-6,64,.007,3,'#b5c9dc',true);ridge(hz+2,26,.01,4,'#e8f1f8');haze(.5);gc='#e4edf3';}
   else if(k==='Grassland and savanna'){ridge(hz-8,28,.004,1,'#cdbd7c');ridge(hz,18,.007,2,'#b8a560');const q=rng(9);for(let i=0;i<5;i++){const x=W*(.1+.2*i)+q()*40,y=hz+4;c.strokeStyle='#4a3a28';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-18);c.stroke();E(c,x,y-20,24,5,'#5a7a38');}haze(.3);gc='#b8a44a';}
   else if(k==='Urban city'){const q=rng(4);const bl=(x,w,h,col,lit)=>{c.fillStyle=col;c.fillRect(x,hz-h,w,h);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x,hz-h,w*.3,h);for(let wy=hz-h+8;wy<hz-6;wy+=12)for(let wx=x+5;wx<x+w-6;wx+=9){c.fillStyle=q()<lit?'rgba(255,226,140,.8)':'rgba(40,60,90,.55)';c.fillRect(wx,wy,4,6);}if(q()<.5){c.fillStyle=col;c.fillRect(x+w*.4,hz-h-14,2,14);}else c.fillRect(x+w*.2,hz-h-6,w*.3,6);};
    for(let x=-10;x<W;x+=34+q()*20)bl(x,30+q()*24,50+q()*90,mix('#7a8ea6',bot,.35),.25);for(let x=-20;x<W;x+=60+q()*40)bl(x,52+q()*40,110+q()*130,mix('#4a5a6b','#6a7a90',q()),.35);haze(.25);
    const rd=c.createLinearGradient(0,hz,0,hz+H*.1);rd.addColorStop(0,'#555b63');rd.addColorStop(1,'#3d4249');c.fillStyle=rd;c.fillRect(0,hz,W,H*.1);c.fillStyle='#e8e0a0';for(let x=0;x<W;x+=70)c.fillRect(x,hz+H*.048,34,3);
    c.fillStyle='#b9bcc0';c.fillRect(0,hz+H*.1,W,H*.026);c.strokeStyle='rgba(0,0,0,.18)';for(let x=0;x<W;x+=26){c.beginPath();c.moveTo(x,hz+H*.1);c.lineTo(x,hz+H*.126);c.stroke();}
    for(let x=W*.08;x<W;x+=W*.2){c.strokeStyle='#2a2f35';c.lineWidth=3;c.beginPath();c.moveTo(x,hz+H*.115);c.lineTo(x,hz-30);c.lineTo(x+14,hz-34);c.stroke();E(c,x+15,hz-33,5,3,'#fff3c0');}gc=B.ground;}
  }
  // ground / sea-floor
  if(!B.aquatic){const gy=k==='Urban city'?hz+H*.126:hz;let base=gc;if(spr&&k!=='Urban city')base=mix(base,'#8fe05a',.18);if(aut)base=mix(base,'#b8742a',.35);if(win)base=mix(base,'#eef3f7',.8);else if(snow)base=mix(base,'#f2f6fa',.7);
   const gr=c.createLinearGradient(0,gy,0,H);gr.addColorStop(0,mix(base,bot,.28));gr.addColorStop(.5,base);gr.addColorStop(1,sh(base,-.22));c.fillStyle=gr;c.fillRect(0,gy,W,H-gy);
   const N=Math.round(W*(H-gy)/700);for(let i=0;i<N;i++){const y=gy+r()*(H-gy),f=(y-gy)/(H-gy),x=r()*W,len=3+f*10;
    if(k==='Desert'){c.strokeStyle='rgba(150,100,50,.18)';c.beginPath();c.arc(x,y,len*2,3.5,5.9);c.stroke();}
    else if(win||k==='Arctic tundra'){c.fillStyle='rgba(120,150,190,.14)';c.beginPath();c.ellipse(x,y,len*2.4,len*.5,0,0,7);c.fill();}
    else{c.strokeStyle=r()<.5?sh(base,-.18):sh(base,.2);c.globalAlpha=.5;c.lineWidth=1+f;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*3,y-len);c.stroke();c.globalAlpha=1;}}
   for(let i=0;i<6;i++){const y=gy+(.1+r()*.85)*(H-gy),f=(y-gy)/(H-gy),x=r()*W,s=5+f*14;E(c,x,y+2,s*1.3,s*.35,'rgba(0,0,0,.18)');E(c,x,y-s*.2,s,s*.55,win?'#cfd6dc':'#8a8a86');E(c,x-s*.2,y-s*.4,s*.55,s*.25,'#b4b4ae');}
   if(k==='Urban city'){c.strokeStyle='rgba(220,200,160,.6)';c.lineWidth=14;c.beginPath();c.moveTo(W*.1,H);c.quadraticCurveTo(W*.4,H*.8,W*.9,hz+H*.13);c.stroke();}}
  else{const fl=c.createLinearGradient(0,H*.86,0,H);fl.addColorStop(0,mix(B.ground,'#2a5a6a',.5));fl.addColorStop(1,sh(B.ground,-.3));c.fillStyle=fl;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=20)c.lineTo(x,H*.9+Math.sin(x*.012)*8);c.lineTo(W,H);c.fill();
   for(let i=0;i<10;i++){const x=r()*W,y=H*(.94+r()*.05);E(c,x,y,10+r()*14,4+r()*4,'#6e6a5a');E(c,x-2,y-2,6,2.5,'#8c8878');}
   if(k.startsWith('Coastal'))for(let i=0;i<7;i++){const x=W*(.06+i*.15)+r()*30,y=H*.93;c.strokeStyle=['#e86a8a','#f0a050','#c070d0'][i%3];c.lineWidth=3;c.lineCap='round';for(let b=-2;b<=2;b++){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+b*8,y-14,x+b*13,y-24-r()*10);c.stroke();}}}
 }
 draw(){const c=this.c,W=this.W,H=this.H,sim=this.sim,B=sim.B,e=sim.eff(),se=TW.seasonIndex(sim.day),t=this.t,g=this.G();this.hit=[];
  const cold=clamp((2-e.temp)/12,0,1),snow=!B.aquatic&&e.temp<1,key=[B.name,Math.round(W),Math.round(H),this.dpr,se,snow].join();
  if(key!==this.bgKey){this.bgKey=key;this.buildBg(se,snow);}c.drawImage(this.bg,0,0,W,H);
  const rain=clamp((e.rain-55)/45,0,1);if(rain>0&&!B.aquatic){c.fillStyle='rgba(70,85,105,'+rain*.3+')';c.fillRect(0,0,W,H*g.hz);}
  this.clouds.forEach(k=>{k.x+=k.v*.016;if(k.x>1.25)k.x=-.25;const x=k.x*W,y=k.y*H,s=k.s*(W/900+.4);c.fillStyle='rgba(255,255,255,'+(.55+rain*.2)+')';[[0,0,34,15],[28,-8,28,16],[56,0,32,14],[24,5,40,11]].forEach(p=>{c.beginPath();c.ellipse(x+p[0]*s,y+p[1]*s,p[2]*s,p[3]*s,0,0,7);c.fill();});c.fillStyle='rgba(120,140,170,.18)';c.beginPath();c.ellipse(x+26*s,y+11*s,56*s,6*s,0,0,7);c.fill();});
  if(B.aquatic)this.water(c,W,H,t);else if(B.stream)this.stream(c,W,H,t);
  const S=clamp(W/760,.9,2),items=[];for(const a of this.ag){const[x,y,z]=this.pos(a);items.push({a,x,y,z});}items.sort((p,q)=>p.y-q.y);
  const Pl=TW.Plants,pe=amp=>amp;
  for(const it of items){const a=it.a,s=sim.sp[a.id],plant=Pl.isPlant(a.sh);const z=it.z*S*(plant?1.05:1.55);c.save();c.translate(it.x,it.y);
   const gnd=!B.aquatic||a.sh==='aqua'||a.sh==='quad';
   if(gnd&&a.sh!=='bird'&&a.sh!=='insect'&&!(B.aquatic&&a.sh!=='aqua'))E(c,0,1,(a.sh==='tree'?26:plant?10:a.sh==='quad'?16:8)*z,(a.sh==='tree'?5:3)*z,'rgba(0,0,0,.2)');
   c.scale(z,z);let col=s.d.color;
   if(plant){const rel=Math.min(1,(s.f.water||1)/(a.sh==='aqua'?(sim.env.water/ (sim.ref.water||1)>0?s.f.water:1):sim.ref.moist));col=rel<.6?mix(col,'#8a6a3a',(1-rel/.6)*.6):col;
    Pl.draw(c,{sh:a.sh,id:a.id,key:sim.key,col,t,ph:a.ph,se,amp:B.amp,cold,sw:Math.sin(t*1.3+a.ph)*3+Math.sin(t*.4)*2});}
   else{c.scale(a.vx<0?-1:1,1);TW.Animals.draw(c,{sh:a.sh,id:a.id,key:sim.key,col,t,ph:a.ph,st:a.st});}
   c.restore();this.hit.push({id:a.id,x:it.x,y:it.y-(a.sh==='tree'?50:14)*z,r:(a.sh==='tree'?38:a.sh==='quad'||a.sh==='fish'?18:12)*z});}
  if(B.urban)this.traffic(c,W,H,g);
  this.weather(c,W,H,e,cold,B);
  const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,10,20,.28)');c.fillStyle=v;c.fillRect(0,0,W,H);}
 stream(c,W,H,t){const y0=H*.875,dirty=clamp(this.sim.poll/100,0,1),g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,mix('#4fa3d0','#8a8a5a',dirty*.7));g.addColorStop(1,mix('#1f6a9a','#4a4a2a',dirty*.7));c.fillStyle='#3a6a3a';c.beginPath();c.moveTo(0,y0-4);for(let x=0;x<=W;x+=16)c.lineTo(x,y0-4-Math.abs(Math.sin(x*.05))*4);c.lineTo(W,y0+4);c.lineTo(0,y0+4);c.fill();
  c.fillStyle=g;c.beginPath();c.moveTo(0,H);c.lineTo(0,y0+3);for(let x=0;x<=W;x+=8)c.lineTo(x,y0+3+Math.sin(x*.03+t*1.5)*1.6);c.lineTo(W,H);c.fill();
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.2;for(let i=0;i<10;i++){const x=((i*131+t*40)%(W+60))-30,y=y0+12+(i%3)*12;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-3,x+22,y);c.stroke();}}
 water(c,W,H,t){const B=this.sim.B,dirty=clamp(this.sim.poll/100,0,1),top=H*.2;const g=c.createLinearGradient(0,top,0,H);g.addColorStop(0,mix(B.name.startsWith('Fresh')?'#56aad0':'#38a0d8','#9a9a5a',dirty*.7)+'e6');g.addColorStop(1,mix('#0b3a5a','#2a2f1a',dirty*.7)+'b0');
  c.fillStyle=g;c.fillRect(0,top,W,H-top);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=W*(.05+i*.18)+Math.sin(t*.4+i)*30;const rg=c.createLinearGradient(x,top,x-80,H);rg.addColorStop(0,'rgba(200,240,255,.22)');rg.addColorStop(1,'rgba(200,240,255,0)');c.fillStyle=rg;c.beginPath();c.moveTo(x,top);c.lineTo(x+44,top);c.lineTo(x-60,H);c.lineTo(x-120,H);c.fill();}c.restore();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.6;c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,top+Math.sin(x*.03+t*2)*3);c.stroke();
  c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<9;i++){const y=H-((t*35+i*97)%(H*.8));c.beginPath();c.arc(W*(.08+i*.1)+Math.sin(t+i)*6,y,1.5+i%3,0,7);c.fill();}}
 traffic(c,W,H,g){const y=H*g.hz+H*.062,S=clamp(W/760,.9,2);this.cars.forEach((k,i)=>{const x=k.x*W,d=k.v>0?1:-1;c.save();c.translate(x,y);c.scale(d*S,S);E(c,0,1,22,4,'rgba(0,0,0,.25)');c.fillStyle=k.c;c.beginPath();c.roundRect(-20,-12,40,11,3);c.fill();c.beginPath();c.roundRect(-11,-20,22,10,4);c.fill();c.fillStyle='rgba(180,220,255,.85)';c.fillRect(-9,-18,8,7);c.fillRect(1,-18,8,7);c.fillStyle='#ffe9a0';c.fillRect(18,-9,3,3);c.fillStyle='#222';[-11,11].forEach(w=>{c.beginPath();c.arc(w,0,4.5,0,7);c.fill();c.fillStyle='#999';c.beginPath();c.arc(w,0,1.8,0,7);c.fill();c.fillStyle='#222';});c.restore();
   if(this.sim.poll>40){c.fillStyle='rgba(90,90,90,'+this.sim.poll/300+')';c.beginPath();c.arc(x-d*26*S,y-6*S-Math.sin(this.t*2+i)*3,(5+this.sim.poll/20)*S*.7,0,7);c.fill();}});
  if(this.sim.poll>30){c.fillStyle='rgba(120,110,90,'+Math.min(.4,this.sim.poll/240)+')';c.fillRect(0,0,W,H);}}
 weather(c,W,H,e,cold,B){const rain=clamp((e.rain-55)/45,0,1),snow=B.aquatic?0:cold,dust=B.name==='Desert'&&e.rain<25?1:0;
  const want=Math.round(rain*140)+Math.round(snow*120)+(dust?40:0),typ=snow>.2?'s':rain>0?'r':dust?'d':'';
  while(this.parts.length<want&&typ)this.parts.push({x:rnd()*W,y:rnd()*H,v:typ==='r'?500+rnd()*200:typ==='s'?40+rnd()*40:200+rnd()*100,t:typ});this.parts.length=Math.min(this.parts.length,want);
  for(const p of this.parts){p.y+=p.v*.016*(p.t==='d'?0:1);p.x+=(p.t==='d'?p.v*.016:Math.sin(this.t+p.y)*(p.t==='s'?.4:0)-(p.t==='r'?1.5:0));if(p.y>H){p.y=-5;p.x=rnd()*W;}if(p.x>W)p.x=0;if(p.x<0)p.x=W;
   if(p.t==='r'){c.strokeStyle='rgba(180,210,255,.6)';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+2,p.y+12);c.stroke();}else if(p.t==='s'){c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(p.x,p.y,2,0,7);c.fill();}else{c.fillStyle='rgba(230,200,140,.35)';c.fillRect(p.x,(p.y%H),14,1.5);}}}
 start(){if(this.on)return;this.on=true;let last=performance.now();const loop=n=>{if(!this.on)return;const dt=Math.min(.05,(n-last)/1000);last=n;try{this.frame(dt);}catch(e){console.error(e);}requestAnimationFrame(loop);};requestAnimationFrame(loop);}
 stop(){this.on=false;}
};})();
