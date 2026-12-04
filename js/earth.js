/* Procedural rotating 3D-style Earth drawn on canvas: continents, independent cloud layer, atmosphere glow, lighting, clickable biome markers. */
(function(){
const LAND=[[-100,45,35,22],[-60,-15,15,28],[15,52,18,10],[20,5,20,30],[90,48,50,22],[78,22,8,10],[135,-25,17,10],[-40,72,12,7],[110,-2,10,5],[-150,62,12,8]];
const N=170,RAD=Math.PI/180;
TW.Earth=class{
 constructor(cv,onPick){this.cv=cv;this.c=cv.getContext('2d');this.onPick=onPick;this.rot=0;this.zoom=1;this.t=0;this.drag=null;this.anim=null;this.on=false;
  this.off=document.createElement('canvas');this.off.width=this.off.height=N;this.oc=this.off.getContext('2d');this.img=this.oc.createImageData(N,N);
  this.stars=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),p:Math.random()*6}));this.pre=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2-1,y=(j+.5)/N*2-1,r2=x*x+y*y;if(r2>=1){this.pre.push(null);continue;}
   const z=Math.sqrt(1-r2),lat=Math.asin(-y),lon=Math.atan2(x,z),l=Math.max(.1,Math.min(1,-.5*x-.4*y+.75*z));this.pre.push({lat,lon,l,z,x,y});}
  cv.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,r:this.rot,moved:0};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(this.drag){this.drag.moved+=Math.abs(e.movementX);this.rot=this.drag.r-(e.clientX-this.drag.x)*.006;}});
  cv.addEventListener('pointerup',e=>{const d=this.drag;this.drag=null;if(d&&d.moved<5)this.click(e);});
  cv.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(.7,Math.min(1.8,this.zoom*(e.deltaY<0?1.08:.93)));},{passive:false});}
 geom(){const W=this.cv.clientWidth,H=this.cv.clientHeight;return{W,H,R:Math.min(W,H)*.34*this.zoom*(this.anim?1+this.anim.k*1.6:1),cx:W*.5,cy:H*.55};}
 proj(b,g){const lo=b.lon*RAD-this.rot,la=b.lat*RAD,x=Math.cos(la)*Math.sin(lo),y=-Math.sin(la),z=Math.cos(la)*Math.cos(lo);return{x:g.cx+x*g.R,y:g.cy+y*g.R,vis:z>.05};}
 click(e){const g=this.geom(),r=this.cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
  for(const k in TW.BIOMES){const p=this.proj(TW.BIOMES[k],g);if(p.vis&&Math.hypot(p.x-mx,p.y-my)<16){this.pick(k);return;}}}
 pick(k){if(this.anim)return;this.anim={k:0,from:this.rot,to:TW.BIOMES[k].lon*RAD,key:k};}
 land(lon,lat){if(lat<-72)return 2;if(lat>80)return 2;for(const[a,b,rx,ry]of LAND){const dx=((lon-a+540)%360)-180,w=1+.18*Math.sin(lat*.35+lon*.21)+.1*Math.sin(lat*.8-lon*.5);if((dx/rx)**2+((lat-b)/ry)**2<w)return 1;}return 0;}
 frame(dt){this.t+=dt;if(this.anim){const a=this.anim;a.k=Math.min(1,a.k+dt/.9);this.rot=a.from+(a.to-a.from)*a.k;if(a.k>=1){const key=a.key;this.anim=null;this.onPick(key);}}
  else if(!this.drag)this.rot+=dt*.12;
  const d=this.img.data,cr=this.t*.04;
  for(let p=0;p<this.pre.length;p++){const q=this.pre[p],o=p*4;if(!q){d[o+3]=0;continue;}
   const lonD=(q.lon+this.rot)/RAD,latD=q.lat/RAD,L=this.land(lonD,latD);let r,g,b;
   if(L===2){r=235;g=242;b=248;}else if(L===1){const a=Math.abs(latD);if(a<12){r=40;g=125;b=60;}else if(a<32&&Math.sin(lonD*.1+latD*.3)>.1){r=200;g=165;b=95;}else if(a>60){r=225;g=235;b=240;}else{r=80;g=145;b=70;}}else{r=14;g=70;b=135;}
   const lr=q.lon+this.rot+cr*3,cl=Math.sin(lr*3.1+q.lat*2.3)+.7*Math.sin(lr*5.7-q.lat*4.1)+.5*Math.sin(q.lat*7+lr*2);const ca=Math.max(0,Math.min(1,(cl-.9)*1.2))*.85;
   const sh=.25+.85*q.l,rim=1-Math.pow(1-q.z,3)*.5;r=(r*(1-ca)+255*ca)*sh*rim;g=(g*(1-ca)+255*ca)*sh*rim;b=(b*(1-ca)+255*ca)*sh*rim;
   if(L===0&&q.l>.85&&ca<.2){r+=50;g+=60;b+=50;}d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=255;}
  this.oc.putImageData(this.img,0,0);const{W,H,R,cx,cy}=this.geom(),dpr=devicePixelRatio||1;
  if(this.cv.width!==W*dpr||this.cv.height!==H*dpr){this.cv.width=W*dpr;this.cv.height=H*dpr;}
  const c=this.c;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  this.stars.forEach(s=>{c.fillStyle='rgba(255,255,255,'+(.3+.4*Math.sin(this.t+s.p))+')';c.fillRect(s.x*W,s.y*H,1.5,1.5);});
  const gl=c.createRadialGradient(cx,cy,R*.95,cx,cy,R*1.28);gl.addColorStop(0,'rgba(120,200,255,.55)');gl.addColorStop(1,'rgba(120,200,255,0)');c.fillStyle=gl;c.beginPath();c.arc(cx,cy,R*1.28,0,7);c.fill();
  c.imageSmoothingEnabled=true;c.drawImage(this.off,cx-R,cy-R,R*2,R*2);
  for(const k in TW.BIOMES){const b=TW.BIOMES[k],p=this.proj(b,this.geom());if(!p.vis)continue;const pu=4+2*Math.sin(this.t*3);
   c.fillStyle='rgba(242,166,90,.35)';c.beginPath();c.arc(p.x,p.y,pu+6,0,7);c.fill();c.fillStyle='#f2a65a';c.beginPath();c.arc(p.x,p.y,5,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();
   if(!this.anim){c.fillStyle='#fff';c.font='12px Figtree,sans-serif';c.fillText(b.name,p.x+10,p.y+4);}}}
 start(){if(this.on)return;this.on=true;let last=performance.now();const loop=n=>{if(!this.on)return;const dt=Math.min(.05,(n-last)/1000);last=n;try{this.frame(dt);}catch(e){console.error(e);}requestAnimationFrame(loop);};requestAnimationFrame(loop);}
 stop(){this.on=false;}
};})();
