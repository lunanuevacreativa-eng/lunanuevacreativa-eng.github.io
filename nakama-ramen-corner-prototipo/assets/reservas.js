(function(){
'use strict';
var cfg=window.NAKAMA_RESERVA||{}, WA=cfg.wa;
var DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'], DC=['dom','lun','mar','mié','jue','vie','sáb'];
var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
/* Horarios reales (Google Maps): lunes a viernes 12–14:30 y 20–22:30; sábado 12–14:30 y 20–23; domingo cerrado. Última llegada: 30 min antes del cierre. */
var TURNOS={
  m:{nombre:'Mediodía',rango:'12 a 14:30',desde:'12:00',hasta:'14:00'},
  n:{nombre:'Noche',rango:function(d){return d===6?'20 a 23':'20 a 22:30'},desde:'20:00',hasta:function(d){return d===6?'22:30':'22:00'}}
};
function ahoraAR(){ // fecha y hora de Córdoba, sin depender de la zona del dispositivo
  var p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()), o={};
  p.forEach(function(x){o[x.type]=x.value});
  return {y:+o.year,m:+o.month,d:+o.day,min:(+o.hour)*60+(+o.minute)};
}
function toMin(h){var a=h.split(':');return (+a[0])*60+(+a[1])}
function fmt(min){var h=Math.floor(min/60),m=min%60;return (h<10?'0':'')+h+':'+(m<10?'0':'')+m}
function val(t,k,d){var v=t[k];return typeof v==='function'?v(d):v}
function slots(t,dow){var out=[],a=toMin(val(t,'desde',dow)),b=toMin(val(t,'hasta',dow));for(var x=a;x<=b;x+=30) out.push(fmt(x));return out}
var hoy=ahoraAR();
var form=document.getElementById('form-reserva'); if(!form) return;
var diasBox=document.getElementById('dias'), turnosBox=document.getElementById('turnos'), hora=document.getElementById('hora'), err=document.getElementById('err'), ok=document.getElementById('ok'), resumen=document.getElementById('resumen');
var elegido=null; // {y,m,d,dow}
function dowDe(y,m,d){return new Date(Date.UTC(y,m-1,d,12)).getUTCDay()}
function sumar(n){var t=new Date(Date.UTC(hoy.y,hoy.m-1,hoy.d+n,12));return {y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate(),dow:t.getUTCDay()}}
function turnoAbierto(k,f,n){ // ¿queda alguna llegada posible?
  if(n!==0) return true;
  var s=slots(TURNOS[k],f.dow); return toMin(s[s.length-1])>hoy.min;
}
function dibujarDias(){
  diasBox.innerHTML='';
  for(var n=0;n<14;n++){
    var f=sumar(n), cerrado=f.dow===0, hoyCerrado=(n===0&&!cerrado&&!turnoAbierto('m',f,0)&&!turnoAbierto('n',f,0));
    var id='dia-'+n, l=document.createElement('label'); l.className='chip dia';
    var etiqueta=DIAS[f.dow]+' '+f.d+' de '+MESES[f.m-1]+(n===0?' (hoy)':n===1?' (mañana)':'')+(cerrado?', cerrado':hoyCerrado?', ya no hay turnos':'');
    l.innerHTML='<input type="radio" name="dia" id="'+id+'" value="'+n+'"'+((cerrado||hoyCerrado)?' disabled':'')+' aria-label="'+etiqueta+'"><span aria-hidden="true">'+(n===0?'Hoy':n===1?'Mañana':DC[f.dow])+'<b>'+f.d+'</b>'+MESES[f.m-1].slice(0,3)+'</span>';
    diasBox.appendChild(l);
  }
}
function dibujarTurnos(){
  turnosBox.innerHTML=''; hora.innerHTML='';
  if(!elegido){turnosBox.innerHTML='<p class="hint">Elegí primero el día.</p>';hora.add(new Option('Elegí primero el día y el turno',''));hora.disabled=true;return}
  ['m','n'].forEach(function(k){
    var t=TURNOS[k], abierto=turnoAbierto(k,elegido,elegido.n);
    var l=document.createElement('label'); l.className='chip turno';
    l.innerHTML='<input type="radio" name="turno" value="'+k+'"'+(abierto?'':' disabled')+'><span>'+t.nombre+'<small>'+val(t,'rango',elegido.dow)+' h'+(abierto?'':' · ya pasó')+'</small></span>';
    turnosBox.appendChild(l);
  });
  hora.add(new Option('Elegí el turno',''));hora.disabled=true;
}
function dibujarHoras(k){
  hora.innerHTML=''; hora.disabled=false; hora.add(new Option('Elegí a qué hora llegan',''));
  slots(TURNOS[k],elegido.dow).forEach(function(h){
    var o=new Option(h+' h',h); if(elegido.n===0&&toMin(h)<=hoy.min){o.disabled=true;o.text=h+' h (ya pasó)'} hora.appendChild(o);
  });
}
diasBox.addEventListener('change',function(e){var n=+e.target.value;elegido=sumar(n);elegido.n=n;err.textContent='';dibujarTurnos()});
turnosBox.addEventListener('change',function(e){if(e.target.name==='turno'){err.textContent='';dibujarHoras(e.target.value)}});
dibujarDias(); dibujarTurnos();
function limpiar(s,max){return s.replace(/\s+/g,' ').trim().slice(0,max)}
function error(msg,el){err.textContent=msg; if(el&&el.focus) el.focus()}
form.addEventListener('submit',function(e){
  e.preventDefault(); err.textContent=''; ok.hidden=true;
  var nombre=limpiar(document.getElementById('nombre').value,60), com=limpiar(document.getElementById('coment').value,300);
  var per=(form.querySelector('input[name="personas"]:checked')||{}).value, turnoEl=form.querySelector('input[name="turno"]:checked');
  if(!elegido) return error('Elegí el día de tu reserva.',diasBox.querySelector('input:not(:disabled)'));
  if(!turnoEl) return error('Elegí el turno: mediodía o noche.',turnosBox.querySelector('input:not(:disabled)'));
  if(!hora.value) return error('Elegí a qué hora llegan.',hora);
  if(!per) return error('Contanos cuántas personas son.',form.querySelector('input[name="personas"]'));
  if(nombre.length<2) return error('Escribí el nombre para la reserva.',document.getElementById('nombre'));
  // validación final: el horario no puede haber quedado en el pasado
  var ahora=ahoraAR(); if(elegido.n===0&&toMin(hora.value)<=ahora.min){dibujarHoras(turnoEl.value);return error('Ese horario ya pasó. Elegí otro.',hora)}
  var t=TURNOS[turnoEl.value];
  var lineas=['¡Hola, Nakama! Quiero reservar una mesa.','','• Día: '+DIAS[elegido.dow]+' '+elegido.d+' de '+MESES[elegido.m-1]+' de '+elegido.y,'• Turno: '+t.nombre,'• Llegada aproximada: '+hora.value+' h','• Personas: '+per,'• A nombre de: '+nombre];
  if(com) lineas.push('• Comentarios: '+com);
  lineas.push('','¿Me confirman si hay lugar? ¡Gracias!');
  var url='https://wa.me/'+WA+'?text='+encodeURIComponent(lineas.join('\n'));
  window.__ultimaReserva=url;
  resumen.textContent=DIAS[elegido.dow]+' '+elegido.d+' de '+MESES[elegido.m-1]+' · '+t.nombre+' · '+hora.value+' h · '+per+(per==='1'?' persona':' personas')+' · '+nombre;
  document.getElementById('ok-link').href=url; ok.hidden=false;
  var a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove();
  ok.scrollIntoView({block:'nearest',behavior:'smooth'});
});
})();
