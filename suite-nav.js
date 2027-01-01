/* Lo que comparten las tres apps por dentro: los botones del encabezado (ocultar montos y ajustes), el modo simple o completo,
   ocultar montos, y el aviso al index de que hay una ventana abierta. Habla con el index por postMessage. */
(function(){
  var EN = false; try{ EN = window.parent !== window; }catch(e){ EN = true; }
  function enviar(m){ try{ window.parent.postMessage(m, location.origin); }catch(e){} }
  // cada toque avisa al index (como máximo cada 3 s): Google solo deja renovar el acceso a Drive tras un gesto de la persona
  if(EN){ var ultG = 0; document.addEventListener('pointerdown', function(){ var t = Date.now(); if(t-ultG<3000) return; ultG = t; enviar({suite:'gesto'}); }, true); }
  // el index avisa si muestra la columna lateral (escritorio): entonces estos controles sobran
  if(/[?&]rail=1/.test(location.search)) document.documentElement.classList.add('rail');
  window.addEventListener('message', function(e){
    if(e.origin !== location.origin || !e.data || e.data.suite !== 'layout') return;
    document.documentElement.classList.toggle('rail', !!e.data.rail);
  });

  // ---------- Modo simple / completo (una sola preferencia para toda la suite, propia de cada dispositivo) ----------
  var MODO = 'suite_modo';
  function modo(){ var v = null; try{ v = localStorage.getItem(MODO); }catch(e){} return v==='simple' ? 'simple' : 'completo'; }
  function avisarModo(){ document.documentElement.classList.toggle('suite-simple', modo()==='simple'); try{ window.dispatchEvent(new CustomEvent('suite-modo', {detail:modo()})); }catch(e){} }
  document.documentElement.classList.toggle('suite-simple', modo()==='simple');

  // ---------- Ocultar montos ----------
  // Reemplaza en pantalla cualquier cifra con $ por «$ •••» antes de que se pinte. No toca los datos ni lo que escribes en los campos:
  // el texto original queda guardado en memoria y vuelve igual al mostrarlos.
  var OCULTO = 'suite_ocultar', RE = /\$\s?\d[\d.,]*(?:\s?(?:millones|mil|M)(?![a-záéíóúñ]))?/g, MASC = '$\u2009•••';
  var originales = new WeakMap(), vigia = null;
  function oculto(){ try{ return localStorage.getItem(OCULTO)==='1'; }catch(e){ return false; } }
  function tapar(n){
    var p = n.parentNode, t = n.nodeValue;
    if(!t || t.indexOf('$')<0 || !p || /^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName)) return;
    var m = t.replace(RE, MASC); if(m===t) return;
    originales.set(n, {t:t, m:m}); n.nodeValue = m;
  }
  function textos(raiz, fn){
    if(raiz.nodeType===3){ fn(raiz); return; }
    if(raiz.nodeType!==1) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), l = []; while(w.nextNode()) l.push(w.currentNode); l.forEach(fn);
  }
  function aplicarOculto(){
    if(!document.body) return;
    var on = oculto();
    document.documentElement.classList.toggle('montos-ocultos', on);
    if(on){
      textos(document.body, tapar);
      if(!vigia){
        vigia = new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==='characterData') tapar(m.target); else m.addedNodes.forEach(function(n){ textos(n, tapar); }); }); });
        vigia.observe(document.body, {childList:true, subtree:true, characterData:true});
      }
    } else {
      if(vigia){ vigia.disconnect(); vigia = null; }
      textos(document.body, function(n){ var o = originales.get(n); if(o && n.nodeValue===o.m) n.nodeValue = o.t; originales.delete(n); });
    }
    document.querySelectorAll('.sn-ojo').forEach(pintarOjo);
  }
  function pintarOjo(b){ var on = oculto(); b.innerHTML = ic(on ? 'ojo-no' : 'ojo', 21); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Mostrar los montos' : 'Ocultar los montos'); b.title = on ? 'Mostrar los montos' : 'Ocultar los montos'; }
  function alternarOculto(){ try{ if(oculto()) localStorage.removeItem(OCULTO); else localStorage.setItem(OCULTO,'1'); }catch(e){} aplicarOculto(); }
  window.addEventListener('storage', function(e){ if(e.key===OCULTO || e.key===null) aplicarOculto(); if(e.key===MODO || e.key===null) avisarModo(); });
  if(document.body) aplicarOculto(); else document.addEventListener('DOMContentLoaded', aplicarOculto);

  // ---------- Ventanas: el index esconde la barra de abajo mientras hay una abierta ----------
  if(EN){
    var antes = false, pend = false;
    var hay = function(){
      var l = document.querySelectorAll('#modalOverlay, .mg-overlay:not([hidden]), #suiteDlg.show, .wr');
      for(var i=0;i<l.length;i++) if(l[i].getClientRects().length) return true;
      return false;
    };
    var revisar = function(){ pend = false; var h = hay(); if(h!==antes){ antes = h; enviar({suite:'modal', abierto:h}); } };
    var ojear = function(){ if(!pend){ pend = true; setTimeout(revisar, 0); } };
    var armar = function(){ new MutationObserver(ojear).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['hidden','class']}); revisar(); };
    if(document.body) armar(); else document.addEventListener('DOMContentLoaded', armar);
  }

  // ---------- Deslizar hacia abajo para cerrar una ventana (desde la rayita o el título), igual que tocar afuera ----------
  // Los oyentes van solo en los contenedores de ventanas: el resto de la pantalla se desplaza sin esperar a este código.
  var hoja = null, yIni = 0, baja = 0, tIni = 0;
  function suelta(s){ s.style.transition = 'transform .18s ease-out'; s.style.transform = ''; }
  function arrastre(c){
    c.addEventListener('touchstart', function(e){
      hoja = null; var s = e.target.closest && e.target.closest('.modal-sheet, .mg-box, #sheet, #syncSheet');
      if(!s || e.touches.length!==1 || window.innerWidth>=600 || s.scrollTop>0 || e.target.closest('button, input, select, textarea, a, summary, label')) return;
      if(e.touches[0].clientY - s.getBoundingClientRect().top > 64) return;
      hoja = s; yIni = e.touches[0].clientY; baja = 0; tIni = Date.now();
    }, {passive:true});
    c.addEventListener('touchmove', function(e){
      if(!hoja) return; baja = Math.max(0, e.touches[0].clientY - yIni);
      if(baja>4 && e.cancelable) e.preventDefault();
      hoja.style.animation = 'none'; hoja.style.transition = 'none'; hoja.style.transform = baja>4 ? 'translateY('+baja+'px)' : '';
    }, {passive:false});
    var fin = function(){
      if(!hoja) return; var s = hoja, d = baja; hoja = null; if(d<=4) return;
      if(d<110 && !(d>36 && d/(Date.now()-tIni)>.6)){ suelta(s); return; }
      s.style.transition = 'transform .15s ease-in'; s.style.transform = 'translateY(100%)';
      setTimeout(function(){
        var o = s.parentNode; if(!o) return;
        if(o.classList.contains('mg-overlay') && window.__cerrarVentana) window.__cerrarVentana(o); else o.click();
        setTimeout(function(){ if(s.isConnected) suelta(s); }, 40);   // las ventanas fijas vuelven a su sitio
      }, 150);
    };
    c.addEventListener('touchend', fin); c.addEventListener('touchcancel', function(){ if(hoja) suelta(hoja); hoja = null; });
  }
  var armarArrastre = function(){ document.querySelectorAll('#modal-root, .mg-overlay, #overlay, #syncOverlay').forEach(arrastre); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', armarArrastre); else armarArrastre();

  // «Atrás» del celular: el index pide cerrar la ventana que esté encima
  window.addEventListener('message', function(e){
    if(e.origin!==location.origin || !e.data || e.data.suite!=='cerrar') return;
    var ver = function(s){ return Array.prototype.filter.call(document.querySelectorAll(s), function(x){ return x.getClientRects().length; }).pop(); };
    var x;
    if(ver('#suiteDlg.show')) document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true, cancelable:true}));
    else if((x = ver('.wr .wr-x'))) x.click();
    else if((x = ver('#modalOverlay'))) x.click();                       // igual que tocar afuera: las ventanas bloqueadas no se cierran
    else if((x = ver('.mg-overlay:not([hidden])')) && window.__cerrarVentana) window.__cerrarVentana(x);
    else if(x){ var c = x.querySelector('.mg-x, .close-x, [aria-label^="Cerrar"], [data-cerrar]'); if(c) c.click(); else x.click(); }
  });

  window.SuiteNav = {
    arrastre: arrastre, enSuite: EN, enviar: enviar, modo: modo, avisarModo: avisarModo, oculto: oculto, alternarOculto: alternarOculto, aplicarOculto: aplicarOculto,
    ponerModo: function(m){ try{ localStorage.setItem(MODO, m==='simple' ? 'simple' : 'completo'); }catch(e){} avisarModo(); },
    // Botones del encabezado, iguales en las tres apps
    menu: function(){
      return '<span class="sn"><button type="button" class="sn-menu sn-ojo"></button>'+(EN ? '<button type="button" class="sn-menu sn-aj sn-mobile" aria-label="Ajustes">'+ic('gear',21)+'</button>' : '')+'</span>';
    },
    iniciar: function(){
      document.querySelectorAll('.sn-ojo').forEach(function(b){ pintarOjo(b); b.addEventListener('click', alternarOculto); });
      document.querySelectorAll('.sn-aj').forEach(function(b){ b.addEventListener('click', function(){ enviar({suite:'abrir-menu'}); }); });
    }
  };
})();
