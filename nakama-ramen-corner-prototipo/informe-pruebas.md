# Informe de pruebas · Prototipo web Nakama Ramen Corner (LNC-0144)

Fecha: sábado 5 de diciembre de 2026 (hora de Córdoba). Responsable: Mateo · Programador Senior, Luna Nueva Creativa.
Estado: **primera versión armada y probada en la compu; todavía NO está publicada** (ver «Publicación»). Nada se le mandó al cliente.

## 1. Publicación

- URL fija pedida: https://lunanuevacreativa-eng.github.io/nakama-ramen-corner-prototipo/ → hoy devuelve **404** porque no se pudo subir.
- Cómo se publican las demos anteriores: son carpetas dentro del repo `lunanuevacreativa-eng/lunanuevacreativa-eng.github.io` (por ejemplo `demo-bianca-612/`), subidas con la sesión de esa cuenta en el navegador (los commits figuran como «web-flow»). En la compu no hay ninguna credencial de esa cuenta (ni `gh`, ni `git`, ni token).
- Lo que probé: el conector de GitHub conectado entra como **carlaguerragiova-art**, no como lunanuevacreativa-eng. Al intentar crear `nakama-ramen-corner-prototipo/robots.txt` en ese repo, GitHub respondió exactamente: `PUT https://api.github.com/repos/lunanuevacreativa-eng/lunanuevacreativa-eng.github.io/contents/nakama-ramen-corner-prototipo/robots.txt: 403 Resource not accessible by integration`. Además ese conector solo envía texto, así que no podría subir las fotos.
- No inventé otra vía (no usé la sesión del navegador ni cuentas de Carla).
- **Listo para subir**: carpeta `/workspace/demos/subir-nakama-ramen-corner-prototipo/` (64 archivos, 2,3 MB) y su zip `/workspace/demos/subir-nakama-ramen-corner-prototipo.zip`. Hay que subir **el contenido** de esa carpeta a una carpeta nueva llamada `nakama-ramen-corner-prototipo` en la raíz del repo (igual que las demos anteriores), con la sesión de lunanuevacreativa-eng en el navegador. Todas las rutas del sitio ya están armadas para esa dirección (`/nakama-ramen-corner-prototipo/…`), y canonical, og:image y sitemap apuntan a la URL fija.
- Después de subir, verificar con `curl -I` cada página y la 404 (la lista está en la sección 3).
- Igual que las demos anteriores, el sitio publicado lleva `noindex, nofollow` para que Google no lo indexe antes de que el cliente lo apruebe.

## 2. Qué se construyó (web multipágina)

Código fuente y generador: `/workspace/demos/nakama-ramen-corner-fuente/` (`build.py`, `datos.py`, `imagenes.py`, `plantillas/`). Las páginas son HTML estático generado con un solo encabezado, pie, estilos y script compartidos (sin duplicación a mano).

## 3. Mapa de páginas

| Página | Ruta | Contenido |
|---|---|---|
| Inicio | `/` | Portada con foto real, pilares de la casa, **carrusel infinito de los 7 ramen**, reservas, carta, aviso de reservar |
| Carta | `/carta/` | Carrusel de los 7 ramen + Ramen, Entradas, Postres, Bebidas con foto (cuando hay), descripción y precio de la carta oficial |
| Reservas | `/reservas/` | Formulario: día → turno → hora de llegada → personas → nombre → arma el WhatsApp a +54 9 351 685-2613 |
| Nosotros | `/nosotros/` | Qué es el ramen, la casa, el lugar (con fuentes) |
| Galería | `/galeria/` | Fotos oficiales de platos y merch, con ampliación accesible |
| Contacto | `/contacto/` | Dirección, horarios, mapa, WhatsApp, redes |
| 404 | `/404.html` | Página propia con enlaces a Inicio, Reservas y Carta |
| Extras | `/sitemap.xml`, `/robots.txt` | Sitemap de las 6 páginas |

Funciones: menú con botón (aria-expanded, cierra con Esc, foco atrapado), botón «Reservar mesa» fijo en celular en todas las páginas, título/description/canonical/Open Graph/Twitter por página, schema.org Restaurant con datos reales (sin puntajes ni reseñas), favicon, tipografías propias (sin pedir nada a Google Fonts).

### Carrusel de los 7 ramen
Corre solo y en bucle sin saltos (3 copias del recorrido; al llegar al final vuelve a la posición idéntica del inicio), se pausa con el mouse y con el foco, se desliza con el dedo, tiene botones anterior/siguiente y un botón Pausar/Reanudar. Con `prefers-reduced-motion` queda quieto y navegable con los botones. Las copias del carrusel están ocultas a lectores de pantalla y fuera del orden de tabulación.

