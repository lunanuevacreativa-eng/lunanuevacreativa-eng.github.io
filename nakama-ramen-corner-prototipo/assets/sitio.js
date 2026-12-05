(function(){
'use strict';
document.body.classList.remove('no-js');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
if(!reduce.matches) document.body.classList.add('con-movimiento');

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

/* Aparición con scroll: el contenido ya es visible; la clase solo suma un leve desplazamiento */
var els=[].slice.call(document.querySelectorAll('.rv'));
if(document.body.classList.contains('con-movimiento')&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('entrar');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.06});
  els.forEach(function(el){io.observe(el)});
}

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
