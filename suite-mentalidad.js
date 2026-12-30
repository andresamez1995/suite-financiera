/* «Días adelantado» (la edad de tu plata) — sin pantalla, lo usan el gestor y Hoy; se prueba con Node.
   Idea de YNAB: cuántos días lleva en tus cuentas la plata que gastas. Si gastas hoy lo que te llegó hace 3 días, vives al
   día; si gastas lo que te llegó hace 30, la plata de un mes paga el siguiente y un ingreso atrasado ya no te descuadra.
   Cómo se calcula: todas tus cuentas (menos las tarjetas de crédito) son una sola bolsa. La plata entra (ingresos, saldo
   inicial, avances de tarjeta, ajustes a favor) y sale (gastos, pagos de tarjeta, ajustes en contra) en orden: cada salida
   se lleva primero la plata más vieja. La edad de una salida es el promedio de días de los pesos que se llevó.
   «Vas X días adelantado» = edad promedio, pesada por monto, de lo que salió en los últimos 30 días. */
(function(root){
  'use strict';
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  function dia(iso){ var p = iso.split('-'); return Date.UTC(+p[0], +p[1]-1, +p[2]) / 86400000; }
  function masDias(iso, n){ var d = new Date(Date.UTC(+iso.slice(0,4), +iso.slice(5,7)-1, +iso.slice(8,10)) + n*86400000), p = function(v){ return String(v).padStart(2,'0'); };
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth()+1) + '-' + p(d.getUTCDate()); }   // fechas en UTC puro: no depende de la hora del celular
  function num(v){ v = Number(v); return Number.isFinite(v) ? v : 0; }

  function edadPlata(G, hoy){
    G = G || {};
    var L = function(k){ return Array.isArray(G[k]) ? G[k].filter(function(x){ return x && typeof x==='object'; }) : []; };
    var cuentas = L('accounts'), tarjeta = {}, bolsa = {};
    cuentas.forEach(function(a){ if(a.type==='tarjeta') tarjeta[a.id] = 1; else bolsa[a.id] = 1; });
    var ok = function(x){ return DATE_RE.test(x.date) && x.date <= hoy && x.applied !== false; };
    var ev = [], primero = hoy;
    ['incomes','expenses','transfers','adjustments'].forEach(function(k){ L(k).forEach(function(x){ if(DATE_RE.test(x.date) && x.date < primero) primero = x.date; }); });
    cuentas.forEach(function(a){ var v = num(a.inicial); if(bolsa[a.id] && v) ev.push({d:primero, m:v}); });
    L('incomes').forEach(function(i){ if(ok(i) && bolsa[i.accountId]) ev.push({d:i.date, m:num(i.amount)}); });
    L('expenses').forEach(function(e){ if(ok(e) && bolsa[e.accountId]) ev.push({d:e.date, m:-num(e.amount)}); });
    L('adjustments').forEach(function(j){ if(ok(j) && bolsa[j.accountId]) ev.push({d:j.date, m:num(j.amount)}); });
    L('transfers').forEach(function(t){
      if(!ok(t)) return; var de = bolsa[t.fromId], a = bolsa[t.toId];
      if(de && !a) ev.push({d:t.date, m:-num(t.amount)});          // pago de tarjeta (o plata que sale de tus cuentas)
      else if(!de && a) ev.push({d:t.date, m:num(t.amount)});      // avance o cupo de tarjeta que pasa a tus cuentas
    });
    ev.sort(function(x,y){ return x.d < y.d ? -1 : x.d > y.d ? 1 : (y.m > 0) - (x.m > 0); });   // el mismo día, primero lo que entra
    var cola = [], salidas = [];
    ev.forEach(function(x){
      if(x.m > 0){ cola.push({d:x.d, m:x.m}); return; }
      var resto = -x.m, pesoDias = 0, total = resto;
      while(resto > 0.005 && cola.length){
        var c = cola[0], u = Math.min(resto, c.m);
        pesoDias += u * (dia(x.d) - dia(c.d)); c.m -= u; resto -= u;
        if(c.m <= 0.005) cola.shift();
      }
      if(total > 0.005) salidas.push({d:x.d, m:total, edad: pesoDias/total});   // lo que salió sin plata en la bolsa cuenta con 0 días
    });
    function promedio(desde, hasta){
      var s = 0, p = 0; salidas.forEach(function(o){ if(o.d >= desde && o.d <= hasta){ s += o.m; p += o.m*o.edad; } });
      return s > 0 ? Math.round(p/s) : null;
    }
    var hace30 = masDias(hoy, -29), dias = promedio(hace30, hoy);
    var sal30 = salidas.reduce(function(t,o){ return o.d >= hace30 && o.d <= hoy ? t + o.m : t; }, 0), enBolsa = cola.reduce(function(t,c){ return t + c.m; }, 0);
    var porMes = [], y = +hoy.slice(0,4), mo = +hoy.slice(5,7);
    for(var k=5; k>=0; k--){
      var mm = mo - k, yy = y; while(mm < 1){ mm += 12; yy--; }
      var key = yy + '-' + String(mm).padStart(2,'0'), fin = key === hoy.slice(0,7) ? hoy : masDias(key + '-01', 40).slice(0,7) + '-01';
      if(key !== hoy.slice(0,7)) fin = masDias(fin, -1);
      porMes.push({k:key, dias: key + '-01' < primero.slice(0,7) + '-01' ? null : promedio(key + '-01', fin)});
    }
    var historia = Math.round(dia(hoy) - dia(primero));
    return {dias: dias, porMes: porMes, desde: primero, historia: historia, gastoDia: Math.round(sal30/30), enBolsa: Math.round(enBolsa), ok: dias !== null && historia >= 30};
  }

  var API = {edadPlata: edadPlata};
  root.SuiteMentalidad = API;
  if(typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
