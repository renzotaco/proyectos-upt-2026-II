(function(){
'use strict';
var $=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
var R=document.documentElement.dataset.raiz||'';
var plano=function(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
function nuevo(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function copiar(t,b){var a=b.textContent,fin=function(ok){b.textContent=ok?'Copiado':'No se pudo copiar';setTimeout(function(){b.textContent=a},1600)};
 navigator.clipboard?navigator.clipboard.writeText(t).then(function(){fin(1)},function(){fin(0)}):fin(0)}
function ventana(id,h,t){var d=nuevo('div','modal'),antes=null;d.id=id;d.tabIndex=-1;d.setAttribute('aria-label',t);d.innerHTML='<div class="modal-dialog modal-dialog-centered"><div class="modal-content">'+h+'</div></div>';document.body.appendChild(d);
 var v=new bootstrap.Modal(d);d.showModal=function(){antes=document.activeElement;v.show()};d.close=function(){v.hide()};
 d.addEventListener('hidden.bs.modal',function(){d.dispatchEvent(new Event('close'));if(antes&&antes.isConnected&&!antes.closest('.modal'))antes.focus({preventScroll:true})});
 d.addEventListener('click',function(e){if(e.target.closest('.cerrar'))d.close()});return d}
$$('#menu a').forEach(function(a){a.addEventListener('click',function(){var m=bootstrap.Collapse.getInstance($('#menu'));if(m)m.hide()})});
function leer(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){var v=new Uint8Array(b);
 if(v[0]===255&&v[1]===254)return new TextDecoder('utf-16le').decode(b);
 try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('windows-1252').decode(b)}})}

/* tema */
$('#tema').addEventListener('click',function(){var o=document.documentElement.dataset.tema!=='oscuro';document.documentElement.dataset.tema=o?'oscuro':'claro';document.documentElement.dataset.bsTheme=o?'dark':'light';try{localStorage.tema=o?'oscuro':'claro'}catch(e){}});

/* lector de PDF y registros */
var lec=ventana('lector','<div class="modal-header h"><b></b><a class="btn btn-outline-secondary b op" target="_blank" rel="noopener">Abrir en otra pestaña</a><button class="btn btn-outline-secondary b cerrar">Cerrar</button></div><div class="modal-body cu"></div>','Lector de documentos');
lec.addEventListener('close',function(){$('.cu',lec).textContent=''});
function csv(t){return t.trim().split(/\r?\n/).filter(function(l){return l[0]!=='#'}).map(function(l){var s=(l.match(/;/g)||[]).length>(l.match(/,/g)||[]).length?';':',',o=[],c='',q=0;for(var i=0;i<l.length;i++){if(l[i]==='"')q=!q;else if(l[i]===s&&!q){o.push(c);c=''}else c+=l[i]}o.push(c);return o})}
document.addEventListener('click',function(e){
 var a=e.target.closest('a[data-leer]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
 var pdf=/\.pdf$/i.test(a.pathname);if(pdf&&innerWidth<760)return;
 e.preventDefault();$('.h b',lec).textContent=a.dataset.leer;$('.op',lec).href=a.href;var c=$('.cu',lec);c.textContent='';
 if(pdf){var f=nuevo('iframe');f.src=a.href;f.title=a.dataset.leer;c.appendChild(f)}
 else{c.appendChild(nuevo('pre','','Cargando…'));leer(a.href).then(function(t){c.textContent='';
  if(/\.csv$/i.test(a.pathname)){var f=csv(t),tb=nuevo('table','table table-sm'),h=nuevo('thead'),r=nuevo('tr'),b=nuevo('tbody');f[0].forEach(function(x){r.appendChild(nuevo('th','',x))});h.appendChild(r);tb.appendChild(h);
   f.slice(1,1201).forEach(function(l){var r=nuevo('tr');l.forEach(function(x){r.appendChild(nuevo('td','m',x))});b.appendChild(r)});tb.appendChild(b);c.appendChild(tb)}
  else{c.appendChild(nuevo('pre','',t.slice(0,150000)+(t.length>150000?'\n\n(Se muestra el inicio. Abra el archivo completo en otra pestaña.)':'')))}
 }).catch(function(){c.textContent='';c.appendChild(nuevo('pre','','No se pudo cargar aquí. Use «Abrir en otra pestaña».'))})}
 lec.showModal()});

/* galeria */
var fo=ventana('foto','<div class="modal-header h"><b></b><span class="m"></span><button class="btn btn-outline-light b" data-d="-1">Anterior</button><button class="btn btn-outline-light b" data-d="1">Siguiente</button><button class="btn btn-outline-secondary b cerrar">Cerrar</button></div><div class="modal-body cu"><img alt=""></div>','Imagen ampliada'),lista=[],pos=0;
function ver(n){pos=(n+lista.length)%lista.length;var b=lista[pos];$('img',fo).src=b.dataset.img;$('img',fo).alt=b.dataset.t;$('.h b',fo).textContent=b.dataset.t;$('.m',fo).textContent=(pos+1)+' / '+lista.length;$$('[data-d]',fo).forEach(function(x){x.hidden=lista.length<2})}
document.addEventListener('click',function(e){var b=e.target.closest('button[data-img]');if(b){var g=b.closest('[data-gal]');lista=g?$$('button[data-img]',g).filter(function(x){return x.offsetParent}):[b];ver(lista.indexOf(b));fo.showModal()}
 var d=e.target.closest('#foto [data-d]');if(d)ver(pos+ +d.dataset.d)});
fo.addEventListener('keydown',function(e){if(e.key==='ArrowRight')ver(pos+1);if(e.key==='ArrowLeft')ver(pos-1)});
$$('.filtros').forEach(function(f){f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('button',f).forEach(function(x){x.setAttribute('aria-pressed',x===b)});
 $$('#galeria figure').forEach(function(g){g.hidden=b.dataset.f!=='todas'&&g.dataset.c!==b.dataset.f})})});

