/* Interacciones de Luna Nueva Creativa: consulta rápida (quiz), collage que responde al puntero y destellos al tocar. */
(function(){
  var d=document;
  var quieto=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NEC={'Un sitio web o aplicación para mostrar y vender':'un sitio web o aplicación para mostrar y vender','Software o automatización interna':'software a medida y automatización','Contenido para redes sociales':'contenido para redes sociales','Visibilidad en Google':'visibilidad en Google'};
  function minus(t){ return t? t.charAt(0).toLowerCase()+t.slice(1):''; }
  Array.prototype.forEach.call(d.querySelectorAll('[data-quiz]'),function(quiz){
    var pasos=Array.prototype.slice.call(quiz.querySelectorAll('.quiz-paso'));
    var res=quiz.querySelector('.quiz-resultado'), vivo=quiz.querySelector('[data-vivo]'), barra=quiz.querySelector('.quiz-progreso i');
    var r={};
    function avisar(t){ if(vivo){ vivo.textContent=''; setTimeout(function(){ vivo.textContent=t; },30); } }
    function enfocar(el){ if(el){ try{ el.focus({preventScroll:true}); }catch(e){ el.focus(); } } }
    function mostrar(i){ pasos.forEach(function(p,j){ p.hidden=j!==i; }); res.hidden=true; if(barra) barra.style.width=Math.round((i+1)/(pasos.length+1)*100)+'%'; }
    pasos.forEach(function(paso,i){
      var clave=paso.getAttribute('data-clave'), ops=Array.prototype.slice.call(paso.querySelectorAll('.opcion'));
      ops.forEach(function(o){
        o.addEventListener('click',function(){
          ops.forEach(function(x){ x.setAttribute('aria-pressed','false'); x.classList.remove('elegida'); });
          o.setAttribute('aria-pressed','true'); o.classList.add('elegida'); r[clave]=o.getAttribute('data-valor');
          if(i<pasos.length-1){ mostrar(i+1); avisar('Pregunta '+(i+2)+' de '+pasos.length); enfocar(pasos[i+1].querySelector('.opcion')); } else terminar();
        });
      });
      var v=paso.querySelector('.quiz-volver'); if(v) v.addEventListener('click',function(){ mostrar(i-1); enfocar(pasos[i-1].querySelector('.opcion')); });
    });
    function terminar(){
      var msg='Hola, vi la web de Luna Nueva Creativa. Mi negocio es de este rubro: '+minus(r.rubro)+'. Nos interesa '+(NEC[r.necesita]||minus(r.necesita))+'. Etapa: '+minus(r.etapa)+'. ¿Nos cuentan cómo podemos trabajar juntos?';
      quiz.querySelector('[data-resumen="rubro"]').textContent=r.rubro||'';
      quiz.querySelector('[data-resumen="necesita"]').textContent=r.necesita||'';
      quiz.querySelector('[data-resumen="etapa"]').textContent=r.etapa||'';
      quiz.querySelector('[data-mensaje]').textContent='«'+msg+'»';
      quiz.querySelector('[data-wa]').href='https://wa.me/5493517914245?text='+encodeURIComponent(msg);
      pasos.forEach(function(p){ p.hidden=true; }); res.hidden=false; if(barra) barra.style.width='100%';
      avisar('Listo. Tu mensaje para WhatsApp está armado.'); enfocar(res);
    }
    var re=quiz.querySelector('.quiz-reiniciar');
    if(re) re.addEventListener('click',function(){ r={}; Array.prototype.forEach.call(quiz.querySelectorAll('.opcion'),function(x){ x.setAttribute('aria-pressed','false'); x.classList.remove('elegida'); }); mostrar(0); enfocar(pasos[0].querySelector('.opcion')); });
  });

  if(quieto) return;
  /* collage del inicio: se mueve apenas con el puntero */
  var esc=d.querySelector('[data-escena]');
  if(esc && window.matchMedia('(pointer:fine)').matches){
    var pend=false,x=0,y=0;
    window.addEventListener('pointermove',function(e){
      x=(e.clientX/window.innerWidth-.5)*2; y=(e.clientY/window.innerHeight-.5)*2;
      if(!pend){ pend=true; requestAnimationFrame(function(){ pend=false; esc.style.setProperty('--px',x.toFixed(3)); esc.style.setProperty('--py',y.toFixed(3)); }); }
    },{passive:true});
  }
  /* destellos de colores al tocar un botón: la creatividad también se juega */
  var COL=['#d4c6bc','#8d748c','#6b526c','#e9e5df'];
  d.addEventListener('click',function(e){
    var el=e.target.closest && e.target.closest('.boton,.opcion,.sticker'); if(!el) return;
    for(var i=0;i<7;i++){
      var s=d.createElement('span'); var ang=Math.random()*Math.PI*2, dist=30+Math.random()*34;
      s.setAttribute('aria-hidden','true');
      s.style.cssText='position:fixed;left:'+e.clientX+'px;top:'+e.clientY+'px;width:9px;height:9px;border-radius:2px;pointer-events:none;z-index:90;background:'+COL[i%4]+';transform:translate(-50%,-50%) rotate(45deg);transition:transform .6s cubic-bezier(.2,.7,.2,1),opacity .6s';
      d.body.appendChild(s);
      (function(s,ang,dist){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ s.style.transform='translate('+(Math.cos(ang)*dist)+'px,'+(Math.sin(ang)*dist)+'px) rotate(200deg) scale(.4)'; s.style.opacity='0'; }); }); setTimeout(function(){ s.remove(); },700); })(s,ang,dist);
    }
  });
})();
