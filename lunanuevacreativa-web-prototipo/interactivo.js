/* Interacciones de Luna Nueva Creativa: tarjetas que se dan vuelta, mini quiz y luna que sigue el puntero.
   Vanilla JS, liviano. El contenido siempre se ve; esto solo suma movimiento. */
(function(){
  'use strict';
  var d=document, h=d.documentElement;
  var quieto=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var punteroFino=window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- tarjetas que se dan vuelta ---------- */
  function etiqueta(card, abierto){
    var b=card.querySelector('.cara-frente .voltear');
    if(!b) return;
    b.setAttribute('aria-expanded', abierto?'true':'false');
    b.textContent='';
    b.appendChild(d.createTextNode(abierto?b.getAttribute('data-cerrar'):b.getAttribute('data-abrir')+' '));
    if(!abierto){ var s=d.createElement('span'); s.setAttribute('aria-hidden','true'); s.textContent='↻'; b.appendChild(s); }
  }
  function poner(card, abierto){
    card.classList.toggle('abierta', abierto);
    Array.prototype.forEach.call(card.querySelectorAll('.cara-dorso a, .cara-dorso button'), function(el){
      if(abierto || punteroFino) el.removeAttribute('tabindex'); else el.setAttribute('tabindex','-1');
    });
    var frente=card.querySelector('.cara-frente .voltear');
    if(frente){ if(abierto && !punteroFino) frente.setAttribute('tabindex','-1'); else frente.removeAttribute('tabindex'); }
    if(abierto) card.classList.remove('sin-hover');
    else if(punteroFino && card.matches(':hover')) card.classList.add('sin-hover');
    etiqueta(card, abierto);
  }
  Array.prototype.forEach.call(d.querySelectorAll('.tarjeta-3d'), function(card){
    var b=card.querySelector('.cara-frente .voltear');
    if(!b) return;
    b.addEventListener('click', function(){ poner(card, !card.classList.contains('abierta')); });
    var bv=card.querySelector('.voltear-dorso');
    if(bv) bv.addEventListener('click', function(){ poner(card, false); b.focus({preventScroll:true}); });
    card.addEventListener('keydown', function(e){ if(e.key==='Escape' && card.classList.contains('abierta')){ poner(card,false); b.focus(); } });
    card.addEventListener('mouseleave', function(){ card.classList.remove('sin-hover'); });
    poner(card, false);
    
  });

  /* ---------- mini quiz ---------- */
  var NECESITA={
    'Un sitio web o aplicación para mostrar y vender':'sitios web y aplicaciones para mostrar y vender',
    'Software o automatización interna':'software a medida y automatización',
    'Contenido para redes sociales':'contenido para redes sociales',
    'Visibilidad en Google':'visibilidad en Google'
  };
  function normaliza(t, mapa){
    if(mapa[t]) return mapa[t];
    return t.charAt(0).toLowerCase()+t.slice(1);
  }
  Array.prototype.forEach.call(d.querySelectorAll('[data-quiz]'), function(quiz){
    quiz.classList.add('listo');
    var pasos=Array.prototype.slice.call(quiz.querySelectorAll('.quiz-paso'));
    var res=quiz.querySelector('.quiz-resultado');
    var vivo=quiz.querySelector('.quiz-vivo');
    var barra=quiz.querySelector('.quiz-progreso i');
    var r={}; var actual=0;
    function avisar(t){ if(vivo){ vivo.textContent=''; setTimeout(function(){ vivo.textContent=t; },30); } }
    function mostrar(i){
      actual=i;
      pasos.forEach(function(p,j){ p.hidden = j!==i; });
      res.hidden=true;
      if(barra) barra.style.width=Math.round((i+1)/(pasos.length+1)*100)+'%';
    }
    function enfocar(el){ if(el){ try{ el.focus({preventScroll:true}); }catch(e){ el.focus(); } } }
    pasos.forEach(function(paso,i){
      var clave=paso.getAttribute('data-clave');
      var ops=Array.prototype.slice.call(paso.querySelectorAll('.opcion'));
      ops.forEach(function(o){
        o.addEventListener('click', function(){
          ops.forEach(function(x){ x.setAttribute('aria-pressed','false'); x.classList.remove('elegida'); });
          o.setAttribute('aria-pressed','true'); o.classList.add('elegida');
          r[clave]=o.getAttribute('data-valor');
          if(i<pasos.length-1){ mostrar(i+1); avisar('Pregunta '+(i+2)+' de '+pasos.length+'. '+pasos[i+1].querySelector('.quiz-pregunta').lastChild.textContent); enfocar(pasos[i+1].querySelector('.opcion')); }
          else { terminar(); }
        });
      });
      var v=paso.querySelector('.quiz-volver');
      if(v) v.addEventListener('click', function(){ mostrar(i-1); enfocar(pasos[i-1].querySelector('.opcion')); });
    });
    function terminar(){
      var rubro=r.rubro||'';
      var nec=r.necesita||'';
      var msg='Hola, vi la web de Luna Nueva Creativa. Mi negocio es: '+normaliza(rubro,{})+'. Nos interesa: '+normaliza(nec,NECESITA)+'. Etapa: '+normaliza(r.etapa||'',{})+'. ¿Nos cuentan cómo podemos trabajar juntos?';
      quiz.querySelector('[data-resumen="rubro"]').textContent=rubro;
      quiz.querySelector('[data-resumen="necesita"]').textContent=nec;
      quiz.querySelector('[data-resumen="etapa"]').textContent=r.etapa||'';
      quiz.querySelector('[data-mensaje]').textContent='«'+msg+'»';
      quiz.querySelector('[data-wa]').href='https://wa.me/5493517914245?text='+encodeURIComponent(msg);
      pasos.forEach(function(p){ p.hidden=true; });
      res.hidden=false;
      if(barra) barra.style.width='100%';
      avisar('Listo. Tu mensaje para WhatsApp está armado.');
      enfocar(res);
    }
    var re=quiz.querySelector('.quiz-reiniciar');
    if(re) re.addEventListener('click', function(){
      r={};
      Array.prototype.forEach.call(quiz.querySelectorAll('.opcion'), function(x){ x.setAttribute('aria-pressed','false'); x.classList.remove('elegida'); });
      mostrar(0); enfocar(pasos[0].querySelector('.opcion'));
    });
  });

  /* ---------- luna y destellos que siguen el puntero ---------- */
  var esc=d.querySelector('[data-escena]');
  if(esc && !quieto){
    var pend=false, tx=0, ty=0, ultimaOrient=0;
    function aplicar(){
      pend=false;
      esc.style.setProperty('--px', tx.toFixed(3));
      esc.style.setProperty('--py', ty.toFixed(3));
    }
    function pedir(x,y){ tx=Math.max(-1,Math.min(1,x)); ty=Math.max(-1,Math.min(1,y)); if(!pend){ pend=true; requestAnimationFrame(aplicar); } }
    if(punteroFino){
      window.addEventListener('pointermove', function(e){
        pedir((e.clientX/window.innerWidth-0.5)*2, (e.clientY/window.innerHeight-0.5)*2);
      }, {passive:true});
    } else {
      /* celular: al tocar o arrastrar el dedo */
      window.addEventListener('pointermove', function(e){
        if(e.pointerType==='touch') pedir((e.clientX/window.innerWidth-0.5)*2, (e.clientY/window.innerHeight-0.5)*2);
      }, {passive:true});
      window.addEventListener('touchmove', function(e){
        var t=e.touches && e.touches[0]; if(t) pedir((t.clientX/window.innerWidth-0.5)*2, (t.clientY/window.innerHeight-0.5)*2);
      }, {passive:true});
      /* inclinación del teléfono solo si no pide permiso (Android). En iOS existe requestPermission: no lo llamamos. */
      if(window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission!=='function'){
        window.addEventListener('deviceorientation', function(e){
          if(e.gamma==null) return;
          pedir(e.gamma/30, ((e.beta||45)-45)/30);
        }, {passive:true});
      }
    }
    h.classList.add('con-parallax');
  }

  /* ---------- botón flotante: se oculta mientras se ven el quiz, las tarjetas o el formulario ---------- */
  var flot=d.querySelector('.wa-flotante');
  if(flot && 'IntersectionObserver' in window){
    var zonas=d.querySelectorAll('[data-zona-whatsapp]');
    var visibles=new Set();
    var io=new IntersectionObserver(function(entradas){
      entradas.forEach(function(e){
        /* «sustancialmente a la vista»: al menos el 25 % de la zona, o al menos el 25 % de la pantalla ocupado por la zona (si la zona es más alta que la pantalla) */
        var alto=e.rootBounds ? e.rootBounds.height : window.innerHeight;
        var parte=e.intersectionRect.height/Math.min(e.boundingClientRect.height, alto);
        if(e.isIntersecting && parte>=0.25) visibles.add(e.target); else visibles.delete(e.target);
      });
      var ocultar=visibles.size>0;
      flot.classList.toggle('oculto', ocultar);
      if(ocultar){ flot.setAttribute('aria-hidden','true'); flot.setAttribute('tabindex','-1'); }
      else { flot.removeAttribute('aria-hidden'); flot.removeAttribute('tabindex'); }
    }, {threshold:[0,0.02,0.04,0.06,0.08,0.1,0.12,0.15,0.2,0.25,0.3,0.4,0.5,0.6,0.75,0.9,1]});
    Array.prototype.forEach.call(zonas, function(z){ io.observe(z); });
  }

  /* ---------- texto que aparece suave al entrar en pantalla (sin JS todo se ve) ---------- */
  if(!quieto && 'IntersectionObserver' in window){
    var textos=d.querySelectorAll('.encabezado, .mirada-inicio, .texto-ancho, .servicio, .hero-texto, .portada-in > div:first-child');
    var ioT=new IntersectionObserver(function(entradas){
      entradas.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.remove('por-verse'); ioT.unobserve(e.target); }
      });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
    Array.prototype.forEach.call(textos, function(el){
      if(el.closest('.hero') || el.classList.contains('entra')) return;
      var r=el.getBoundingClientRect();
      if(r.top < window.innerHeight*0.92) return; /* ya visible: no se oculta */
      el.classList.add('mov-texto','por-verse');
      ioT.observe(el);
    });
  }
})();
