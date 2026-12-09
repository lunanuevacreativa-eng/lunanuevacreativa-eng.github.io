(function(){
  var d=document, h=d.documentElement;
  var b=d.querySelector('.menu-boton'), m=d.getElementById('menu');
  if(b&&m){
    h.classList.add('js'); b.hidden=false;
    b.addEventListener('click',function(){
      var a=m.classList.toggle('abierto'); b.setAttribute('aria-expanded',a?'true':'false'); b.textContent=a?'Cerrar':'Menú';
    });
  }
  var f=d.getElementById('form-consulta');
  if(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var n=f.nombre.value.trim(), s=f.servicio.value, i=f.text.value.trim();
      var t='Hola Carla, vi tu web'+(n?' y soy '+n:'')+'.'+(s?' Quiero consultarte por: '+s+'.':'')+(i&&i.indexOf('quiero consultarte por tus servicios')<0?' '+i:(s?'':' Quiero consultarte por tus servicios.'));
      window.open('https://wa.me/5493517914245?text='+encodeURIComponent(t),'_blank','noopener');
    });
  }
})();
