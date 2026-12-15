/* Registro del service worker + eventos para la interfaz: «zooeria-instalar» (se puede instalar) y «zooeria-actualizar» (hay versión nueva). */
(function () {
  window.__zooeriaInstalar = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.__zooeriaInstalar = e; window.dispatchEvent(new Event("zooeria-instalar")); });
  window.addEventListener("appinstalled", function () { window.__zooeriaInstalar = null; window.dispatchEvent(new Event("zooeria-instalada")); });
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./sw.js").then(function (reg) {
      function avisar(w) { window.__zooeriaNueva = w; window.dispatchEvent(new Event("zooeria-actualizar")); }
      if (reg.waiting && navigator.serviceWorker.controller) avisar(reg.waiting);
      reg.addEventListener("updatefound", function () { var w = reg.installing; if (w) w.addEventListener("statechange", function () { if (w.state === "installed" && navigator.serviceWorker.controller) avisar(w); }); });
      setInterval(function () { reg.update().catch(function () {}); }, 60 * 60 * 1000);
    }).catch(function () {});
    var recargado = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (recargado) return; recargado = true; location.reload(); });
  });
})();
