/* UI controller: screens, controls, panels, events, challenges, save/load, main loop. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=TW.clamp,KEY='tinyworld.v2';
const SPEEDS=[1,3,8,24];let sim=null,world,earth,running=false,speedI=1,acc=0,tab='ctl',selSp=null,webSel=null,chal=null,charts=null,lastUI=0,lastChart=0,lastLog=-1,lastSave=0;
const fmt=x=>Math.abs(x)<10?x.toFixed(1):String(Math.round(x)),esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),3500);}
/* ---- challenges: goal + measurable success criteria ---- */
const sh=(s,shape)=>s.order.map(i=>s.sp[i]).filter(x=>x.d.shape===shape);
const CH=[
 {id:'drought',name:'Save the forest during a drought',biome:'temperate',days:180,desc:'A 180-day drought begins. Keep at least 60% of the oak trees alive until it ends.',setup(s){s.start=s.sp.tree.n;s.addShock('rain',-45,180);s.addShock('water',-30,180);},check(s){const r=s.sp.tree.n/s.start;return{ok:r>=.6,fail:r<.35,txt:'Trees at '+fmt(r*100)+'% of start (need 60%)'};}},
 {id:'desert',name:'Restore vegetation in a desert',biome:'desert',days:240,desc:'Plant cover has been cut in half. Raise vegetation cover above 55% within 240 days.',setup(s){['cactus','shrub'].forEach(i=>s.sp[i].n*=.4);},check(s){return{ok:s.stats.veg>=55,done:true,txt:'Vegetation cover '+fmt(s.stats.veg)+'% (need 55%)'};}},
 {id:'extinct',name:'Prevent a species from going extinct',biome:'grassland',days:300,desc:'A heatwave and a lion die-off threaten the savanna. Keep every species alive for 300 days.',setup(s){s.addShock('temp',9,120);s.sp.lion.n=3;s.sp.hyena.n=4;},check(s){const gone=s.order.filter(i=>s.sp[i].extinct);return{ok:!gone.length,fail:gone.length>0,txt:gone.length?'Lost: '+gone.map(i=>s.sp[i].d.name).join(', '):'All species alive'};}},
 {id:'city',name:'Reduce pollution in a growing city',biome:'urban',days:300,desc:'Bring pollution below 30% within 300 days while keeping at least 90% of the starting population.',setup(s){s.start=s.sp.human.n;s.env.poll=55;s.poll=55;},check(s){const h=s.sp.human.n/s.start;return{ok:s.poll<30&&h>=.9,done:true,txt:'Pollution '+fmt(s.poll)+'% (need <30), population '+fmt(h*100)+'% of start (need 90%)'};}},
 {id:'heat',name:'Maintain biodiversity during a heatwave',biome:'rainforest',days:150,desc:'A long heatwave hits the rainforest. Keep all species alive and biodiversity index above 70%.',setup(s){s.addShock('temp',9,150);},check(s){const gone=s.order.filter(i=>s.sp[i].extinct),b=s.stats.parts.biodiversity;return{ok:!gone.length&&b>=.7,fail:gone.length>2,txt:'Biodiversity '+fmt(b*100)+'% (need 70%), extinct: '+gone.length};}}];
/* ---- start / navigation ---- */
function enter(key,saved,after){try{
 sim=new TW.Sim(key,saved);if(after)after(sim);world.setSim(sim);running=false;$('#playBtn').textContent='Play';
 $('#earthScreen').classList.remove('on');$('#worldScreen').classList.add('on');earth.stop();world.start();const cv=$('#worldCv');cv.classList.remove('enter');void cv.offsetWidth;cv.classList.add('enter');
 $('#biomeTitle').textContent=sim.B.name;buildControls();selSp=null;$('#inspector').hidden=true;webSel=null;charts=null;lastLog=-1;chartsInit();refresh(true);
 }catch(e){console.error(e);toast('Could not start this biome: '+e.message);}}
