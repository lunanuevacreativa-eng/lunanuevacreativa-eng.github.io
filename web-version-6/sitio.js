(function(){
  var d=document, h=d.documentElement;
  var quieto=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  h.classList.add('js');
  /* menú del celular */
  var b=d.querySelector('.menu-boton'), m=d.getElementById('menu');
  if(b&&m){
    b.hidden=false;
    b.addEventListener('click',function(){
      var a=m.classList.toggle('abierto'); b.setAttribute('aria-expanded',a?'true':'false'); b.textContent=a?'Cerrar':'Menú';
    });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&m.classList.contains('abierto')){ b.click(); b.focus(); } });
  }
  /* formulario de contacto: abre WhatsApp con el mensaje armado */
  var f=d.getElementById('form-consulta');
  if(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var n=f.nombre.value.trim(), s=f.servicio.value, i=f.texto.value.trim();
      var t='Hola, vi la web de Luna Nueva Creativa'+(n?' y soy '+n:'')+'.'+(s?' Quiero consultarles por: '+s+'.':'')+(i?' '+i:'');
      window.open('https://wa.me/5493517914245?text='+encodeURIComponent(t),'_blank','noopener');
    });
  }
  /* aparecen al entrar en pantalla, escalonados (sin JS o con poco movimiento se ven siempre) */
  if(!quieto && 'IntersectionObserver' in window){
    var lista=[].slice.call(d.querySelectorAll('[data-rev]'));
    var pendientes=[];
    lista.forEach(function(el){
      if(el.getBoundingClientRect().top < window.innerHeight*0.9) return; /* ya visible al cargar */
      el.classList.add('por-ver'); pendientes.push(el);
    });
    var io=new IntersectionObserver(function(es){
      var visibles=es.filter(function(e){ return e.isIntersecting; });
      visibles.sort(function(a,b){ return a.boundingClientRect.top-b.boundingClientRect.top || a.boundingClientRect.left-b.boundingClientRect.left; });
      visibles.forEach(function(e,i){
        e.target.style.setProperty('--rd', (i*0.12).toFixed(2)+'s');
        e.target.classList.remove('por-ver');
        io.unobserve(e.target);
      });
    },{rootMargin:'0px 0px -10% 0px',threshold:0.08});
    pendientes.forEach(function(el){ io.observe(el); });
  }
  /* garabatos con parallax suave al hacer scroll */
  if(!quieto){
    var gs=[].slice.call(d.querySelectorAll('.hero .g, .escena-marca .g, .cab-pagina .g'));
    if(gs.length){
      var tick=false;
      function mover(){
        tick=false; var y=window.scrollY||0;
        gs.forEach(function(g,i){ g.style.translate='0 '+((i%2?1:-1)*Math.min(y*0.12,60)).toFixed(1)+'px'; });
      }
      window.addEventListener('scroll',function(){ if(!tick){ tick=true; requestAnimationFrame(mover); } },{passive:true});
    }
  }
  /* reels: se reproducen solos (sin sonido) cuando se ven, y se pausan al salir */
  var vids=[].slice.call(d.querySelectorAll('video[data-autoplay]'));
  vids.forEach(function(v){
    v.muted=true; v.setAttribute('muted','');
    var marco=v.closest('.tel-marco'), btn=marco && marco.querySelector('.tel-sonido');
    var conAudio=(v.mozHasAudio===true)||(v.webkitAudioDecodedByteCount>0)||(v.audioTracks&&v.audioTracks.length>0);
    if(btn&&conAudio){
      btn.hidden=false;
      btn.addEventListener('click',function(){
        v.muted=!v.muted; btn.setAttribute('aria-pressed', v.muted?'false':'true');
        if(v.paused){ v.play().catch(function(){}); }
      });
    }
    if(quieto){ v.controls=true; return; }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        es.forEach(function(e){
          if(e.isIntersecting && e.intersectionRatio>=0.35){ v.play().catch(function(){}); }
          else { v.pause(); }
        });
      },{threshold:[0,0.35,0.6]}).observe(v);
    }
  });
  /* el botón flotante se esconde cuando hay un botón o formulario de WhatsApp a la vista */
  var wa=d.querySelector('.wa-flotante'), zonas=d.querySelectorAll('[data-zona-whatsapp], .pie, .hero .acciones');
  if(wa && zonas.length && 'IntersectionObserver' in window){
    var vis=new Set();
    var io2=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
      wa.classList.toggle('oculto',vis.size>0);
    },{threshold:[0,0.15]});
    Array.prototype.forEach.call(zonas,function(z){ io2.observe(z); });
  }
})();