/* buscador */
var bu=ventana('busca','<input type="search" placeholder="Buscar un documento, prueba, captura o tema" aria-label="Buscar en el sitio"><ul></ul><p class="gris"></p>','Buscar en el sitio'),en=$('input',bu),sel=0;
function pinta(){var q=plano(en.value).split(/\s+/).filter(Boolean),u=$('ul',bu);u.textContent='';sel=0;
 var r=(window.INDICE||[]).filter(function(x){var t=plano(x[0]+' '+x[1]+' '+(x[3]||''));return q.length?q.every(function(w){return t.indexOf(w)>=0}):x[1]==='Página'}).slice(0,12);
 r.forEach(function(x,i){var l=nuevo('li'),a=nuevo('a',i?'':'sel');a.href=R+x[2];a.appendChild(document.createTextNode(x[0]));a.appendChild(nuevo('span','',x[1]));if(/\.(pdf|txt)$/.test(x[2]))a.dataset.leer=x[0];a.addEventListener('click',function(){bu.close()});l.appendChild(a);u.appendChild(l)});
 $('p',bu).textContent=r.length?'':'Sin resultados. Pruebe con otra palabra, por ejemplo «VPN» o «respaldo».'}
function abre(){en.value='';pinta();bu.showModal();en.focus()}
$('#btn-busca').addEventListener('click',abre);en.addEventListener('input',pinta);
en.addEventListener('keydown',function(e){var a=$$('ul a',bu);if(e.key==='Enter'&&a[sel]){e.preventDefault();a[sel].click()}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!a.length)return;a[sel].classList.remove('sel');sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a[sel].classList.add('sel');a[sel].scrollIntoView({block:'nearest'})}});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!document.querySelector('.modal.show'))abre()}});

