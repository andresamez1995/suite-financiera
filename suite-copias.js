/* Copias automáticas: una por día en este mismo dispositivo (se guardan las últimas 7), más una justo antes de importar o restaurar.
   Sirven para deshacer un error grande. No reemplazan el respaldo: si se borra la app, se borran con ella. */
(function(){
  'use strict';
  var DB = 'suite_copias', T = 'copias', MAX = 7;
  function abrir(){ return new Promise(function(ok, no){ var r = indexedDB.open(DB, 1); r.onupgradeneeded = function(){ r.result.createObjectStore(T, {keyPath:'id'}); }; r.onsuccess = function(){ ok(r.result); }; r.onerror = function(){ no(r.error); }; }); }
  function usar(modo, fn){ return abrir().then(function(db){ return new Promise(function(ok, no){ var t = db.transaction(T, modo), q = fn(t.objectStore(T)); t.oncomplete = function(){ db.close(); ok(q && q.result); }; t.onerror = t.onabort = function(){ db.close(); no(t.error); }; }); }); }
  function dia(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function listar(){ return usar('readonly', function(s){ return s.getAll(); }).then(function(l){ return (l||[]).sort(function(a,b){ return b.ts-a.ts; }); }); }
  function podar(){ return listar().then(function(l){
    var sobran = l.filter(function(x){ return !x.previa; }).slice(MAX).concat(l.filter(function(x){ return x.previa; }).slice(2));
    return sobran.length ? usar('readwrite', function(s){ sobran.forEach(function(x){ s.delete(x.id); }); }) : null; }); }
  // storage: {clave: texto}. previa: copia hecha justo antes de reemplazar los datos
  function guardar(storage, previa){
    var g = {}; try{ g = JSON.parse(storage.finanzas_app_v12||'{}') || {}; }catch(e){ return Promise.resolve(false); }   // datos dañados: no se pisa una copia buena
    var n = function(a){ return Array.isArray(a) ? a.length : 0; };
    if(!Object.keys(storage).length) return Promise.resolve(false);
    var d = new Date(), r = {id:(previa ? 'previa-'+d.getTime() : dia(d)), fecha:dia(d), ts:d.getTime(), previa:!!previa, gastos:n(g.expenses), ingresos:n(g.incomes), cuentas:n(g.accounts), storage:storage};
    return listar().then(function(l){
      var ult = l.filter(function(x){ return !x.previa; })[0];
      if(!previa && ult && ult.fecha===r.fecha) return false;   // la de hoy es la primera del día: así quedó ayer
      return usar('readwrite', function(s){ s.put(r); }).then(podar).then(function(){ return true; });
    });
  }
  window.SuiteCopias = { guardar:guardar, listar:listar };
})();
