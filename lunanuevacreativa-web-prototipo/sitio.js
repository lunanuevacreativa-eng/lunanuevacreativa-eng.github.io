(function(){
  var d=document, h=d.documentElement;
  var quieto=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* menú del celular */
  var b=d.querySelector('.menu-boton'), m=d.getElementById('menu');
  if(b&&m){
    h.classList.add('js'); b.hidden=false;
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
  /* los elementos aparecen suave al entrar en pantalla (sin JS o con poco movimiento, se ven siempre) */
  if(b && !quieto && 'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.remove('por-ver'); io.unobserve(e.target); } });
    },{rootMargin:'0px 0px -6% 0px',threshold:0.05});
    Array.prototype.forEach.call(d.querySelectorAll('[data-rev]'),function(el){
      if(el.getBoundingClientRect().top<window.innerHeight*0.95) return;
      el.classList.add('por-ver'); io.observe(el);
    });
  }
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
