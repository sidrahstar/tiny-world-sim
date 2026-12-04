/* Builds "Why is this happening?" explanations from real simulation variables (never random text). */
(function(){
const pc=(a,b)=>b>0?(a-b)/b*100:0,fmt=x=>Math.abs(x)<10?x.toFixed(1):String(Math.round(x));
TW.explain=function(sim,id){
 const s=sim.sp[id],h=sim.hist,old=h[Math.max(0,h.length-31)],n=s.n,prev=old&&old.n[id]!=null?old.n[id]:n;
 const f=s.f||{},o=(old&&old.f[id])||f,pct=prev>0?pc(n,prev):(n>0?100:0),R=[],t=s.d.type,add=(g,x)=>R.push({good:g,t:x});
 const chg=(a,b,name,up,dn)=>{const d=pc(a,b);if(b>0&&Math.abs(d)>6)add(d>0,name+' '+(d>0?up:dn)+' by '+fmt(Math.abs(d))+'%.');};
 if(n<.5&&t!=='P'&&t!=='U')return{n:0,prev,pct:-100,trend:'down',state:'Extinct',reasons:[{good:false,t:'Population fell below the viable minimum and could not recover.'}],text:s.d.name+' are extinct in this ecosystem.'};
 if(t==='P'){chg(f.water,o.water,f.aqua?'Water availability':'Soil moisture','rose','fell');
  if(f.temp<.6)add(false,'Temperature is outside the optimum range (suitability '+fmt(f.temp*100)+'%).');
  if(f.sun<.35)add(false,'Sunlight is low ('+fmt(f.sun*100)+'%), slowing photosynthesis.');
  if(f.fert<.3||f.nut<.4)add(false,'Soil nutrients are limited (fertility '+fmt(f.fert*100)+'%, recycled nutrients '+fmt(f.nut*100)+'%).');
  if(f.dth>0&&f.pred/f.dth>.3)add(false,'Grazing removes '+fmt(f.pred)+' plants/day ('+fmt(f.pred/f.dth*100)+'% of losses).');}
 else if(t==='H'||t==='C'){chg(f.food,o.food,t==='H'?'Food (plant) availability':'Prey availability','rose','fell');
  if(f.food<.5)add(false,(t==='H'?'Food is scarce: only ':'Prey is scarce: only ')+fmt(f.food*100)+'% of needs are met.');else if(f.food>.85)add(true,'Food supply is plentiful.');
  if(t==='H'){if(f.dth>0&&f.pred/f.dth>.35)add(false,'Predation causes '+fmt(f.pred/f.dth*100)+'% of deaths.');if(f.water<.5)add(false,'Water is limited ('+fmt(f.water*100)+'% of needs).');}}
 else if(t==='D'){chg(f.food,o.food,'Dead organic matter supply','rose','fell');}
 else if(t==='U'){chg(f.res,o.res,'Resource availability (food, water, infrastructure)','improved','worsened');
  if(f.housing>.9)add(false,'Housing is nearly full ('+fmt(f.housing*100)+'% of capacity).');else if(f.housing<.6)add(true,'Housing capacity has room to grow.');
  add(f.mig>=0,f.mig>=0?'Net migration is positive (+'+fmt(f.mig)+'/day).':'People are migrating away ('+fmt(f.mig)+'/day).');}
 if(t!=='U'&&n/Math.max(1,f.k)>.9)add(false,'Population is at carrying capacity ('+fmt(n)+' of about '+fmt(f.k)+'), so growth stalls.');
 if((f.stress||0)>.3&&t!=='P')add(false,'Environmental stress (heat/cold, pollution) raises mortality ('+fmt(f.stress*100)+'%).');
 if(sim.poll>40)add(false,'Pollution is high ('+fmt(sim.poll)+'%).');
 const net=(f.b||0)-(f.dth||0)+(f.mig||0);add(net>=0,'Births '+fmt(f.b||0)+'/day vs deaths '+fmt(f.dth||0)+'/day.');
 const trend=pct>3?'up':pct<-3?'down':'flat',state=net>=0&&(f.stress||0)<.3?'Favourable':net>=0?'Stressed':'Unfavourable';
 const verb=trend==='up'?'increased':trend==='down'?'decreased':'stayed roughly stable';
 const key=R.filter(r=>trend==='down'?!r.good:trend==='up'?r.good:true).slice(0,2).map(r=>r.t).join(' ');
 return{n,prev,pct,trend,state,reasons:R,text:s.d.name+' '+verb+(trend==='flat'?'':' by '+fmt(Math.abs(pct))+'%')+' over 30 days. '+key};
};
})();