## 4. Correcciones sobre el prototipo anterior

- **`img/wonton.webp`**: el archivo existía y era válido; no pude reproducir la falla. Se regeneraron todas las imágenes desde las fuentes oficiales y se verificó que no hay ningún 404 en las 7 páginas, en celular y compu.
- **Todas las fotos reales de Nakama** (tabla de la sección 7). Se auditó el origen de cada imagen del prototipo y de `nakama-sin-usar`: las 14 coinciden con la carta oficial, el Linktree o el Instagram. Se sacó la página de una sola pantalla y se rehízo como web multipágina.
- **Datos sin fuente retirados**: «Espacio accesible para personas en silla de ruedas» (no figura en ninguna fuente), «En feriados el horario puede cambiar», «caldos de 12 horas» para todos (en la carta solo los de cerdo dicen 12 horas), «fideos caseros» para todos (en la carta lo dicen solo el Hot Black Garlic, el Shoyu y el Naruto Simple).
- **Precios**: ahora figuran los de la carta oficial (versión del 3/12/2026) con aviso de que pueden cambiar. No hay ninguna reseña, puntaje ni testimonio (Google Maps muestra un puntaje, pero no se usa).
- **Reservas**: se agregó turno (mediodía/noche) con horas de llegada coherentes con los horarios; la fecha se calcula con la hora de Córdoba (no la del celular); días pasados y domingos bloqueados; el turno de hoy se bloquea si ya pasó; mensaje con `encodeURIComponent` (acentos, ñ, «&», saltos de línea verificados); se sacó el teléfono (WhatsApp ya lo trae); botón de respaldo si el navegador bloquea la apertura; nombre y comentarios con largo máximo; mensajes de error con foco en el campo.
- **Tipografías propias** en vez de Google Fonts, `og:image` absoluta (imagen 1200×630 armada con la foto real), favicon en varios tamaños, preload de la foto de portada, `width`/`height` en todas las imágenes, `srcset` y carga diferida debajo del pliegue.
- **Accesibilidad**: etiquetas en todos los campos, foco visible, contraste AA (se aclaró el amarillo sobre azul), orden de títulos, enlaces con texto claro.

## 5. Pruebas hechas

- Chrome headless en celular 390×844 y escritorio 1440×900: capturas de las 7 páginas en `capturas/` (`*-celu.png`, `*-compu.png` y `*-completa.png`), más `reservas-celu-enviada.png` y `menu-celu-abierto.png`.
- Consola: **0 errores y 0 avisos** en las 6 páginas (en celular y compu); en la 404 solo aparece la línea que el propio navegador escribe por responder con código 404 (es lo esperado); **0 recursos con error 404**; sin desborde horizontal en ninguna.
- Enlaces internos: 359 referencias revisadas, 0 rotas.
- Carrusel: avanza solo (≈38 px/s), se frena con el mouse y con el foco, el botón Pausar/Reanudar funciona, «siguiente» mueve una tarjeta, el salto del bucle cae exactamente en la posición equivalente; con movimiento reducido no se mueve solo y los botones funcionan.
- Menú del celular: abre (aria-expanded=true), el foco queda dentro al tabular, Esc cierra y devuelve el foco al botón.
- Formulario: sin datos muestra el error; con datos de prueba («Lucía Ñandú & Cía», sábado→lunes 21:00, 4 personas) armó el mensaje correcto y la URL `https://wa.me/5493516852613?text=…` bien codificada. No se envió ningún mensaje real.

### Lighthouse (CLI 13.x, puntajes reales: Rendimiento / Accesibilidad / Buenas prácticas / SEO)

Medido sobre una copia local con compresión (como GitHub Pages) y **sin** `noindex` (con `noindex` el SEO baja, por diseño). El sitio a publicar es idéntico salvo esa etiqueta. Los informes completos están en `lighthouse/` (HTML y JSON).

