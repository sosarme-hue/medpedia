/* Analítica propia de Medpedia, sin cookies ni almacenamiento en el navegador: cuenta la página vista y su origen. */
(function(){var q=new URLSearchParams(location.search),u=(q.get("utm_source")||"").slice(0,80),l=document.documentElement.lang==="en"?"en":"es";
function send(o){o.u=u;o.l=l;var b=JSON.stringify(o);try{if(navigator.sendBeacon&&navigator.sendBeacon("/api/hit.php",new Blob([b],{type:"application/json"})))return;}catch(e){}try{fetch("/api/hit.php",{method:"POST",body:b,headers:{"Content-Type":"application/json"},keepalive:true});}catch(e){}}
window.mpHit=function(e,p){send({e:e,p:p||""});};window.mpSrc=u;
if(navigator.webdriver)return;send({e:"view",p:location.pathname,r:document.referrer});})();
