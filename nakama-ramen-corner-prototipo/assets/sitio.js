(function(){
'use strict';
document.body.classList.remove('no-js');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');

/* Menú del celular: aria-expanded, Esc, foco atrapado */
var burger=document.getElementById('burger'), menu=document.getElementById('menu');
if(burger&&menu){
  var links=function(){return [].slice.call(menu.querySelectorAll('a[href]'))};
  var setOpen=function(o){
    burger.setAttribute('aria-expanded',o?'true':'false');
    burger.setAttribute('aria-label',o?'Cerrar el menú':'Abrir el menú');
    menu.classList.toggle('open',o); document.body.classList.toggle('lock',o);
    if(o){var f=menu.querySelector('a[href]'); if(f) f.focus();} 
  };
  burger.addEventListener('click',function(){setOpen(burger.getAttribute('aria-expanded')!=='true')});
  menu.addEventListener('click',function(e){if(e.target.closest('a')) setOpen(false)});
  document.addEventListener('keydown',function(e){
    if(burger.getAttribute('aria-expanded')!=='true') return;
    if(e.key==='Escape'){setOpen(false);burger.focus();return}
    if(e.key==='Tab'){
      var l=links(), last=l[l.length-1], act=document.activeElement;
      if(!e.shiftKey&&act===last){e.preventDefault();burger.focus()}
      else if(e.shiftKey&&act===burger){e.preventDefault();last.focus()}
      else if(!menu.contains(act)&&act!==burger){e.preventDefault();burger.focus()}
    }
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change',function(m){if(m.matches) setOpen(false)});
}

/* Aparición con scroll */
var els=[].slice.call(document.querySelectorAll('.rv'));
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
  els.forEach(function(el){io.observe(el)});
} else els.forEach(function(el){el.classList.add('in')});

/* Subnavegación de la carta: marca la categoría visible */
var sn=[].slice.call(document.querySelectorAll('.subnav a'));
if(sn.length&&'IntersectionObserver' in window){
  var map={}; sn.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  var so=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){sn.forEach(function(a){a.classList.remove('on')});var a=map[x.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-30% 0px -60% 0px'});
  Object.keys(map).forEach(function(id){var s=document.getElementById(id);if(s)so.observe(s)});
}

/* Carrusel infinito de ramen */
document.querySelectorAll('[data-carrusel]').forEach(function(root){
  var view=root.querySelector('.carr-view'), prev=root.querySelector('[data-prev]'), next=root.querySelector('[data-next]'), pbtn=root.querySelector('[data-pausa]'), estado=root.querySelector('.carr-state');
  var originals=[].slice.call(view.children);
  [1,2].forEach(function(){originals.forEach(function(c){var k=c.cloneNode(true);k.setAttribute('aria-hidden','true');k.setAttribute('data-clon','');k.querySelectorAll('a,button').forEach(function(a){a.tabIndex=-1});view.appendChild(k)})});
  var setW=0, pos=0, last=0, hover=false, focus=false, touching=false, manual=false, visible=true, idleUntil=0, raf=0, velocidad=38;
  function medir(){var c=view.children; setW=c[originals.length].offsetLeft-c[0].offsetLeft; return setW}
  function normalizar(){if(!setW) return; var s=view.scrollLeft; if(s>=2*setW){view.scrollLeft=s-setW;pos=view.scrollLeft} else if(s<setW*0.5){view.scrollLeft=s+setW;pos=view.scrollLeft}}
  function corre(){return !reduce.matches&&!manual&&!hover&&!focus&&!touching&&visible&&!document.hidden&&performance.now()>idleUntil}
  function paso(t){
    raf=requestAnimationFrame(paso);
    var dt=Math.min(64,t-last); last=t;
    if(!setW) return;
    if(Math.abs(view.scrollLeft-pos)>2) pos=view.scrollLeft;
    if(corre()){pos+=velocidad*dt/1000; view.scrollLeft=pos}
    normalizar();
  }
  function actualizar(){
    var r=reduce.matches;
    if(pbtn){pbtn.hidden=r; pbtn.textContent=manual?'Reanudar':'Pausar'; pbtn.setAttribute('aria-pressed',manual?'true':'false')}
    if(estado) estado.textContent=r?'Deslizá o usá las flechas para ver todos los ramen.':(corre()||manual===false?'Se mueve solo. Pasá el mouse o tocá para detenerlo.':'En pausa.');
  }
  function mover(dir){
    medir(); var w=originals[0].getBoundingClientRect().width+16;
    idleUntil=performance.now()+4000;
    view.scrollBy({left:dir*w,behavior:reduce.matches?'auto':'smooth'});
  }
  prev&&prev.addEventListener('click',function(){mover(-1)});
  next&&next.addEventListener('click',function(){mover(1)});
  pbtn&&pbtn.addEventListener('click',function(){manual=!manual;actualizar()});
  root.addEventListener('mouseenter',function(){hover=true});
  root.addEventListener('mouseleave',function(){hover=false});
  root.addEventListener('focusin',function(){focus=true});
  root.addEventListener('focusout',function(e){if(!root.contains(e.relatedTarget)) focus=false});
  view.addEventListener('touchstart',function(){touching=true},{passive:true});
  var fin=function(){touching=false;idleUntil=performance.now()+2500};
  view.addEventListener('touchend',fin,{passive:true}); view.addEventListener('touchcancel',fin,{passive:true});
  view.addEventListener('wheel',function(){idleUntil=performance.now()+2500},{passive:true});
  view.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){mover(1)}else if(e.key==='ArrowLeft'){mover(-1)}});
  if('IntersectionObserver' in window) new IntersectionObserver(function(en){visible=en[0].isIntersecting}).observe(root);
  document.addEventListener('visibilitychange',actualizar);
  reduce.addEventListener('change',actualizar);
  function iniciar(){medir(); view.scrollLeft=setW; pos=view.scrollLeft; last=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(paso); actualizar()}
  window.addEventListener('load',iniciar); window.addEventListener('resize',function(){var f=view.scrollLeft-setW; medir(); view.scrollLeft=setW+((f%setW)+setW)%setW; pos=view.scrollLeft});
  if(document.readyState==='complete') iniciar();
  view.setAttribute('tabindex','0');
});

/* Galería: ampliar foto */
var lb=document.getElementById('lb');
if(lb&&lb.showModal){
  var lim=lb.querySelector('img'), lcap=lb.querySelector('p'), opener=null;
  document.querySelectorAll('[data-ampliar]').forEach(function(b){
    b.addEventListener('click',function(){opener=b;lim.src=b.dataset.ampliar;lim.alt=b.dataset.alt||'';lcap.textContent=b.dataset.alt||'';lb.showModal()});
  });
  lb.querySelector('.x').addEventListener('click',function(){lb.close()});
  lb.addEventListener('click',function(e){if(e.target===lb) lb.close()});
  lb.addEventListener('close',function(){lim.removeAttribute('src');if(opener) opener.focus()});
} else document.querySelectorAll('[data-ampliar]').forEach(function(b){b.addEventListener('click',function(){window.open(b.dataset.ampliar,'_blank','noopener')})});
})();