function toPlanet(){running=false;save();$('#worldScreen').classList.remove('on');$('#earthScreen').classList.add('on');world.stop();earth.start();$('#continueBtn').hidden=!localStorage.getItem(KEY);chal=null;}
function save(){try{if(sim)localStorage.setItem(KEY,JSON.stringify(sim.save()));}catch(e){console.warn('Save failed',e);}}
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&TW.BIOMES[o.key])enter(o.key,o);}catch(e){localStorage.removeItem(KEY);toast('Saved world was corrupted and was cleared.');}}
/* ---- controls ---- */
function buildControls(){const box=$('#sliders');box.innerHTML='';
 for(const k in TW.ENV_LABELS){const[l,u,mn,mx]=TW.ENV_LABELS[k];const d=document.createElement('div');d.className='sl';d.innerHTML='<label for="s_'+k+'">'+l+'</label><input id="s_'+k+'" type="range" min="'+mn+'" max="'+mx+'" step="1" value="'+Math.round(sim.env[k])+'"><output id="o_'+k+'"></output>';box.appendChild(d);
  d.querySelector('input').oninput=e=>{const v=Number(e.target.value);if(!isFinite(v))return;sim.env[k]=clamp(v,mn,mx);sim.measure();refresh(true);};}
 $('#events').innerHTML=[['drought','Drought'],['flood','Flood'],['fire','Forest fire'],['heat','Heatwave'],['cold','Cold wave'],['disease','Disease'],['invasive','Invasive species'],['pollute','Pollution incident'],['deforest','Deforestation'],['reforest','Reforestation'],['restore','Habitat restoration']].map(e=>'<button class="btn ghost" data-e="'+e[0]+'">'+e[1]+'</button>').join('');
 $$('#events button').forEach(b=>b.onclick=()=>{const m=sim.event(b.dataset.e);toast(m||'Nothing happened.');refresh(true);});
 fillSel();}
function fillSel(){const s=$('#spSel'),cur=s.value;s.innerHTML=sim.order.filter(i=>sim.sp[i].d.type!=='U').map(i=>'<option value="'+i+'">'+esc(sim.sp[i].d.name)+'</option>').join('');if(cur&&sim.sp[cur])s.value=cur;}
function syncSliders(){for(const k in TW.ENV_LABELS){const i=$('#s_'+k),o=$('#o_'+k);if(!i)continue;if(document.activeElement!==i)i.value=Math.round(sim.env[k]);o.textContent=Math.round(sim.env[k])+TW.ENV_LABELS[k][1];}}
/* ---- rendering of panels ---- */
function clock(){const y=Math.floor(sim.day/365)+1,m=Math.floor((sim.day%365)/30.42)+1,d=Math.floor((sim.day%365)%30.42)+1;return'Year '+y+', month '+m+', day '+d+' · '+TW.SEASONS[TW.seasonIndex(sim.day)];}
function bar(label,v,txt){return'<div class="st"><span>'+label+'</span><span>'+(txt||fmt(v))+'</span></div><div class="bar"><i style="width:'+clamp(v,0,100)+'%;background:'+(v<35?'#e5645a':v<60?'#f2a65a':'#7fb069')+'"></i></div>';}
function stats(){const st=sim.stats,p=st.parts,e=sim.eff();let h=bar('Ecosystem health',st.health);
 h+=bar('Biodiversity ('+st.biodiv+' species)',p.biodiversity*100)+bar('Water quality',st.water)+bar('Soil health',st.soil)+bar('Vegetation',st.veg)+bar('Population stability',p.stability*100)+bar('Pollution',sim.poll,fmt(sim.poll)+'%')+bar('Habitat condition',p.habitat*100);
 const w=Object.entries(p).sort((a,b)=>a[1]-b[1])[0];h+='<p class="mut">Score = weighted mean of the seven indicators. Weakest now: <b>'+w[0]+'</b> ('+fmt(w[1]*100)+'/100). Temperature '+fmt(e.temp)+'°C, rainfall index '+fmt(e.rain)+'%, soil moisture '+fmt(sim.moist*100)+'%.</p>';
 const groups={P:'Plants',H:'Herbivores',C:'Predators',D:'Decomposers',U:'Humans'};for(const t in groups){const ids=sim.order.filter(i=>sim.sp[i].d.type===t);if(ids.length)h+='<div class="st"><span>'+groups[t]+'</span><span>'+fmt(ids.reduce((a,i)=>a+sim.sp[i].n,0))+'</span></div>';}
 $('#stats').innerHTML=h;
 const hc=st.health,col=hc<35?'#e5645a':hc<60?'#f2a65a':'#7fb069';$('#score').innerHTML='Health <span style="color:'+col+'">'+Math.round(hc)+'/100</span> · Biodiversity '+st.biodiv;
 const w2=$('#warn');if(st.collapse){w2.hidden=false;w2.innerHTML='<b>Collapse warning.</b> '+(st.lost.length?'An entire group is gone ('+st.lost.map(t=>({P:'plants',H:'herbivores',C:'predators'}[t])).join(', ')+'). ':'')+'Health is '+Math.round(hc)+'/100 and '+st.biodiv+' species remain.';}else w2.hidden=true;}
