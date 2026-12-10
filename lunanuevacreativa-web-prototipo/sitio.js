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
  /* celular y tablet: el botón flotante también se esconde mientras taparía texto, una imagen o un control
     (se mira sólo lo que hay justo debajo de su esquina) y vuelve a aparecer apenas ese lugar queda libre */
  if(wa){
    var angosto=window.matchMedia('(max-width: 1024px)');
    var MARGEN=4, enEspera=false, ultimo=null, repaso=null;
    var CTRL='a[href],button,input,select,textarea,summary,label,[tabindex]:not([tabindex="-1"])';
    function cruza(r,z){ return r.width>0 && r.height>0 && r.right>z.l && r.left<z.r && r.bottom>z.t && r.top<z.b; }
    function seVe(el){
      for(var e=el;e&&e.nodeType===1;e=e.parentElement){
        var cs=getComputedStyle(e);
        if(cs.visibility==='hidden'||cs.display==='none'||parseFloat(cs.opacity)<0.05) return false;
      }
      return true;
    }
    function esCaja(el){
      var cs=getComputedStyle(el);
      if(cs.display!=='inline'&&cs.display!=='contents') return true;
      return (cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!=='transparent')||cs.backgroundImage!=='none'||
        (parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none');
    }
    function renglones(nodo,z){
      var rg=d.createRange(); rg.selectNodeContents(nodo); var rs=rg.getClientRects();
      for(var i=0;i<rs.length;i++){ if(cruza(rs[i],z)) return true; }
      return false;
    }
    function hayChoque(){
      var wr=wa.getBoundingClientRect();
      var z={l:wr.left-MARGEN,t:wr.top-MARGEN,r:wr.right+MARGEN,b:wr.bottom+MARGEN};
      if(z.r<=z.l||z.b<=z.t) return false;
      var w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT), n;
      while((n=w.nextNode())){
        if(!n.textContent.trim()) continue;
        var p=n.parentElement;
        if(!p||p.closest('.wa-flotante,.cab,.solo-lectores,.saltar')) continue;
        var pr=p.getBoundingClientRect();
        if(!cruza(pr,z)) continue;
        if(renglones(n,z)&&seVe(p)) return true;
      }
      var els=d.querySelectorAll('main img, main video, main iframe, main '+CTRL.split(',').join(', main ')+', footer a, footer img, .menu.abierto a');
      for(var j=0;j<els.length;j++){
        var el=els[j];
        if(el.closest('.wa-flotante')) continue;
        var t=el.tagName.toLowerCase();
        if((t==='a'||t==='label')&&!esCaja(el)){
          if(renglones(el,z)&&seVe(el)) return true; /* enlace de texto: sólo sus renglones */
          continue;
        }
        if(cruza(el.getBoundingClientRect(),z)&&seVe(el)) return true;
      }
      return false;
    }
    function revisar(){
      enEspera=false;
      var tapa=angosto.matches&&hayChoque();
      if(tapa===ultimo) return;
      ultimo=tapa;
      wa.classList.toggle('tapado',tapa);
    }
    function pedir(){
      if(!enEspera){ enEspera=true; requestAnimationFrame(revisar); }
      clearTimeout(repaso); repaso=setTimeout(function(){ ultimo=null; revisar(); },650);
    }
    window.addEventListener('scroll',pedir,{passive:true});
    window.addEventListener('resize',function(){ ultimo=null; pedir(); });
    window.addEventListener('load',function(){ ultimo=null; pedir(); });
    if(angosto.addEventListener) angosto.addEventListener('change',function(){ ultimo=null; pedir(); });
    if(d.fonts&&d.fonts.ready) d.fonts.ready.then(function(){ ultimo=null; pedir(); });
    d.addEventListener('transitionend',function(e){ if(e.target!==wa&&!wa.contains(e.target)) pedir(); },true);
    pedir();
  }
})();
