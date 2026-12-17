(()=>{
const get=id=>document.getElementById(id), form=get('finputs'),out=get('fresult'),sel=get('fcase');
const cases={Conservador:[1000,120,12,0],Base:[800,80,22,2],Optimista:[700,60,28,3]};
const labels=['Inversión inicial','Soporte mensual','Horas liberadas / mes','Horas evitadas / incidente','Equipos','Horas de VM / mes','USD por hora de VM','Disco / mes','Red / mes','Respaldo / mes','Gestión / equipo al mes','Costo laboral / hora','Probabilidad anual (%)¹','Margen perdido / hora','Otros beneficios / mes'];
const def=[...cases.Base,20,730,.192,9.6,10,10,1,12,50,360,0];
form.innerHTML=labels.map((t,i)=>'<label>'+t+'<input type="number" required min="'+(i===4?1:0)+'" max="'+({4:100000,5:744,12:100}[i]||1000000)+'" step="'+(i===4?1:'any')+'" value="'+def[i]+'"></label>').join('');
const fields=Array.from(form.elements);
const fmt=n=>n.toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2});
function bars(title,rows){
const max=Math.max(.01,...rows.map(r=>Math.abs(r[1])));
return '<article><b>'+title+'</b>'+rows.map(([k,v])=>'<div class="fbar">'+k+' <b>'+fmt(v)+'</b></div><i style="width:'+100*Math.abs(v)/max+'%;background:'+(v<0?'#b34836':'#087975')+'"></i>').join('')+'</article>';
}
function update(){
if(!form.checkValidity()){out.textContent='Completa los campos con valores dentro de los límites. Máximo 744 h y 100 % de probabilidad.';return}
const [start,support,saved,cut,n,h,r,disk,net,back,admin,wage,p,loss,other]=fields.map(f=>f.valueAsNumber);
const components=[['Central',h*r],['Disco',disk],['Red',net],['Respaldo',back],['Gestión',n*admin],['Soporte',support]];
const fixed=h*r+disk+net+back+n*admin,c=fixed+support,benefit=(s,t)=>s*wage+t*p*loss/1200+other,b=benefit(saved,cut),delta=+(b-c).toFixed(10),m=delta>0?Math.ceil(+(start/delta).toFixed(9)):!start&&delta===0?0:null;
const periods=[1,6,12,24,36],flow=t=>delta*t-start;
out.innerHTML='<p>¹ Un incidente posible al año. Evita duplicar horas y margen perdido. Simulación económica con fines académicos. No representa ahorros efectivamente obtenidos por una empresa.</p><div class="fgrid">'+[['Operación / mes',fmt(c)],['Beneficio / mes',fmt(b)],['Neto / mes',fmt(delta)],['Equilibrio',m===null?'Sin retorno':'Mes '+m]].map(([k,v])=>'<article>'+k+'<strong>'+v+'</strong></article>').join('')+'</div><p>Ahorro laboral mensual equivalente a USD '+fmt(saved*wage)+'. Sin pérdidas evitadas, el saldo mensual sería USD '+fmt(saved*wage+other-c)+'.</p><div class="fscroll" tabindex="0"><table><thead><tr><th>Mes</th><th>TCO</th><th>Beneficio</th><th>Neto</th><th>ROI</th></tr></thead><tbody>'+periods.map(t=>{const cost=start+t*c;return '<tr><td>'+[t,fmt(cost),fmt(b*t),fmt(flow(t)),cost?(100*flow(t)/cost).toFixed(1)+' %':'N/D'].join('</td><td>')+'</td></tr>'}).join('')+'</tbody></table></div><div class="fplots">'+
bars('Costo mensual por componente',components)+bars('Operación sin instalación',[['Mes',c],['Año',12*c]])+
bars('Neto a 36 meses · referencias y edición',[...Object.entries(cases).map(([k,[a,s,l,t]])=>[k,(benefit(l,t)-fixed-s)*36-a]),['Edición actual',flow(36)]])+
bars('Primer año',[['Beneficios',12*b],['TCO',12*c+start]])+
bars('Saldo acumulado',periods.map(t=>['Mes '+t,flow(t)]))+
bars(m===null?'Sin cruce · saldo proyectado':'Saldo alrededor del equilibrio',(m===null?[0,12,36]:m?[m-1,m,m+1]:[0,1,2]).map(t=>['Mes '+t,flow(t)]))+'</div><p>Las barras muestran magnitudes en USD. El rojo indica un déficit. Cambiar de escenario restaura los primeros cuatro campos y conserva los demás.</p>';
}
sel.onchange=()=>{cases[sel.value].forEach((x,i)=>fields[i].value=x);update()};
form.oninput=update;form.onsubmit=e=>e.preventDefault();update();
})();
