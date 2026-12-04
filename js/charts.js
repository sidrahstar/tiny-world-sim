/* Charts (Chart.js with a built-in canvas fallback) and the interactive food web (SVG). */
(function(){
TW.makeChart=function(cv,title){
 if(window.Chart){try{const ch=new Chart(cv,{type:'line',data:{labels:[],datasets:[]},options:{animation:false,responsive:true,maintainAspectRatio:false,plugins:{title:{display:true,text:title,color:'#cfe0a4'},legend:{labels:{color:'#cfe',boxWidth:10,font:{size:10}}}},elements:{point:{radius:0},line:{borderWidth:1.6}},scales:{x:{ticks:{color:'#9bb',maxTicksLimit:6},grid:{color:'#ffffff10'}},y:{ticks:{color:'#9bb'},grid:{color:'#ffffff10'}}}}});
  return{set(l,ds){ch.data.labels=l;ch.data.datasets=ds.map(d=>({label:d.label,data:d.data,borderColor:d.color,backgroundColor:d.color,tension:.3}));ch.update('none');}};}catch(e){console.warn(e);}}
 return{set(l,ds){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;cv.width=w;cv.height=h;const c=cv.getContext('2d');c.clearRect(0,0,w,h);c.fillStyle='#cfe0a4';c.font='12px sans-serif';c.fillText(title,8,14);
  let mn=1e9,mx=-1e9;ds.forEach(d=>d.data.forEach(v=>{mn=Math.min(mn,v);mx=Math.max(mx,v);}));if(mx<=mn)mx=mn+1;const L=36,T=24,B=22,pw=w-L-8,ph=h-T-B;
  c.strokeStyle='#ffffff18';c.fillStyle='#9bb';c.font='10px sans-serif';for(let i=0;i<=4;i++){const y=T+ph*i/4;c.beginPath();c.moveTo(L,y);c.lineTo(w-8,y);c.stroke();c.fillText(Math.round(mx-(mx-mn)*i/4),2,y+3);}
  if(l.length){c.fillText(l[0],L,h-6);c.fillText(l[l.length-1],w-40,h-6);}
  ds.forEach((d,k)=>{c.strokeStyle=d.color;c.lineWidth=1.5;c.beginPath();d.data.forEach((v,i)=>{const x=L+pw*i/Math.max(1,d.data.length-1),y=T+ph*(1-(v-mn)/(mx-mn));i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();c.fillStyle=d.color;c.fillText(d.label,L+k*70,T-3);});}};
};
TW.FoodWeb={render(svg,sim,sel,onSel){
 const rows={C:[],H:[],P:[],D:[],U:[]},Y={C:34,H:112,P:190,D:262,U:112};sim.order.forEach(i=>rows[sim.sp[i].d.type].push(i));
 const pos={};for(const t of['C','H','P','D'])rows[t].forEach((id,i)=>pos[id]=[380*(i+1)/(rows[t].length+1),Y[t]]);rows.U.forEach(id=>pos[id]=[350,Y.U]);
 const conn=new Set();if(sel){conn.add(sel);sim.order.forEach(i=>{const d=sim.sp[i].d;if(d.eats.includes(sel))conn.add(i);if(i===sel)d.eats.forEach(x=>conn.add(x));});}
 let h='<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L8,4L0,8z" fill="#cfe0a4"/></marker></defs>';
 sim.order.forEach(i=>{const s=sim.sp[i];s.d.eats.forEach(p=>{if(!pos[p]||!pos[i])return;const on=!sel||(i===sel||p===sel),w=1+2*Math.min(1,(sim.sp[p].n)/(sim.sp[p].k0));h+='<line x1="'+pos[p][0]+'" y1="'+(pos[p][1]-18)+'" x2="'+pos[i][0]+'" y2="'+(pos[i][1]+22)+'" stroke="#cfe0a4" stroke-width="'+w+'" opacity="'+(on?.85:.12)+'" marker-end="url(#ar)"/>';});});
 const dec=rows.D[0];if(dec)sim.order.forEach(i=>{if(sim.sp[i].d.type!=='D'&&sim.sp[i].d.type!=='U'&&(!sel||sel===dec))h+='<line x1="'+pos[i][0]+'" y1="'+pos[i][1]+'" x2="'+pos[dec][0]+'" y2="'+pos[dec][1]+'" stroke="#d8c7a0" stroke-dasharray="3 4" opacity="'+(sel===dec?.7:.12)+'"/>';});
 sim.order.forEach(i=>{const s=sim.sp[i],[x,y]=pos[i],low=s.n<.25*s.k0,gone=s.n<.5&&s.d.type!=='P';
  h+='<g data-id="'+i+'" opacity="'+(!sel||conn.has(i)?1:.35)+'"><circle cx="'+x+'" cy="'+y+'" r="'+(i===sel?21:17)+'" fill="'+(gone?'#444':s.d.color)+'" stroke="'+(gone?'#999':low?'#e5645a':'#fff')+'" stroke-width="'+(low?3:1.5)+'" '+(gone?'stroke-dasharray="3"':'')+'/><text x="'+x+'" y="'+(y+31)+'" fill="#e4efe6" font-size="10" text-anchor="middle">'+s.d.name.split(' ')[0]+'</text></g>';});
 svg.innerHTML=h;svg.querySelectorAll('g').forEach(g=>g.onclick=()=>onSel(g.dataset.id));
 const scarce=sim.order.filter(i=>sim.sp[i].n<.25*sim.sp[i].k0&&sim.sp[i].d.type!=='P'||sim.sp[i].n<.2*sim.sp[i].k0);
 const nm=i=>sim.sp[i].d.name;let t='';
 if(sel){const eaters=sim.order.filter(i=>sim.sp[i].d.eats.includes(sel)),prey=sim.sp[sel].d.eats;t='<b>'+nm(sel)+'</b>: eats '+(prey.length?prey.map(nm).join(', '):(sim.sp[sel].d.type==='D'?'dead matter':'sunlight and nutrients'))+'. Eaten by '+(eaters.length?eaters.map(nm).join(', '):'no one here')+'.'+(eaters.length?' If '+nm(sel)+' becomes scarce, '+eaters.map(nm).join(', ')+' lose food.':'')+(prey.length?' If it grows, '+prey.map(nm).join(', ')+' face more pressure.':'');}
 else t=scarce.length?'Scarce or missing: '+scarce.map(i=>nm(i)+(sim.sp[i].n<.5?' (gone)':'')).join(', ')+'. Their consumers and prey are at risk.':'No organism is currently scarce.';
 return t;}};
})();
