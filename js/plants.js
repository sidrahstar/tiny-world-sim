/* Detailed, season-aware procedural plants. Drawn with ground at y=0, ~100px tall at scale 1. */
(function(){
const{sh,E,L,T}=TW.U,R=(s)=>{const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x);};
const mixc=TW.U.mix;
const AUT=['#d9822b','#c0392b','#e0b030','#b5651d'];
function canopy(c,cx,cy,r,col,ph,lobes,autumn){
 const n=lobes||9,pos=[];for(let i=0;i<n;i++){const a=i/n*6.283+R(ph+i)*.6,d=r*(.15+.5*R(ph*2+i)),rr=r*(.38+.22*R(ph*3+i));pos.push([cx+Math.cos(a)*d*1.25,cy+Math.sin(a)*d*.8,rr]);}
 const pc=(i)=>autumn?AUT[Math.floor(R(ph+i*3)*4)]:col;
 pos.forEach((p,i)=>E(c,p[0],p[1]+2,p[2],p[2]*.92,sh(pc(i),-.32)));
 pos.forEach((p,i)=>E(c,p[0]-1,p[1]-1,p[2]*.88,p[2]*.82,sh(pc(i),-.08)));
 pos.forEach((p,i)=>E(c,p[0]-p[2]*.25,p[1]-p[2]*.3,p[2]*.5,p[2]*.4,sh(pc(i),.22)));
 for(let i=0;i<7;i++)E(c,cx-r*.5+R(ph+i*5)*r*.9,cy-r*.6+R(ph+i*7)*r*.5,2.2,1.6,sh(col,.4));}
function trunk(c,h,w,col){c.fillStyle=col||'#5b3a24';c.beginPath();c.moveTo(-w*1.5,0);c.quadraticCurveTo(-w*.6,-h*.15,-w*.55,-h);c.lineTo(w*.55,-h);c.quadraticCurveTo(w*.6,-h*.15,w*1.5,0);c.fill();
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.moveTo(w*.2,0);c.lineTo(w*1.5,0);c.quadraticCurveTo(w*.6,-h*.15,w*.55,-h);c.lineTo(w*.1,-h);c.fill();
 c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-w*.3+i*w*.3,-2);c.lineTo(-w*.2+i*w*.3,-h*.8);c.stroke();}}
function branch(c,x,y,len,ang,d,w,sw,snow){if(d<=0||len<3)return;const x2=x+Math.sin(ang+sw*.02)*len,y2=y-Math.cos(ang+sw*.02)*len;L(c,x,y,x2,y2,w,'#4a3220');if(snow&&d<3)L(c,x-1,y-1,x2+1,y2-1,1.2,'rgba(255,255,255,.9)');
 branch(c,x2,y2,len*.72,ang-.5-R(d+len)*.3,d-1,w*.7,sw,snow);branch(c,x2,y2,len*.72,ang+.45+R(d*2+len)*.3,d-1,w*.7,sw,snow);}
function tree(c,o){const{id,key,col,ph,se,amp,cold,sw}=o,seas=amp>5,bare=se===3&&seas,aut=se===2&&seas,spr=se===0&&seas;
 let leaf=spr?mixc(col,'#a6e060',.35):col;
 if(id==='acacia'){trunk(c,52,3,'#5a4630');L(c,0,-48,-18,-64,3,'#5a4630');L(c,0,-48,16,-66,3,'#5a4630');L(c,-18,-64,-30,-70,2,'#5a4630');
  [[-12,-70,34,9],[16,-72,30,8],[0,-80,26,7]].forEach(e=>{E(c,e[0]+sw,e[1]+3,e[2],e[3],sh(leaf,-.3));E(c,e[0]+sw,e[1],e[2]*.95,e[3]*.85,sh(leaf,.05));E(c,e[0]+sw-4,e[1]-2,e[2]*.5,e[3]*.4,sh(leaf,.25));});return;}
 const rf=key==='rainforest',ur=key==='urban',H=rf?120:ur?52:66,Wd=rf?5:ur?3:5;
 if(rf){c.fillStyle='#4a3220';c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(-6,-20,-4,-40);c.lineTo(4,-40);c.quadraticCurveTo(6,-20,14,0);c.fill();}
 trunk(c,H,Wd);
 if(bare){branch(c,0,-H+4,26,-.35,4,3.2,sw,o.cold>.1||se===3);branch(c,0,-H+4,24,.4,4,3,sw,o.cold>.1||se===3);branch(c,0,-H*.6,16,.9,3,2,sw,false);branch(c,0,-H*.55,16,-.9,3,2,sw,false);return;}
 const R0=rf?46:ur?24:34;
 if(rf){for(let i=0;i<4;i++)L(c,-30+i*20,-H+10,-30+i*20+Math.sin(o.t+i)*2,-H+34+i*6,1.5,'#3d8a3a');}
 canopy(c,sw*1.3,-H-R0*.35,R0,leaf,ph,rf?12:10,aut);
 if(spr&&id==='tree'&&key==='temperate')for(let i=0;i<14;i++)E(c,sw+(R(ph+i)-.5)*R0*1.8,-H-R0*.4+(R(ph+i*2)-.5)*R0,1.8,1.8,i%2?'#ffd6e7':'#fff');}