| Página | Celular | Escritorio |
|---|---|---|
| Inicio | 100 / 100 / 100 / 100 (LCP 1.1 s, CLS 0, TBT 70 ms) | 100 / 100 / 100 / 100 (LCP 0.2 s, CLS 0, TBT 0 ms) |
| Carta | 96 / 100 / 100 / 100 (LCP 2.9 s, CLS 0, TBT 10 ms) | 100 / 100 / 100 / 100 (LCP 0.4 s, CLS 0, TBT 0 ms) |
| Reservas | 100 / 100 / 100 / 100 (LCP 1.0 s, CLS 0, TBT 40 ms) | 100 / 100 / 100 / 100 (LCP 0.3 s, CLS 0, TBT 0 ms) |
| Nosotros | 100 / 100 / 100 / 100 (LCP 1.7 s, CLS 0, TBT 20 ms) | 100 / 100 / 100 / 100 (LCP 0.4 s, CLS 0, TBT 0 ms) |
| Galería | 99 / 100 / 100 / 100 (LCP 2.0 s, CLS 0, TBT 20 ms) | 100 / 100 / 100 / 100 (LCP 0.4 s, CLS 0, TBT 0 ms) |
| Contacto | 100 / 100 / 100 / 100 (LCP 0.8 s, CLS 0, TBT 0 ms) | 100 / 100 / 100 / 100 (LCP 0.2 s, CLS 0, TBT 0 ms) |

Después de publicar conviene repetir la medición sobre la URL real (la red de GitHub Pages puede dar variaciones).

## 6. Horarios y datos usados (con fuente)

- Dirección Av. Duarte Quirós 399, X5000 Córdoba y coordenadas: Google Maps (enlace del Linktree).
- Horarios: lunes a viernes 12 a 14:30 y 20 a 22:30; sábado 12 a 14:30 y 20 a 23; domingo cerrado (Google Maps; el sábado se ve en la captura `fuentes/maps.png`).
- WhatsApp +54 9 351 685-2613: Linktree, Facebook y Maps.
- Carta, descripciones, precios, «nuevo», «el más elegido», vegetariano y 10% de descuento en efectivo: carta oficial (`menu.pdf`).
- Links: Carta en PDF, delivery/take away (menu.fu.do/nakama), Instagram, Facebook, Linktree.
- Nosotros: carta oficial + nota de La Nación del 22/08/2024 (apertura en julio de 2019, barra larga, dueño y cocinero Adrián Asato, aprendizaje en Osaka).

## 7. Origen de cada imagen

Todas son material oficial de Nakama. No hay stock ni imágenes generadas con IA.

| Archivo | Qué muestra | Origen |
|---|---|---|
| img/black-garlic-480.webp, img/black-garlic-900.webp | Foto del plato «Hot Black Garlic» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/shoyu-480.webp, img/shoyu-900.webp | Foto del plato «Shoyu» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/naruto-simple-480.webp, img/naruto-simple-900.webp | Foto del plato «Naruto Simple» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/naruto-uzumaki-480.webp, img/naruto-uzumaki-900.webp | Foto del plato «Naruto Uzumaki» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/vegeta-480.webp, img/vegeta-900.webp | Foto del plato «Vegeta SS Ramen» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/suteeki-480.webp, img/suteeki-900.webp | Foto del plato «Suteeki Ramen» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/wonton-480.webp, img/wonton-900.webp | Foto del plato «Wonton Ramen» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/gyozas-480.webp, img/gyozas-900.webp | Foto del plato «Gyozas · 5 u.» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/onigiri-480.webp, img/onigiri-900.webp | Foto del plato «Pork Onigiri · 1 u.» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/karaage-480.webp, img/karaage-900.webp | Foto del plato «Karaage Nakama» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/cheesecake-480.webp, img/cheesecake-900.webp | Foto del plato «Cheesecake japo» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/torta-vasca-480.webp, img/torta-vasca-900.webp | Foto del plato «Torta vasca de matcha» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/lingote-480.webp, img/lingote-900.webp | Foto del plato «Lingote de chocolate» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/banoffee-480.webp, img/banoffee-900.webp | Foto del plato «Banoffee» | Carta oficial de Nakama (`fuentes/menu.pdf`, archivo de Canva de «nakama ramen», 3/12/2026), foto junto al plato |
| img/merch-espalda-480.webp, img/merch-espalda-900.webp | Remera negra con el estampado de Nakama en la espalda | Lista de merch oficial (`fuentes/merch.pdf`, archivo de Canva de «nakama ramen»; es el PDF del enlace «MERCH NAKAMA» del Linktree) |
| img/merch-buzo-mesa-480.webp, img/merch-buzo-mesa-900.webp | Buzo negro de Nakama doblado sobre una mesa del local | Lista de merch oficial (`fuentes/merch.pdf`, archivo de Canva de «nakama ramen»; es el PDF del enlace «MERCH NAKAMA» del Linktree) |
| img/merch-tote-480.webp, img/merch-tote-900.webp | Tote bag negra con el estampado de Nakama | Lista de merch oficial (`fuentes/merch.pdf`, archivo de Canva de «nakama ramen»; es el PDF del enlace «MERCH NAKAMA» del Linktree) |
| img/merch-tote-modelo-480.webp, img/merch-tote-modelo-900.webp | Persona de espaldas con la tote bag de Nakama | Lista de merch oficial (`fuentes/merch.pdf`, archivo de Canva de «nakama ramen»; es el PDF del enlace «MERCH NAKAMA» del Linktree) |
| img/merch-gorra-480.webp, img/merch-gorra-900.webp | Gorra azul con el kanji 仲間 sobre una mesa de madera | Lista de merch oficial (`fuentes/merch.pdf`, archivo de Canva de «nakama ramen»; es el PDF del enlace «MERCH NAKAMA» del Linktree) |
| img/merch-buzo-mesa-2-480.webp, img/merch-buzo-mesa-2-900.webp | Buzo negro de Nakama sobre una mesa junto a un sillón azul | Lista de merch oficial (`fuentes/merch.pdf`, archivo de Canva de «nakama ramen»; es el PDF del enlace «MERCH NAKAMA» del Linktree) |
| img/hero.webp, img/hero-640.webp | Portada: palillos levantando fideos sobre un bowl | Foto de perfil del Linktree oficial linktr.ee/nakamaramen (imagen descargada de ugc.production.linktr.ee; coincide con `fuentes/logo.jpg`) |
| img/og.jpg | Imagen para compartir (1200×630) | Armada con la foto de portada (Linktree) + texto propio de Luna Nueva |
| img/logo.webp, favicon-32/64.png, apple-touch-icon.png | Isotipo redondo de Nakama | Foto de perfil de Instagram @nakamaramencorner (`fuentes/igpp.jpg`, 150 px; es lo único que Instagram deja ver sin iniciar sesión) |
| img/mascota-tanuki.webp, mascota-tanuki-fila.webp | Ilustraciones de la mascota | Ilustraciones de la carta oficial (`menu.pdf`) |

