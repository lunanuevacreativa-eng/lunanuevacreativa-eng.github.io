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
  /* el botón flotante de WhatsApp queda siempre fijo y visible */

  /* música de fondo: apagada de entrada; el audio recién se baja cuando alguien la prende.
     Volumen 0,25, entrada suave de 2 s, salida corta al pausar. La elección se recuerda (localStorage)
     y la posición pasa de una página a otra (sessionStorage). Si el navegador bloquea el audio, arranca en el primer toque. */
  var mb=d.querySelector('.musica-boton');
  if(mb){
    var scr=d.currentScript;
    var URL_MP3=(scr&&scr.src)?new URL('assets/musica-house-luna.mp3',scr.src).href:'assets/musica-house-luna.mp3';
    var VOL=0.25, ENTRADA=2, SALIDA=0.35, K_ON='lnc-musica', K_POS='lnc-musica-pos';
    var AC=window.AudioContext||window.webkitAudioContext;
    var ctx=null, gain=null, buf=null, fuente=null, t0=0, desde=0, quiere=false, bajando=false, audioEl=null, rampa=null, guardaTimer=null;
    function lget(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
    function lset(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
    function sget(k){ try{ return sessionStorage.getItem(k); }catch(e){ return null; } }
    function sset(k,v){ try{ sessionStorage.setItem(k,v); }catch(e){} }
    function marcar(on){
      mb.setAttribute('aria-pressed',on?'true':'false');
      mb.setAttribute('aria-label',on?'Pausar música':'Activar música');
      mb.title=on?'Pausar música':'Activar música';
    }
    function posicion(){
      if(audioEl) return audioEl.currentTime||desde;
      if(fuente&&buf) return (desde+(ctx.currentTime-t0))%buf.duration;
      return desde;
    }
    function guardar(sonando){ sset(K_POS,JSON.stringify({p:posicion(),t:Date.now(),a:sonando?1:0})); }
    function leerPos(){
      try{
        var o=JSON.parse(sget(K_POS)||'null'); if(!o) return 0;
        return Math.max(0,o.p+(o.a?(Date.now()-o.t)/1000:0));
      }catch(e){ return 0; }
    }
    function primerToque(){
      var ev=['pointerdown','keydown','touchend','click'];
      function ya(){
        ev.forEach(function(e){ d.removeEventListener(e,ya,true); });
        if(quiere){ if(ctx&&ctx.state==='suspended') ctx.resume(); if(audioEl) audioEl.play().catch(function(){}); }
      }
      ev.forEach(function(e){ d.addEventListener(e,ya,true); });
    }
    function entrar(){
      if(ctx){
        var ahora=ctx.currentTime;
        gain.gain.cancelScheduledValues(ahora); gain.gain.setValueAtTime(0,ahora);
        gain.gain.linearRampToValueAtTime(VOL,ahora+ENTRADA);
      }
    }
    function arrancarWeb(){
      if(!quiere||fuente||!buf) return;
      fuente=ctx.createBufferSource(); fuente.buffer=buf; fuente.loop=true; fuente.connect(gain);
      desde=desde%buf.duration; t0=ctx.currentTime; fuente.start(0,desde);
      entrar();
      if(ctx.state==='suspended'){ ctx.resume().catch(function(){}); primerToque(); }
    }
    function arrancarEl(){
      if(!audioEl){
        audioEl=new Audio(); audioEl.preload='none'; audioEl.loop=true; audioEl.volume=0; audioEl.src=URL_MP3;
        audioEl.addEventListener('loadedmetadata',function(){ try{ audioEl.currentTime=desde%(audioEl.duration||1); }catch(e){} },{once:true});
      }
      var p=audioEl.play(); if(p&&p.catch) p.catch(function(){ primerToque(); });
      clearInterval(rampa); var v=0, t=Date.now();
      rampa=setInterval(function(){ v=Math.min(VOL,VOL*(Date.now()-t)/(ENTRADA*1000)); audioEl.volume=v; if(v>=VOL) clearInterval(rampa); },80);
    }
    function prender(){
      quiere=true; marcar(true);
      if(AC){
        if(!ctx){ ctx=new AC(); gain=ctx.createGain(); gain.gain.value=0; gain.connect(ctx.destination); }
        if(ctx.state==='suspended') ctx.resume().catch(function(){});
        if(buf){ arrancarWeb(); }
        else if(!bajando){
          bajando=true;
          fetch(URL_MP3).then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); })
            .then(function(ab){ return new Promise(function(ok,mal){ var p=ctx.decodeAudioData(ab,ok,mal); if(p&&p.then) p.then(ok,mal); }); })
            .then(function(b){ buf=b; bajando=false; arrancarWeb(); })
            .catch(function(){ bajando=false; quiere=false; marcar(false); });
        }
      } else { arrancarEl(); }
      clearInterval(guardaTimer); guardaTimer=setInterval(function(){ guardar(true); },1500);
    }
    function apagar(){
      quiere=false; marcar(false); clearInterval(guardaTimer);
      if(ctx&&fuente){
        desde=posicion(); guardar(false);
        var f=fuente, ahora=ctx.currentTime; fuente=null;
        gain.gain.cancelScheduledValues(ahora); gain.gain.setValueAtTime(gain.gain.value,ahora);
        gain.gain.linearRampToValueAtTime(0,ahora+SALIDA);
        setTimeout(function(){ try{ f.stop(); }catch(e){} },SALIDA*1000+60);
      } else if(audioEl){
        desde=audioEl.currentTime; guardar(false); clearInterval(rampa);
        var v=audioEl.volume, n=0, ot=setInterval(function(){ n++; audioEl.volume=Math.max(0,v*(1-n/5)); if(n>=5){ clearInterval(ot); audioEl.pause(); } },SALIDA*200);
      }
    }
    mb.classList.add('lista');
    mb.addEventListener('click',function(){
      if(quiere){ apagar(); lset(K_ON,'0'); } else { desde=desde||leerPos(); prender(); lset(K_ON,'1'); }
    });
    /* al cambiar de página se guarda dónde iba; al volver a la pestaña se retoma */
    function alSalir(){ if(quiere) guardar(true); }
    window.addEventListener('pagehide',alSalir);
    d.addEventListener('visibilitychange',function(){
      if(!ctx||!quiere) return;
      if(d.hidden){ guardar(true); ctx.suspend().catch(function(){}); }
      else { ctx.resume().catch(function(){}); }
    });
    /* si en la página anterior la música estaba prendida, sigue acá desde donde iba */
    if(lget(K_ON)==='1'){ desde=leerPos(); prender(); }
  }
})();