function chain(){const sp=sim.order.map(i=>sim.sp[i]),pl=sp.filter(s=>s.d.type==='P'),he=sp.filter(s=>s.d.type==='H'),ca=sp.filter(s=>s.d.type==='C'),av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
 const rel=sim.moist/sim.ref.moist,grow=av(pl.map(s=>s.f.k?s.f.b/(s.f.k*.05):0)),food=av(he.map(s=>s.f.food||0)),stress=av(he.map(s=>s.f.stress||0)),prey=av(ca.map(s=>s.f.food||0));
 const row=(l,v)=>'<div class="st"><span>'+l+'</span><span>'+Math.round(clamp(v,0,1.5)*100)+'%</span></div><div class="bar"><i style="width:'+clamp(v*100,0,100)+'%;background:'+(v<.4?'#e5645a':'#7fb069')+'"></i></div>';
 $('#chain').innerHTML=row('Rainfall → soil moisture (vs normal)',rel)+row('→ plant growth',grow)+row('→ food availability',food)+row('→ herbivore stress',stress)+row('→ prey available to predators',prey)+'<p class="mut">Lower rainfall lowers soil moisture first, then growth and food; stress follows, and predators react later.</p>';}
function why(){$('#why').innerHTML=sim.order.map(i=>{const x=TW.explain(sim,i),s=sim.sp[i],ar=x.trend==='up'?'▲':x.trend==='down'?'▼':'■';
 return'<div class="card"><h4><span>'+esc(s.d.name)+'</span><span class="'+x.trend+'">'+ar+' '+(x.pct>0?'+':'')+fmt(x.pct)+'%</span></h4><div class="st"><span>Now '+fmt(x.n)+' · 30 days ago '+fmt(x.prev)+'</span><span class="chip">'+x.state+'</span></div><p style="margin:4px 0;font-size:12.5px">'+esc(x.text)+'</p><ul>'+x.reasons.map(r=>'<li class="'+(r.good?'g':'b')+'">'+esc(r.t)+'</li>').join('')+'</ul></div>';}).join('');}