Fotos de `nakama-sin-usar/`: todas salen de la misma carta oficial (karaage, torta vasca, banoffee, Vegeta SS, Naruto Simple) y su `logo.jpg` es la foto de perfil de Instagram; por eso quedaron usadas en la carta.
Se descartó la imagen que muestra Facebook en la vista previa (es un logo rojo anterior con el kanji 家族, que no corresponde a la identidad actual).

## 8. Pendientes y dudas

**Huecos de fotos (para que Nova las baje con el navegador, desde Instagram @nakamaramencorner / Facebook):**
- Instagram y Facebook sin sesión solo dejan ver la foto de perfil, así que **no pude bajar fotos del feed**. No hay fotos de la **fachada/esquina**, del **interior y la barra**, del **equipo** ni de la **cocina** (hoy solo hay fotos de platos y de merch).
- Platos sin foto en la carta: **Gyozas combinadas, Pork Onigiri ahumado, Ebi Onigiri, Kinoko Onigiri**, y las **bebidas**. Los 7 ramen sí tienen foto real.
- Baja resolución: **Banoffee** (256×384 px) y **Suteeki** (427×640 px) vienen así en la carta; **Naruto Simple** (552×500). Convendría pedir los originales a Nakama.
- La foto del Pork Onigiri aparece en la carta junto a los onigiris; se asignó a «Pork Onigiri» (sellado a la plancha con nori), que es el que mejor coincide.
- Las fotos de merch muestran personas de espalda; confirmar con Nakama que están de acuerdo.

**Datos dudosos:**
- Horarios: Facebook dice «12 a 15 y 20 a 23, lunes a sábado»; Google Maps dice 12 a 14:30 y 20 a 22:30 (sábado hasta 23). Se usó Maps. Confirmar con Nakama.
- Facebook: existen dos direcciones (`/NakamaRamen` y `/nakama.ramencorner`); se enlazó `/NakamaRamen`. Confirmar cuál es la oficial.
- Precios: son los de la carta del 3/12/2026; se desactualizan solos. Evaluar si conviene mostrarlos en la web real.
- «Nosotros» usa una nota de prensa de 2024 con el nombre del dueño: confirmar con Nakama antes de mostrarlo.
- Nakama ya tiene un sistema de reservas propio (nakamaramen.meitre.com, en su Linktree y en Maps) y en Facebook aclaran «solo con reserva al WhatsApp». No se incluyó el enlace de Meitre; conviene saberlo para la conversación comercial.
- «Ramen casero» en el título de portada: se apoya en «fideos alcalinos caseros» de la carta; confirmar el tono con Nakama.