function shrub(c,o){const{id,key,col,ph,se,amp,sw}=o,wint=se===3&&amp>5;
 if(id==='fern'){for(let i=0;i<9;i++){const a=-2.6+i*.65,len=26+R(ph+i)*14,ex=Math.cos(a)*len+sw*.6,ey=Math.sin(a)*len*.9-4;c.strokeStyle=sh(col,-.15);c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(ex*.5,ey-10,ex,ey+(ey>-8?6:0));c.stroke();
   for(let k=1;k<7;k++){const f=k/7,px=ex*f,py=(ey-10*(1-f)*f*2)*f*.9+0;L(c,px,py,px+3,py-4,1.4,sh(col,k%2?.1:0));L(c,px,py,px-3,py-4,1.4,sh(col,k%2?0:.1));}}return;}
 if(id==='dwarf'){for(let i=0;i<6;i++){const a=-1.2+i*.5;L(c,0,0,Math.cos(a)*14+sw*.3,-Math.abs(Math.sin(a))*14,1.6,'#6a4a38');for(let k=0;k<4;k++)E(c,Math.cos(a)*(5+k*3)+sw*.3,-Math.abs(Math.sin(a))*(5+k*3),2,1.4,wint?'#9a8070':sh(col,k*.06));}return;}
 if(key==='desert'){for(let i=0;i<7;i++){const a=-.9+i*.3,len=14+R(ph+i)*8;L(c,0,0,Math.sin(a)*len+sw*.3,-Math.cos(a)*len,1.4,'#7a6a48');for(let k=1;k<5;k++)E(c,Math.sin(a)*len*k/4+sw*.3,-Math.cos(a)*len*k/4,2.2,1.2,sh(col,k*.05));}return;}
 const lc=se===0&&amp>5?mixc(col,'#a6e060',.3):se===2&&amp>5?mixc(col,'#c9782b',.5):col;
 if(wint){for(let i=0;i<7;i++){const a=-1.1+i*.37;L(c,0,0,Math.sin(a)*18,-Math.cos(a)*20,1.3,'#5a4030');}E(c,0,-2,12,3,'rgba(255,255,255,.7)');return;}
 [[-9,-6,9],[9,-6,10],[0,-11,11],[-3,-4,8]].forEach((b,i)=>{E(c,b[0]+sw*.4,b[1]+2,b[2],b[2]*.85,sh(lc,-.3));E(c,b[0]+sw*.4-1,b[1],b[2]*.85,b[2]*.75,sh(lc,-.05));E(c,b[0]+sw*.4-b[2]*.25,b[1]-b[2]*.3,b[2]*.4,b[2]*.3,sh(lc,.25));});
 if(se!==0&&key==='temperate')for(let i=0;i<7;i++)E(c,-10+R(ph+i)*20,-14+R(ph+i*2)*10,1.5,1.5,'#c0392b');}
function flower(c,o){const{col,ph,se,amp,sw}=o;if(se===3&&amp>5){L(c,0,0,sw*.4,-8,1.2,'#8a7a5a');return;}
 [[-7,22],[0,30],[7,18]].forEach(([x,h],i)=>{const hx=x+sw*.8,hy=-h;c.strokeStyle='#3d7a3a';c.lineWidth=1.8;c.beginPath();c.moveTo(x*.6,0);c.quadraticCurveTo(x*.6,-h*.5,hx,hy);c.stroke();E(c,x*.6+3,-h*.35,4,1.6,'#4a9a44',-.5);
  const n=7;for(let k=0;k<n;k++){const a=k/n*6.283+ph;E(c,hx+Math.cos(a)*4,hy+Math.sin(a)*4,3.2,2,i===1?sh(col,.2):col,a);}E(c,hx,hy,2.2,2.2,'#f4d03f');});}
function grass(c,o){const{col,key,ph,se,amp,sw}=o,sav=key==='grassland',h0=sav?30:20;let g=col;if(se===2&&amp>5)g=mixc(col,'#b89a3a',.6);if(se===3&&amp>5)g=mixc(col,'#a89a70',.7);if(se===0&&amp>5)g=mixc(col,'#8fe05a',.25);
 for(let i=-4;i<=4;i++){const h=h0*(.6+.5*R(ph+i)),x=i*2.6;c.fillStyle=sh(g,i%2?-.15:.05);c.beginPath();c.moveTo(x-1.4,0);c.quadraticCurveTo(x+sw*.5,-h*.6,x+sw*.9+i*.8,-h);c.quadraticCurveTo(x+1+sw*.4,-h*.5,x+1.4,0);c.fill();if(sav&&i%2===0)E(c,x+sw*.9+i*.8,-h-1,1.2,3,'#e8d27a',.2);}}
