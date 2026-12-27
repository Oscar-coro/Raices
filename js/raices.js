(function(){
"use strict";
function $(s){return document.querySelector(s)}
function crear(t,txt,clase){var n=document.createElement(t);if(txt)n.textContent=txt;if(clase)n.className=clase;return n}

/* ---------- Hoy (hora de Buenos Aires) ---------- */
var DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
function minutos(h){var p=h.split(":");return p[0]*60+ +p[1]}
(function(){
  var ba=new Date(new Date().toLocaleString("en-US",{timeZone:"America/Argentina/Buenos_Aires"}));
  var dia=ba.getDay(),ahora=ba.getHours()*60+ba.getMinutes(),filas=[].slice.call(document.querySelectorAll(".afiche"));
  for(var i=0;i<7;i++){
    var d=(dia+i)%7,f=filas.filter(function(x){return +x.dataset.dia===d})[0];
    if(!f)continue;
    var desde=minutos(f.dataset.desde),hasta=f.dataset.hasta?minutos(f.dataset.hasta):null;
    if(i===0&&ahora>=(hasta||20*60))continue;
    var texto;
    if(i===0&&ahora>=desde)texto="Ahora en Raíces: "+f.dataset.nombre+(hasta?", hasta las "+f.dataset.hasta:", desde las "+f.dataset.desde)+".";
    else texto=(i===0?"Hoy":i===1?"Mañana":"El "+DIAS[d])+" a las "+f.dataset.desde+": "+f.dataset.nombre+".";
    $("#hoy").textContent=texto;
    if(i===0)f.classList.add("es-hoy");
    break;
  }
})();

/* ---------- Diálogos ---------- */
document.querySelectorAll("dialog").forEach(function(d){
  d.querySelector("[data-cerrar]").addEventListener("click",function(){d.close()});
  d.addEventListener("click",function(e){if(e.target===d)d.close()});
});
var flyer=$("#flyer");
document.querySelectorAll("[data-flyer]").forEach(function(b){b.addEventListener("click",function(){
  var im=flyer.querySelector("img");im.src=b.dataset.flyer;im.alt=b.getAttribute("aria-label").replace("Ver flyer","Flyer");flyer.showModal()})});

/* ---------- Fotos ---------- */
var FOTOS=[
  ["fot1.jpg","Proyección y debate en el salón, con obras de arte en la pared"],
  ["fot5.jpg","Personas pintando baldosas en la vereda"],
  ["fot6.jpg","Cena compartida en el salón de Raíces"],
  ["1000449907.jpg","Charla con cuatro expositores en el salón"],
  ["1000449865.jpg","Público escuchando una charla"],
  ["1000449867.jpg","Dos expositores durante una charla"],
  ["1000480834.jpg","Grupo reunido en un salón con paredes de madera"],
  ["1000480852.jpg","Dos jóvenes escuchando en una actividad"],
  ["fot3.jpg","Vecinos con hojas en la mano, reunidos en la vereda de noche"],
  ["fot4.jpg","Grupo en la vereda frente a baldosas pintadas"],
  ["1000444200.jpg","Velas encendidas en la calle junto a un cartel"],
  ["1000450422.jpg","Grupo con un cartel que dice Las Malvinas son argentinas"],
  ["fot2.jpg","Actividad en la calle con una bandera de PXC Comuna 4"],
  ["1000429791.jpg","Un niño en el salón de Raíces"]
];
var visor=$("#visor"),actual=0;
function ver(i){actual=(i+FOTOS.length)%FOTOS.length;var f=FOTOS[actual],im=$("#visor-foto");
  im.src="imagenes/gale/"+f[0];im.alt=f[1];$("#visor-texto").textContent=f[1];
  $("#visor-cuenta").textContent="Foto "+(actual+1)+" de "+FOTOS.length;if(!visor.open)visor.showModal()}
FOTOS.forEach(function(f,i){var b=crear("button","","tinta"),im=crear("img");b.type="button";
  im.src="imagenes/gale/"+f[0];im.alt="Ampliar foto: "+f[1];im.loading="lazy";b.appendChild(im);
  b.addEventListener("click",function(){ver(i)});$("#fotos").appendChild(b)});
$("#ant").addEventListener("click",function(){ver(actual-1)});
$("#sig").addEventListener("click",function(){ver(actual+1)});
visor.addEventListener("keydown",function(e){if(e.key==="ArrowLeft")ver(actual-1);if(e.key==="ArrowRight")ver(actual+1)});

/* ---------- Copiar correo ---------- */
$("#copiar").addEventListener("click",function(){
  var av=$("#copiado"),falla=function(){av.textContent="No se pudo copiar. Seleccioná el correo y copialo a mano."};
  if(!navigator.clipboard)return falla();
  navigator.clipboard.writeText("ub2deoctubre.raices@gmail.com").then(function(){av.textContent="Correo copiado."},falla)});

/* ---------- Publicaciones: una tapa por texto, un color por autor ---------- */
var MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
var pubs=PUBLICACIONES.filter(function(p){return p.archivo}).reverse(),tapas=$("#tapas"),filtro=$("#filtro"),cuentas={},dlg=$("#texto");
pubs.forEach(function(p){cuentas[p.autor]=(cuentas[p.autor]||0)+1});
var autores=Object.keys(cuentas).sort(function(a,b){return cuentas[b]-cuentas[a]||a.localeCompare(b)});
function color(a){return "c"+(autores.indexOf(a)%7+1)}
pubs.forEach(function(p,i){
  var f=p.fecha.split("/"),fecha=+f[0]+" de "+MESES[f[1]-1]+" de "+f[2],li=crear("li","",i===0?"nueva":""),b=crear("button","","tapa "+color(p.autor));
  li.dataset.autor=p.autor;b.type="button";
  b.appendChild(crear("span",p.titulo,"tapa-titulo"));if(i===0)b.appendChild(crear("span",p.resumen,"tapa-resumen"));b.appendChild(crear("span",p.autor,"tapa-autor"));b.appendChild(crear("span",fecha,"tapa-fecha"));
  b.addEventListener("click",function(){
    $("#t-titulo").textContent=p.titulo;$("#t-datos").textContent=p.autor+", "+fecha;$("#t-resumen").textContent=p.resumen;
    var a=$("#t-pdf");a.href="pdfPublicaciones/"+encodeURIComponent(p.archivo);a.textContent="Abrir el PDF"+(p.kb?" ("+p.kb+" KB)":"");
    dlg.showModal();dlg.scrollTop=0});
  li.appendChild(b);tapas.appendChild(li)});
function filtrar(autor){var n=0;
  [].forEach.call(tapas.children,function(li){li.hidden=!!autor&&li.dataset.autor!==autor;if(!li.hidden)n++});
  tapas.classList.toggle("filtrada",!!autor);
  [].forEach.call(filtro.children,function(b){b.setAttribute("aria-pressed",b.dataset.autor===autor)});
  $("#cuenta").textContent=n+(n===1?" texto":" textos")+(autor?" de "+autor:"")}
[""].concat(autores).forEach(function(a){
  var b=crear("button",a?a+" ("+cuentas[a]+")":"Todos",a?color(a):"c0");b.type="button";b.dataset.autor=a;
  b.addEventListener("click",function(){filtrar(a)});filtro.appendChild(b)});
filtrar("");

/* ---------- Profundidad: cada plano del fondo sube a su propia velocidad ---------- */
var planos=[].slice.call(document.querySelectorAll(".fondo i")),quieto=matchMedia("(prefers-reduced-motion:reduce)"),cuadro=0;
function mover(){cuadro=0;var largo=Math.max(1,document.documentElement.scrollHeight-innerHeight),av=scrollY/largo;
  planos.forEach(function(p){p.style.transform=quieto.matches?"":"translate3d(0,"+(-av*innerHeight*p.dataset.vel*4).toFixed(1)+"px,0)"})}
addEventListener("scroll",function(){if(!cuadro)cuadro=requestAnimationFrame(mover)},{passive:true});mover();

/* ---------- Líneas al ancho del afiche ----------
   Cada .l se ensancha o se condensa (62 a 125 %) y después se escala hasta ocupar
   todo el ancho, como los tipos de madera de distinto cuerpo. */
var ANCHOS=[62,75,87,100,112,125],previo=new WeakMap();
function ajustar(){document.querySelectorAll(".l").forEach(function(l){
  var W=l.parentNode.clientWidth;if(!W||previo.get(l)===W)return;previo.set(l,W);
  var ideal=W*(parseFloat(getComputedStyle(l).getPropertyValue("--ideal"))||.26),mejor=null;
  l.style.fontSize="100px";l.style.display="inline-block";
  ANCHOS.forEach(function(a){l.style.fontStretch=a+"%";var t=W/l.getBoundingClientRect().width*100;
    if(!mejor||Math.abs(t-ideal)<Math.abs(mejor[1]-ideal))mejor=[a,t]});
  l.style.display="";l.style.fontStretch=mejor[0]+"%";l.style.fontSize=(mejor[1]*.995).toFixed(2)+"px"})}
document.querySelectorAll(".l").forEach(function(l){if(/[ÁÉÍÓÚÑ]/.test(l.textContent.toUpperCase()))l.classList.add("tilde")});
ajustar();new ResizeObserver(ajustar).observe(document.body);
if(document.fonts){document.fonts.load('900 20px Archivo').then(function(){previo=new WeakMap();ajustar()})}
})();
