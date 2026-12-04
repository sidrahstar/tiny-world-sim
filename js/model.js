/* Ecosystem simulation engine (no rendering code). One step = one simulated day. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
TW.clamp=clamp;
TW.seasonIndex=day=>Math.floor(((day%365)+365)%365/91.25); // day 0 = first day of spring
class Sim{
 constructor(key,saved){this.key=key;this.B=TW.BIOMES[key];this.reset();if(saved)this.load(saved);}
 reset(){const B=this.B;this.day=0;this.env={...B.env};this.shocks=[];this.nut=.7;this.moist=.6;this.poll=B.env.poll;this.sp={};this.order=[];this.hist=[];this.log=[];this.stats={};this.humanLoad=.5;const E0=B.env;this.ref={moist:clamp((.65*E0.rain+.35*E0.water)/100*(1-.012*Math.max(0,E0.temp-25)),.05,1),sun:.3+.7*E0.sun/100,fert:.3+.7*E0.fert/100,water:Math.max(10,E0.water)};
  B.sp.forEach(d=>this.addSp(d,d.n0));this.note('Simulation started in the '+B.name.toLowerCase()+'.');this.measure();this.record();}
 addSp(d,n){d={...d,eats:[...d.eats]};this.sp[d.id]={d,n,k0:d.type==='U'?d.n0*2.2:d.n0*1.5,extinct:false,f:{b:0,dth:0,pred:0,food:1,water:1,temp:1,stress:0,k:d.n0*1.5}};this.order.push(d.id);}
 note(msg){this.log.unshift({day:this.day,msg});if(this.log.length>200)this.log.pop();}
 addShock(k,v,days){this.shocks.push({k,v,days});}
 eff(){const e={...this.env};e.temp+=this.B.amp*Math.sin(2*Math.PI*(this.day-30)/365);
  for(const s of this.shocks)e[s.k]+=s.v;
  for(const k in e)e[k]=k==='temp'?clamp(e[k],-45,60):clamp(e[k],k==='habitat'?5:0,100);return e;}
 step(){
  const e=this.eff(),B=this.B,sp=this.sp,hab=e.habitat/100;
  const tgt=clamp((.65*e.rain+.35*e.water)/100*(1-.012*Math.max(0,e.temp-25)),0,1);
  this.moist+=.15*(tgt-this.moist);
  const G={P:[],H:[],C:[],D:[],U:[]};this.order.forEach(i=>G[sp[i].d.type].push(sp[i]));
  const stressT=clamp((Math.abs(e.temp-B.topt)-B.tw)/B.tw,0,1),envStress=clamp(stressT*.8+this.poll*.004,0,1);
  const delta={};let dead=0,growth=0,pK=0;
  const graze={};G.H.forEach(h=>{const eaten=h.d.eats.filter(i=>sp[i]);eaten.forEach(i=>graze[i]=(graze[i]||0)+.004*h.n/eaten.length);});
  // PLANTS: logistic growth scaled by sunlight, temperature, water, fertility, recycled nutrients; minus mortality and grazing
  G.P.forEach(s=>{const aq=s.d.shape==='aqua',gW=aq?e.water/100:this.moist,tS=Math.exp(-Math.pow((e.temp-B.topt)/B.tw,2));
   const rel=aq?e.water/this.ref.water:this.moist/this.ref.moist,r=3*s.d.r*tS*Math.min(1.2,rel)*Math.min(1.2,(.3+.7*e.sun/100)/this.ref.sun)*Math.min(1.2,(.3+.7*e.fert/100)/this.ref.fert)*(.5+.5*Math.min(1,this.nut))*(1-.006*this.poll);
   const k=Math.max(1,s.k0*hab);const birth=Math.max(0,r*s.n*(1-s.n/k))+.0003*k*tS*gW;
   const mort=s.n*(.004+.03*clamp(.5-rel,0,.5)*.06+.02*clamp(.3-tS,0,1)+.0002*this.poll),gr=Math.min((graze[s.d.id]||0)*s.n/(s.n+.15*k),s.n*.3),over=s.n>k?(s.n-k)*.05:0;
   delta[s.d.id]=birth-mort-gr-over;s.f={b:birth,dth:mort+gr+over,pred:gr,food:gW,water:gW,temp:tS,stress:1-tS,k,sun:e.sun/100,fert:e.fert/100,nut:this.nut,aqua:aq};
   dead+=mort;growth+=birth;pK+=k;});
  // HERBIVORES: births limited by food, water, carrying capacity; deaths from starvation, stress, predation
  G.H.forEach(s=>{const k=Math.max(1,s.k0*hab),food=s.d.eats.map(i=>sp[i]).filter(Boolean);
   const avail=food.reduce((a,b)=>a+b.n,0)/(food.reduce((a,b)=>a+Math.max(1,b.f.k||b.k0),0)||1),fr=clamp(avail/.3,0,1);
   const wF=.5*clamp(e.water/(.75*this.ref.water),0,1)+.5*clamp(this.moist/(.75*this.ref.moist),0,1);let kills=0;
   G.C.forEach(c=>{if(c.d.eats.includes(s.d.id))kills+=.06*c.n*(s.n/(s.n+.25*k))/Math.max(1,c.d.eats.length);});kills=Math.min(kills,s.n*.4);
   const birth=Math.max(0,s.d.r*s.n*fr*wF*(1-s.n/k)*(1-envStress*.6)),mort=s.n*(.004+.03*Math.pow(1-fr,2)+.03*envStress+.02*(1-wF));
   delta[s.d.id]=birth-mort-kills;s.f={b:birth,dth:mort+kills,pred:kills,food:fr,avail,water:wF,temp:1-stressT,stress:envStress,k};dead+=mort+kills;});
  // CARNIVORES: births follow prey availability (saturating), deaths rise when prey are scarce
  G.C.forEach(s=>{const k=Math.max(1,s.k0*hab),prey=s.d.eats.map(i=>sp[i]).filter(p=>p&&p.n>0);
   const idx=clamp(prey.reduce((a,p)=>a+p.n/(p.n+.25*Math.max(1,p.k0*hab)),0)/Math.max(1,s.d.eats.length)*2,0,1);
   const birth=Math.max(0,s.d.r*s.n*idx*(1-s.n/k)*(1-envStress*.6)),mort=s.n*(.005+.03*clamp(1-idx,0,1)+.03*envStress);
   delta[s.d.id]=birth-mort;s.f={b:birth,dth:mort,pred:0,food:idx,water:1,temp:1-stressT,stress:envStress,k};dead+=mort;});
  // HUMANS (urban): births limited by housing + resources, pollution-driven deaths, quality-driven migration
  G.U.forEach(s=>{const infra=.5+e.human/100,cap=Math.max(50,s.k0*hab*infra);
   const pk=G.P.reduce((a,p)=>a+p.n,0)/(G.P.reduce((a,p)=>a+Math.max(1,p.f.k||p.k0),0)||1);
   const food=.5+.5*clamp(pk/.5,0,1),wat=clamp(e.water/60,0,1),res=(food+wat+clamp(infra/.9,0,1))/3,qual=.5*res+.5*(1-this.poll/100);
   const birth=Math.max(0,.00035*s.n*(1-s.n/cap)*(.5+.5*res)*(1-.004*this.poll)),mort=s.n*(.00018+.0006*this.poll/100+.0006*(1-res));
   const mig=s.n*.0008*(.5*qual+.5*clamp(1-s.n/cap,-1,1)-.45);
   delta[s.d.id]=birth-mort+mig;s.f={b:birth,dth:mort,mig,res,food,water:wat,k:cap,housing:s.n/cap,stress:this.poll/100,temp:1};
   this.env.habitat=Math.max(15,this.env.habitat-.004*(e.human/100)*(s.n/cap));this.humanLoad=s.n/cap;});
  // DECOMPOSERS: grow with dead-matter supply and recycle it into soil nutrients
  const tot=this.order.reduce((a,i)=>a+sp[i].n,0)||1;
  G.D.forEach(s=>{const k=Math.max(1,s.k0*hab),sub=clamp(dead/(.012*tot+1),0,1.2);
   const birth=s.d.r*s.n*(1-s.n/(k*(.4+.6*sub))),mort=s.n*(.006+.0002*this.poll);
   delta[s.d.id]=birth-mort;s.f={b:Math.max(0,birth),dth:mort,pred:0,food:sub,water:1,temp:1,stress:this.poll/100,k};
   this.nut+=.006*clamp(s.n/s.k0,0,1.5)*sub;});
  this.nut=clamp(this.nut-.8*growth/(pK||1),0,1.2);
  const polT=e.poll+(B.urban?e.human/100*clamp(this.humanLoad,0,1.5)*45:e.human*.12);this.poll+=.05*(clamp(polT,0,100)-this.poll);
  for(const id of this.order){const s=sp[id],was=s.n;s.n=Math.max(0,s.n+(delta[id]||0));
   if(s.d.type!=='P'&&s.d.type!=='U'&&s.n<.5&&!s.extinct){s.n=0;s.extinct=true;this.note(s.d.name+' went extinct in this ecosystem.');}
   if(!isFinite(s.n))s.n=was;}
  this.shocks=this.shocks.filter(s=>--s.days>0);
  const old=TW.seasonIndex(this.day);this.day++;const nw=TW.seasonIndex(this.day);if(old!==nw)this.note(TW.SEASONS[nw]+' begins.');
  this.measure();this.record();
 }
 record(){const n={},f={};this.order.forEach(i=>{n[i]=this.sp[i].n;f[i]=this.sp[i].f;});
  const e=this.eff();this.hist.push({day:this.day,n,f,e:{temp:e.temp,rain:e.rain,water:this.stats.water,soil:this.stats.soil,poll:this.poll,health:this.stats.health}});if(this.hist.length>1500)this.hist.shift();}
 /* Ecosystem health = weighted mean of 7 measurable indicators (each 0..1) */
 measure(){const sp=this.sp,e=this.eff(),wild=this.order.filter(i=>sp[i].d.type!=='U'),alive=wild.filter(i=>sp[i].n>=.5);
  const tot=alive.reduce((a,i)=>a+sp[i].n,0)||1,H=-alive.reduce((a,i)=>{const p=sp[i].n/tot;return a+p*Math.log(p);},0);
  const bio=wild.length?.5*alive.length/wild.length+.5*(alive.length>1?H/Math.log(alive.length):0):0;
  const pl=this.order.filter(i=>sp[i].d.type==='P').map(i=>sp[i]),veg=clamp(pl.reduce((a,s)=>a+s.n/Math.max(1,s.f.k||s.k0),0)/(pl.length||1)/.6,0,1);
  const wq=clamp(1-this.poll/110,0,1)*(.6+.4*e.water/100),soil=clamp(e.fert/100*(.5+.5*this.nut)*(1-.004*this.poll)+.15,0,1);
  const old=this.hist[Math.max(0,this.hist.length-31)];let v=0,c=0;if(old)alive.forEach(i=>{const o=old.n[i];if(o>1){v+=Math.abs(sp[i].n-o)/o;c++;}});
  const stab=1-clamp((c?v/c:0)/.5,0,1),parts={biodiversity:bio,water:wq,soil,vegetation:veg,stability:stab,pollution:1-this.poll/100,habitat:e.habitat/100};
  const W={biodiversity:.2,water:.12,soil:.12,vegetation:.16,stability:.14,pollution:.14,habitat:.12};let h=0;for(const k in W)h+=W[k]*parts[k];
  const grp=t=>this.order.filter(i=>sp[i].d.type===t);const lost=['P','H','C'].filter(t=>grp(t).length&&grp(t).every(i=>sp[i].n<.5));
  this.stats={health:100*h,parts,biodiv:alive.length+'/'+wild.length,water:100*wq,soil:100*soil,veg:100*veg,collapse:h<.38||lost.length>0||alive.length<wild.length*.5,lost};}
 event(k){const sp=this.sp,E=this.env,list=t=>this.order.map(i=>sp[i]).filter(s=>s.d.type===t),dry=1-this.moist;let m='';
  const kill=(arr,f)=>arr.forEach(s=>s.n*=f);
  switch(k){
  case'drought':this.addShock('rain',-45,120);this.addShock('water',-30,120);m='Drought: rainfall and water availability are reduced for 120 days.'+(E.rain<20?' The area was already arid, so the extra impact is small.':'');break;
  case'flood':this.addShock('rain',40,25);this.addShock('water',30,25);this.addShock('fert',-10,60);kill(list('P').filter(s=>s.d.shape!=='aqua'),.9);kill(list('H'),.93);m='Flood: ground plants and small animals are lost; topsoil nutrients are washed away.';break;
  case'fire':{const f=.15+.6*dry;list('P').forEach(s=>{if(s.d.shape!=='aqua')s.n*=1-f*(s.d.shape==='moss'?.5:1);});kill(list('H'),.85);kill(list('C'),.92);this.nut=Math.min(1.2,this.nut+.25);this.poll=Math.min(100,this.poll+8);m='Forest fire: burned about '+Math.round(f*100)+'% of plants ('+(dry>.5?'dry conditions made it spread fast':'wet vegetation limited the fire')+'). Ash adds nutrients.';break;}
  case'heat':this.addShock('temp',10,30);m='Heatwave: temperature +10°C for 30 days.';break;
  case'cold':this.addShock('temp',-12,30);m='Cold wave: temperature -12°C for 30 days.';break;
  case'disease':{const h=list('H').filter(s=>s.n>0).sort((a,b)=>b.n/b.k0-a.n/a.k0)[0];if(h){const loss=.2+.25*Math.min(1,h.n/h.k0);h.n*=1-loss;m='Disease outbreak hit the most crowded herbivore, '+h.d.name+', killing '+Math.round(loss*100)+'% (dense populations spread disease faster).';}break;}
  case'invasive':if(this.sp.invader){this.sp.invader.n+=20;}else{const plants=list('P').map(s=>s.d.id);this.addSp({id:'invader',name:'Invasive grazers',type:'H',shape:'quad',color:'#c0392b',n0:20,r:.07,eats:plants,info:'A fast-breeding invasive species.'},20);list('C').forEach(c=>c.d.eats.push('invader'));}
   m='Invasive species introduced: fast-breeding grazers compete for plants.';break;
  case'pollute':this.addShock('poll',30,90);m='Pollution incident: pollution +30 for 90 days.';break;
  case'deforest':list('P').filter(s=>s.d.shape==='tree').forEach(s=>s.n*=.6);E.habitat=Math.max(10,E.habitat-15);m='Deforestation: 40% of trees cut and habitat size reduced by 15.';break;
  case'reforest':list('P').filter(s=>s.d.shape==='tree').forEach(s=>s.n=Math.min(s.k0*E.habitat/100,s.n+.25*s.k0));E.habitat=Math.min(100,E.habitat+8);m='Reforestation: trees planted and habitat expanded.';break;
  case'restore':E.habitat=Math.min(100,E.habitat+12);E.poll=Math.max(0,E.poll-15);E.fert=Math.min(100,E.fert+10);m='Habitat restoration: habitat +12, pollution -15, fertility +10.';break;}
  if(m)this.note(m);this.measure();return m;}
 intervene(id,add){const s=this.sp[id];if(!s)return;const k=s.f.k||s.k0;s.n=add?Math.min(k*1.2,s.n+Math.max(2,.1*k)):Math.max(0,s.n-Math.max(2,.1*k));if(add&&s.extinct&&s.n>=1)s.extinct=false;
  this.note((add?'Added ':'Removed ')+'about 10% of '+s.d.name+'.');this.measure();}
 save(){const n={};this.order.forEach(i=>n[i]=this.sp[i].n);return{key:this.key,day:this.day,env:this.env,shocks:this.shocks,nut:this.nut,moist:this.moist,poll:this.poll,n,extra:this.sp.invader?this.sp.invader.d:null,log:this.log.slice(0,60),hist:this.hist.slice(-400)};}
 load(o){try{this.day=o.day;this.env={...this.env,...o.env};this.shocks=o.shocks||[];this.nut=o.nut;this.moist=o.moist;this.poll=o.poll;this.log=o.log||[];this.hist=o.hist||[];
  if(o.extra)this.addSp(o.extra,0);for(const i in o.n)if(this.sp[i]){this.sp[i].n=o.n[i];this.sp[i].extinct=o.n[i]<.5&&this.sp[i].d.type!=='P'&&this.sp[i].d.type!=='U';}this.measure();}catch(err){console.warn('Load failed',err);}}
}
TW.Sim=Sim;
})();
