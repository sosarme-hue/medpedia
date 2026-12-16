/* Aviso de cookies y Google Analytics 4 con consentimiento previo.
   Analytics solo se carga si el visitante pulsa «Aceptar». La elección se guarda en
   localStorage y en la cookie técnica mp_consent (180 días). window.mpConsentOpen()
   vuelve a mostrar el aviso (botón de la página de privacidad). */
(function(){
var GA="G-Q7402V0Y3Q",K="mp_consent";
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=window.gtag||gtag;
gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"});
function get(){var c=null;try{c=localStorage.getItem(K)}catch(e){}if(!c){var m=document.cookie.match(/(?:^|; )mp_consent=([^;]+)/);c=m?m[1]:null}return c}
function save(v){try{localStorage.setItem(K,v)}catch(e){}document.cookie=K+"="+v+"; Max-Age=15552000; Path=/; SameSite=Lax; Secure";}
function loadGA(){if(window.mpGAon)return;window.mpGAon=1;gtag("consent","update",{analytics_storage:"granted"});
var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+GA;document.head.appendChild(s);
gtag("js",new Date());gtag("config",GA);}
function clearGA(){var h=location.hostname.replace(/^www\./,"");document.cookie.split("; ").forEach(function(c){var n=c.split("=")[0];
if(/^_ga/.test(n))["",";domain=."+h,";domain="+h].forEach(function(d){document.cookie=n+"=; Max-Age=0; Path=/"+d})})}
if(get()==="granted")loadGA();
var T={es:["Usamos cookies de Google Analytics para saber cuántas personas visitan Medpedia y qué páginas leen. Solo se activan si las aceptas.","Aceptar","Rechazar","Más información","Aviso de cookies"],
en:["We use Google Analytics cookies to see how many people visit Medpedia and which pages they read. They are only switched on if you accept them.","Accept","Reject","More information","Cookie notice"]};
var box=null;
function lang(){return document.documentElement.lang==="en"?"en":"es"}
function paint(){if(!box)return;var t=T[lang()];box.setAttribute("aria-label",t[4]);
box.querySelector("p").innerHTML=t[0]+' <a href="/privacidad/">'+t[3]+"</a>";box.querySelector(".mp-cc-no").textContent=t[2];box.querySelector(".mp-cc-ok").textContent=t[1];}
function build(){if(box)return box;
var st=document.createElement("style");st.textContent="#mp-cc{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:720px;margin:0 auto;background:#fff;color:#16323a;border:1px solid #d5e0e3;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:16px 18px;font:15px/1.45 Inter,system-ui,sans-serif;display:none}#mp-cc p{margin:0 0 12px}#mp-cc a{color:inherit;text-decoration:underline}#mp-cc .mp-cc-b{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}#mp-cc button{font:inherit;font-weight:600;border-radius:999px;padding:.55em 1.3em;cursor:pointer;border:1px solid #143d46}#mp-cc .mp-cc-ok{background:#143d46;color:#fff}#mp-cc .mp-cc-no{background:#fff;color:#143d46}";
document.head.appendChild(st);
box=document.createElement("div");box.id="mp-cc";box.setAttribute("role","dialog");box.setAttribute("aria-live","polite");
box.innerHTML='<p></p><div class="mp-cc-b"><button type="button" class="mp-cc-no"></button><button type="button" class="mp-cc-ok"></button></div>';
document.body.appendChild(box);paint();
box.querySelector(".mp-cc-ok").onclick=function(){save("granted");box.style.display="none";loadGA()};
box.querySelector(".mp-cc-no").onclick=function(){var was=window.mpGAon;save("denied");clearGA();box.style.display="none";if(was)location.reload()};
try{new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})}catch(e){}
return box}
window.mpConsentOpen=function(){build().style.display="block"};
function init(){var c=get();if(c!=="granted"&&c!=="denied")window.mpConsentOpen()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
