"use strict";
(function(){
  if(!("serviceWorker" in navigator)||!window.isSecureContext||location.protocol==="file:")return;
  navigator.serviceWorker.register("./sw.js").catch(error=>console.info("Offline cache not available:",error.message));
  let prompt=null;
  const install=document.getElementById("installApp");
  const mode=window.matchMedia("(display-mode: standalone)");
  window.addEventListener("beforeinstallprompt",event=>{
    event.preventDefault();prompt=event;if(install&&!mode.matches)install.hidden=false;
  });
  install?.addEventListener("click",async()=>{
    if(!prompt)return;
    const pending=prompt;prompt=null;install.hidden=true;
    await pending.prompt();
  });
  window.addEventListener("appinstalled",()=>{prompt=null;if(install)install.hidden=true});
})();