function journal(){if(lastLog===sim.log.length+':'+(sim.log[0]&&sim.log[0].msg))return;lastLog=sim.log.length+':'+(sim.log[0]&&sim.log[0].msg);$('#journal').innerHTML=sim.log.map(l=>'<div class="card"><span class="mut">Day '+l.day+'</span><br>'+esc(l.msg)+'</div>').join('');}
function chals(){const el=$('#chals');if(chal){const c=chal.c,r=c.check(sim),el_=sim.day-chal.start;
  if(!chal.res){if(r.fail){chal.res='failed';}else if(r.done&&r.ok){chal.res='won';}else if(el_>=c.days){chal.res=r.ok?'won':'failed';}if(chal.res){running=false;$('#playBtn').textContent='Play';toast(chal.res==='won'?'Challenge complete!':'Challenge failed.');sim.note('Challenge '+(chal.res==='won'?'completed':'failed')+': '+c.name);}}
  el.innerHTML='<div class="card"><h4>'+c.name+'</h4><p class="mut">'+c.desc+'</p><div class="bar"><i style="width:'+clamp(el_/c.days*100,0,100)+'%"></i></div><div class="st"><span>Day '+Math.min(el_,c.days)+' of '+c.days+'</span><span class="'+(r.ok?'up':'down')+'">'+(chal.res==='won'?'Success':chal.res==='failed'?'Failed':r.ok?'On track':'Needs action')+'</span></div><p>'+r.txt+'</p><button class="btn ghost" id="quitCh">Leave challenge</button></div>';$('#quitCh').onclick=()=>{chal=null;chals();};return;}
 el.innerHTML=CH.map(c=>'<div class="card"><h4>'+c.name+'</h4><p class="mut">'+c.desc+'</p><button class="btn" data-c="'+c.id+'">Start</button></div>').join('');
 $$('#chals button').forEach(b=>b.onclick=()=>{const c=CH.find(x=>x.id===b.dataset.c);enter(c.biome,null,s=>{c.setup(s);});chal={c,start:0};$$('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t==='chal'));$$('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-chal'));tab='chal';sim.note('Challenge started: '+c.name);});}
function chartsInit(){if(charts)return;charts=['c1','c2','c3','c4','c5'].map((id,i)=>TW.makeChart($('#'+id),['Species populations','Plants vs herbivores','Predators vs prey','Environment','Humans vs pollution'][i]));$('#c5box').style.display=sim.B.urban?'':'none';}
function chartsUpdate(){const R=Number($('#range').value)||365,h=sim.hist.slice(-R),step=Math.max(1,Math.floor(h.length/150)),H=h.filter((_,i)=>i%step===0),L=H.map(x=>'d'+x.day);
 const sum=(x,t)=>sim.order.filter(i=>sim.sp[i].d.type===t).reduce((a,i)=>a+(x.n[i]||0),0),pal=['#7fb069','#f2a65a','#bfe3ee','#e5645a','#d94f9a','#f2c94c','#9b7fd1','#4fa3c7','#c58b4a','#aaa'];
 charts[0].set(L,sim.order.filter(i=>sim.sp[i].d.type!=='U').map((i,k)=>({label:sim.sp[i].d.name.split(' ')[0],color:pal[k%10],data:H.map(x=>Math.round(x.n[i]||0))})));
 charts[1].set(L,[{label:'Plants',color:'#7fb069',data:H.map(x=>Math.round(sum(x,'P')))},{label:'Herbivores',color:'#f2a65a',data:H.map(x=>Math.round(sum(x,'H')))}]);
 charts[2].set(L,[{label:'Herbivores (prey)',color:'#f2a65a',data:H.map(x=>Math.round(sum(x,'H')))},{label:'Predators',color:'#e5645a',data:H.map(x=>Math.round(sum(x,'C')*10)/10)}]);
 charts[3].set(L,[{label:'Temp °C',color:'#e5645a',data:H.map(x=>Math.round(x.e.temp))},{label:'Water quality',color:'#4fa3c7',data:H.map(x=>Math.round(x.e.water))},{label:'Soil',color:'#c58b4a',data:H.map(x=>Math.round(x.e.soil))},{label:'Pollution',color:'#999',data:H.map(x=>Math.round(x.e.poll))},{label:'Health',color:'#7fb069',data:H.map(x=>Math.round(x.e.health))}]);
 if(sim.B.urban)charts[4].set(L,[{label:'Humans',color:'#f0c9a0',data:H.map(x=>Math.round(x.n.human||0))},{label:'Pollution x20',color:'#999',data:H.map(x=>Math.round(x.e.poll*20))}]);}
function inspect(o){const el=$('#inspector');if(!o){el.hidden=true;selSp=null;return;}el.hidden=false;
 if(o.type==='sp'){selSp=o.id;const s=sim.sp[o.id],x=TW.explain(sim,o.id),d=s.d,f=s.f,tl={P:'Producer',H:'Herbivore',C:'Predator',D:'Decomposer',U:'Human population'}[d.type];
  const eaters=sim.order.filter(i=>sim.sp[i].d.eats.includes(o.id)).map(i=>sim.sp[i].d.name);let h='<h4>'+esc(d.name)+'</h4><span class="chip">'+tl+'</span> <span class="chip">'+x.state+'</span><p style="margin:6px 0">'+esc(d.info)+'</p>';
  h+='<div class="st"><span>Population</span><span>'+fmt(s.n)+' / capacity ~'+fmt(f.k)+'</span></div><div class="bar"><i style="width:'+clamp(s.n/Math.max(1,f.k)*100,0,100)+'%"></i></div>';
  if(d.type==='P')h+='<p>Health '+fmt(clamp(f.temp*Math.min(1,f.water/(sim.moist/sim.ref.moist*sim.ref.moist||1)),0,1)*100)+'% · growth '+fmt(f.b)+'/day · needs moisture ~'+fmt(sim.ref.moist*100)+'%, optimum '+d.shape+' temp '+sim.B.topt+'°C. Recycled nutrients '+fmt(sim.nut*100)+'%.</p>';
  if(d.eats.length)h+='<p><b>Eats:</b> '+d.eats.map(i=>sim.sp[i]?esc(sim.sp[i].d.name):'').join(', ')+'</p>';if(eaters.length)h+='<p><b>Eaten by:</b> '+eaters.map(esc).join(', ')+'</p>';
  h+='<p class="mut">'+esc(x.text)+'</p><div class="row"><button class="btn sm" id="iAdd">Add 10%</button><button class="btn ghost sm" id="iRem">Remove 10%</button><button class="btn ghost sm" id="iX">Close</button></div>';el.innerHTML=h;
  $('#iAdd').onclick=()=>{sim.intervene(o.id,true);refresh(true);inspect(o);};$('#iRem').onclick=()=>{sim.intervene(o.id,false);refresh(true);inspect(o);};$('#iX').onclick=()=>inspect(null);}
 else{const B=sim.B,e=sim.eff(),hu=sim.sp.human;let h;
  if(B.urban&&o.y<.68){h='<h4>The city</h4><p>Human population <b>'+fmt(hu.n)+'</b> (housing '+fmt(hu.f.housing*100)+'% full). Pollution <b>'+fmt(sim.poll)+'%</b>. Resources index '+fmt(hu.f.res*100)+'%. Construction pressure from human activity '+fmt(e.human)+'% is shrinking habitat (now '+fmt(sim.env.habitat)+'%).</p>';}
  else if(B.aquatic||o.y>.88||B.name==='Temperate forest'&&o.y>.88){h='<h4>Water</h4><p>Water quality <b>'+fmt(sim.stats.water)+'/100</b>, availability '+fmt(e.water)+'%, pollution '+fmt(sim.poll)+'%, temperature '+fmt(e.temp)+'°C.</p>';}
  else h='<h4>Ground</h4><p>Soil health '+fmt(sim.stats.soil)+'/100, moisture '+fmt(sim.moist*100)+'%, recycled nutrients '+fmt(sim.nut*100)+'%.</p>';
  el.innerHTML=h+'<button class="btn ghost sm" id="iX">Close</button>';$('#iX').onclick=()=>inspect(null);}}
function refresh(force){if(!sim)return;syncSliders();stats();$('#clock').textContent=clock();
 if(tab==='ctl')chain();if(tab==='why')why();if(tab==='log')journal();if(tab==='chal')chals();
 if(tab==='web')$('#webInfo').innerHTML=TW.FoodWeb.render($('#web'),sim,webSel,id=>{webSel=webSel===id?null:id;refresh(true);});
 if(tab==='charts'&&(force||performance.now()-lastChart>800)){lastChart=performance.now();chartsUpdate();}
 if(selSp&&!$('#inspector').hidden)inspect({type:'sp',id:selSp});}
/* ---- main loop ---- */
function tick(now){requestAnimationFrame(tick);if(!sim||!$('#worldScreen').classList.contains('on'))return;const dt=Math.min(.1,(now-(tick.l||now))/1000);tick.l=now;
 if(running){acc+=dt*SPEEDS[speedI]*2;let n=0;while(acc>=1&&n<60){try{sim.step();}catch(e){console.error(e);running=false;toast('Simulation error: '+e.message);break;}acc--;n++;}}
 if(now-lastUI>250){lastUI=now;refresh(false);if(now-lastSave>8000){lastSave=now;save();}}}
function init(){
 const list=$('#biomeList');list.innerHTML=Object.keys(TW.BIOMES).map(k=>'<button data-k="'+k+'">'+TW.BIOMES[k].name+'</button>').join('');
 earth=new TW.Earth($('#earthCv'),k=>enter(k));world=new TW.World($('#worldCv'),o=>inspect(o));
 $$('#biomeList button').forEach(b=>b.onclick=()=>earth.pick(b.dataset.k));
 $('#continueBtn').hidden=!localStorage.getItem(KEY);$('#continueBtn').onclick=load;$('#backBtn').onclick=toPlanet;
 $('#playBtn').onclick=()=>{running=!running;$('#playBtn').textContent=running?'Pause':'Play';};
 $('#stepBtn').onclick=()=>{running=false;$('#playBtn').textContent='Play';sim.step();refresh(true);};
 $('#resetBtn').onclick=()=>{if(!confirm('Reset this ecosystem to its starting state?'))return;const k=sim.key,c=chal;enter(k,null,s=>{if(c)c.c.setup(s);});chal=c;};
 $('#saveBtn').onclick=()=>{save();toast('World saved in this browser.');};
 $$('#speedSeg button').forEach(b=>b.onclick=()=>{speedI=Number(b.dataset.i);$$('#speedSeg button').forEach(x=>x.classList.toggle('on',x===b));});
 $$('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;$$('#tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+tab));lastLog=-1;refresh(true);});
 $('#range').onchange=()=>refresh(true);
 $('#addSp').onclick=()=>{sim.intervene($('#spSel').value,true);toast('Added individuals.');refresh(true);};$('#remSp').onclick=()=>{sim.intervene($('#spSel').value,false);toast('Removed individuals.');refresh(true);};
 earth.start();requestAnimationFrame(tick);}
window.addEventListener('error',e=>console.error('Tiny World error:',e.message));
document.addEventListener('DOMContentLoaded',init);
})();