/* tablero: respaldos según Set-ClusterOwnerNode; tiempos de P06_R1..R3 */
var tb=$('#tablero');if(tb){
 var S={1:['Archivos',[1,2,3],'26,4 y 28,0',26.6],2:['Trámite',[2,3,4],'38,0 y 46,2',40.7],3:['Base de datos',[3,4],'38,5 y 67,9',47.3],4:['Intranet',[4,5,6],'28,2 y 81,8',28.3],5:['DHCP',[5,6,1],'32,6 y 35,3',32.6],6:['Impresión',[6,1,2],'38,9 y 41,7',40.1]};
 /* casos con dos nodos fuera que ocurrieron en la ronda 3 (el primero estaba en cuarentena) */
 var R3={'1>2':[38,'Archivos volvió en 26,3 s y Trámite en 38,0 s'],'1>3':[47.3,'Base de datos volvió en 47,3 s'],'1>4':[81.8,'Intranet volvió en 81,8 s'],'5>6':[38.9,'DHCP volvió en 32,6 s e Impresión en 38,9 s']};
 var K=[1,2,3,4,5,6],nodo=function(i){return $('[data-n="'+i+'"]',tb)},chip={},on={},loc={},par={},recien={},tarea=0,fin=null,reloj=$('.r',tb),msg=$('.tab-p p',tb),rein=$('.tab-p button',tb),lento=matchMedia('(prefers-reduced-motion:reduce)').matches,inicial=msg.textContent;
 K.forEach(function(i){chip[i]=$('.serv span',nodo(i));on[i]=true;loc[i]=i});
 var caidos=function(){return K.filter(function(i){return !on[i]})},hay=function(){return 7-caidos().length>=4};
 var libre=function(s){return S[s][1].filter(function(n){return on[n]})[0]||0};
 var junta=function(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a[a.length-1]};
 var pinta=function(){var v=7-caidos().length;$('#votos').textContent=v+' de 7';$('#quorum').classList.toggle('mal',v<4);
  K.forEach(function(s){var d=$('.serv',nodo(loc[s])),c=chip[s];if(c.parentNode!==d){var a=c.getBoundingClientRect();d.appendChild(c);var b=c.getBoundingClientRect();if(!lento&&c.animate)c.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px)'},{transform:'none'}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'})}
   c.className=par[s]?'par':loc[s]!==s?'mov':''});
  K.forEach(function(i){var n=nodo(i),q=K.filter(function(s){return loc[s]===i&&!par[s]}).length;n.classList.toggle('off',!on[i]);n.classList.toggle('rec',!!recien[i]);n.classList.toggle('det',on[i]&&!hay());n.setAttribute('aria-pressed',String(!on[i]));n.setAttribute('aria-label',(on[i]?'Apagar':'Encender')+' NODO'+i);
   $('.e',n).textContent=!on[i]?'Apagado':!hay()?'Encendido, sin clúster':q===0?'Sin servicios':q===1?'En servicio':'Atiende '+q+' servicios'});
  $('#leyenda').hidden=!K.some(function(s){return par[s]});rein.hidden=!caidos().length&&K.every(function(s){return loc[s]===s})};
 var anima=function(seg,f){fin=f;reloj.textContent='';var t0=performance.now(),dur=lento?1:seg?2600:1100;var paso=function(t){var k=Math.min(1,Math.max(0,(t-t0)/dur));if(seg)reloj.textContent=(seg*k).toFixed(1).replace('.',',')+' s';if(k<1)tarea=requestAnimationFrame(paso);else if(fin===f)termina()};tarea=requestAnimationFrame(paso);setTimeout(function(){if(fin===f){if(seg)reloj.textContent=seg.toFixed(1).replace('.',',')+' s';termina()}},dur+150)};
 var termina=function(){if(fin){var f=fin;fin=null;cancelAnimationFrame(tarea);f()}};
 var reubica=function(){var mov=[],sin=[];recien={};K.forEach(function(s){if(!hay()){par[s]=1;return}if(on[loc[s]]){par[s]=0;return}var d=libre(s);if(d){loc[s]=d;par[s]=0;recien[d]=1;mov.push(s)}else{par[s]=1;sin.push(s)}});return{m:mov,s:sin}};
 var texto=function(m){return m.map(function(s){return S[s][0]+' pasa a NODO'+loc[s]}).join('. ')};
 var sinMayoria=function(){var c=caidos().length;return c===6?'Los seis nodos están apagados. Solo queda el voto del disco testigo, que no atiende servicios.':c===4?'Quedan 3 votos de 7. Si los cuatro nodos caen a la vez no hay mayoría, y el clúster se detiene para proteger los datos.':'Con cinco nodos apagados quedan 2 votos de 7. El clúster sigue detenido.'};
 var apaga=function(i){
  var antes=caidos(),casa=K.every(function(s){return loc[s]===s}),caso=antes.length===1&&R3[antes[0]+'>'+i],prev=caso&&K.every(function(s){return loc[s]===(s===antes[0]?libre(s):s)}),afect=K.filter(function(s){return loc[s]===i&&!par[s]});
  on[i]=false;recien={};afect.forEach(function(s){par[s]=1});
  if(!hay()){reubica();pinta();reloj.textContent='';msg.textContent=sinMayoria();return}
  var uno=!antes.length&&casa;pinta();
  if(!afect.length){msg.textContent='NODO'+i+' se apagó, pero no atendía ningún servicio.';reloj.textContent='';return}
  msg.textContent='NODO'+i+' se apagó. El clúster detecta la falla y busca el siguiente respaldo.';
  anima(uno?S[i][3]:prev?caso[0]:0,function(){var r=reubica();pinta();var t;
   if(uno){t=S[i][0]+' ya funciona en NODO'+loc[i]+'. En las pruebas tardó entre '+S[i][2]+' segundos.';if(i===3)t+=' Trámite también esperó, porque usa la base de datos.'}
   else if(prev)t=texto(r.m)+'. Ocurrió así en la tercera ronda: '+caso[1]+'.';
   else{t=r.m.length?texto(r.m)+'.':'';if(r.s.length)t+=(t?' ':'')+junta(r.s.map(function(s){return S[s][0]}))+(r.s.length>1?' quedan':' queda')+' sin servicio: '+(r.s.length>1?'sus respaldos están apagados.':'sus nodos '+junta(S[r.s[0]][1])+' están apagados.');if(r.s.indexOf(3)>=0&&!par[2])t+=' Trámite abre, pero sin datos.';if(r.m.length)t+=' Es lo configurado; no se midió el tiempo.'}
   msg.textContent=t})};
 var enciende=function(i){var sin=hay();on[i]=true;var r=reubica();reloj.textContent='';
  var t='NODO'+i+' volvió y recupera su voto.';if(!hay())t+=' Quedan '+(7-caidos().length)+' votos de 7 y '+(caidos().length===4?'falta 1':'faltan '+(caidos().length-3))+' para que el clúster arranque.';else if(!sin)t+=' Hay mayoría otra vez y los servicios arrancan.';else if(r.m.length)t+=' '+texto(r.m)+'.';
  if(hay()&&K.some(function(s){return loc[s]!==s&&on[s]}))t+=' Los servicios no regresan solos: el administrador los devuelve.';pinta();msg.textContent=t};
 tb.addEventListener('click',function(e){var n=e.target.closest('[data-n]');if(n){termina();var i=+n.dataset.n;on[i]?apaga(i):enciende(i)}
  else if(e.target===rein){termina();K.forEach(function(i){on[i]=true;loc[i]=i;par[i]=0});recien={};reloj.textContent='';msg.textContent=inicial;pinta()}});pinta()}