function cactus(c,o){const{col,ph,sw}=o,g=c.createLinearGradient(-6,0,6,0);g.addColorStop(0,sh(col,.15));g.addColorStop(.5,col);g.addColorStop(1,sh(col,-.3));
 const part=(x1,y1,x2,y2,w)=>{c.strokeStyle=g;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
 part(0,0,0,-52,11);c.strokeStyle=g;c.lineWidth=6;c.beginPath();c.moveTo(-3,-22);c.lineTo(-17,-22);c.quadraticCurveTo(-21,-24,-21,-34);c.stroke();c.beginPath();c.moveTo(3,-30);c.lineTo(15,-30);c.quadraticCurveTo(19,-32,19,-42);c.stroke();
 c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=.8;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*2.5,-2);c.lineTo(i*2.5,-52);c.stroke();}
 for(let i=0;i<8;i++)E(c,-3+(i%2)*6,-8-i*5.5,.7,.7,'#f6efc8');E(c,0,-58,4,3,'#f06292');E(c,-21,-36,3,2.5,'#f9a8c8');}
function moss(c,o){const{id,col,ph,se,amp}=o;if(id==='lichen'){E(c,0,-1,13,6,'#8a8a86');E(c,-2,-6,9,5,'#9a9a94');for(let i=0;i<9;i++){const x=-9+R(ph+i)*18,y=-2-R(ph+i*3)*8;E(c,x,y,2.6+R(i+ph)*2,1.8,i%3?col:'#e8b04a');}return;}
 const g=se===3&&amp>5?mixc(col,'#dfe8e0',.4):col;[[-9,-3,9,5],[3,-4,11,6.5],[11,-2,7,4]].forEach((m,i)=>{E(c,m[0],m[1]+1,m[2],m[3],sh(g,-.3));E(c,m[0],m[1],m[2]*.9,m[3]*.85,sh(g,.0));E(c,m[0]-2,m[1]-m[3]*.3,m[2]*.5,m[3]*.4,sh(g,.25));});for(let i=0;i<10;i++)E(c,-12+R(ph+i)*26,-1-R(ph+i*2)*7,.9,.9,sh(g,.35));}
function aqua(c,o){const{id,key,col,ph,t}=o,w=Math.sin(t*1.4+ph);
 if(id==='kelp'){c.strokeStyle=sh(col,-.1);c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(10*w,-30,-12*w,-60,6*w,-95);c.stroke();for(let k=1;k<6;k++){const f=k/6,x=Math.sin(f*3+t*1.4+ph)*8*f,y=-95*f;E(c,x+6,y,7,2.4,sh(col,.1),.5-k*.08);E(c,x-6,y-6,6,2.2,sh(col,.0),-.5);E(c,x,y-3,2.5,2.5,'#c9b24a');}return;}
 if(id==='reed'){for(let i=-2;i<=2;i++){const x=i*5,h=60+R(ph+i)*26,sx=Math.sin(t+ph+i)*3;c.strokeStyle=sh(col,i%2?0:-.2);c.lineWidth=2.2;c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+sx,-h*.6,x+sx*1.6,-h);c.stroke();if(i%2===0){E(c,x+sx*1.5,-h+8,2.6,8,'#6a3d1f');L(c,x+sx*1.6,-h+16,x+sx*1.6,-h,1,'#7a8f3a');}}return;}
 if(id==='algae'){for(let i=-3;i<=3;i++){c.strokeStyle=sh(col,i%2?.1:-.1);c.lineWidth=1.8;c.beginPath();c.moveTo(i*3.5,0);c.bezierCurveTo(i*3.5+6*w,-14,i*3.5-6*w,-28,i*3.5+4*w,-42-R(ph+i)*14);c.stroke();}return;}
 for(let i=-4;i<=4;i++){const h=34+R(ph+i)*22;c.strokeStyle=sh(col,i%2?.15:-.1);c.lineWidth=2.4;c.beginPath();c.moveTo(i*3,0);c.quadraticCurveTo(i*3+9*w,-h*.55,i*3+4*w*Math.sign(i||1),-h);c.stroke();}}
function fungus(c,o){const{id,key,ph}=o,red=id==='fung'&&key!=='arctic',cap=red?'#c0392b':id==='fung'?'#c9b79a':'#d8c9a8';
 [[-8,12,6],[2,17,8],[10,10,5]].forEach(([x,h,r],i)=>{c.fillStyle='#f1e8d4';c.fillRect(x-1.6,-h,3.2,h);E(c,x,-h,r,r*.7,cap);E(c,x,-h+1.5,r*.85,r*.25,'rgba(0,0,0,.25)');if(red)for(let k=0;k<3;k++)E(c,x-r*.4+k*r*.4,-h-r*.25+(k%2)*2,1.1,1.1,'#fff');else E(c,x-r*.25,-h-r*.3,r*.4,r*.2,'rgba(255,255,255,.4)');});}
TW.Plants={draw(c,o){switch(o.sh){case'tree':tree(c,o);break;case'shrub':shrub(c,o);break;case'flower':flower(c,o);break;case'grass':grass(c,o);break;case'cactus':cactus(c,o);break;case'moss':moss(c,o);break;case'aqua':aqua(c,o);break;case'fungus':fungus(c,o);break;default:return false;}return true;},
 isPlant:s=>['tree','shrub','flower','grass','cactus','moss','aqua','fungus'].includes(s)};
})();