/* pruebas */
var pr=$$('.pdet');if(pr.length){var ir=function(){var h=decodeURIComponent(location.hash.slice(1)),x=pr.filter(function(p){return p.id===h})[0];var el=x||pr[0];pr.forEach(function(p){p.hidden=p!==el});$$('.pru nav a').forEach(function(a){a.hash==='#'+el.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});if(x)$('#pruebas').scrollIntoView()};addEventListener('hashchange',ir);ir()}

/* codigo */
var vi=$('#visor');if(vi){var texto='';var abrir=function(b){$$('.cod nav button').forEach(function(x){x===b?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')});var p=b.dataset.p;$('header b',vi).textContent=p.split('/').pop();$('header a',vi).href='https://github.com/AdrianSalasEPIS/Clustering---6-Nodos/blob/main/'+p;var c=$('pre',vi);c.textContent='';c.appendChild(nuevo('div','','Cargando…'));
 leer(R+p).then(function(t){texto=t;c.textContent='';c.scrollTop=0;t.replace(/\s+$/,'').split(/\r?\n/).forEach(function(l){c.appendChild(nuevo('div',/^\s*(#|\/\/|--|'|<!--)/.test(l)?'k':'',l))})}).catch(function(){c.textContent='';c.appendChild(nuevo('div','','No se pudo cargar. Use «Ver en GitHub».'))});try{history.replaceState(null,'','#'+b.textContent)}catch(e){}};
 $('.cod nav').addEventListener('click',function(e){var b=e.target.closest('button');if(b)abrir(b)});$('header button',vi).addEventListener('click',function(){copiar(texto,this)});
 var ini=decodeURIComponent(location.hash.slice(1));abrir($$('.cod nav button').filter(function(b){return b.textContent===ini})[0]||$('.cod nav button'))}

/* referencias */
var q=$('#q');if(q){var f=$$('.refs li');q.addEventListener('input',function(){var v=plano(q.value),c=0;f.forEach(function(r){var s=plano($('p',r).textContent).indexOf(v)>=0;r.hidden=!s;if(s)c++});$('#cuenta').textContent=c+(c===1?' documento':' documentos')})}
document.addEventListener('click',function(e){var b=e.target.closest('.cita');if(b)copiar($('p',b.closest('li')).textContent.trim(),b)});
})();
