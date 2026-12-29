/* Plan para salir de deudas (sin pantalla, se prueba con Node).
   Cada mes: a cada deuda se le suman los intereses (saldo × tasa mensual) y se paga su cuota mínima.
   Con plan, lo que pongas de más (el «extra») va a UNA deuda a la vez, según la estrategia; cuando una se acaba,
   su cuota se suma al extra para la siguiente (efecto bola de nieve). Sin plan, cada deuda paga solo su cuota.
     avalancha  → primero la de tasa más alta (pagas menos intereses)
     bola       → primero la de saldo más pequeño (terminas deudas más rápido y se ve el avance)
   Los seguros no entran: se pagan aparte mientras la deuda exista. */
(function(root){
  'use strict';
  var MAX_MESES = 600;
  function r2(n){ return Math.round((Number(n)||0)*100)/100; }

  function ordenar(ds, estrategia){
    var vivos = ds.filter(function(d){ return d.s > 0.5; });
    return vivos.sort(estrategia==='bola'
      ? function(a,b){ return a.s - b.s || b.i - a.i; }
      : function(a,b){ return b.i - a.i || a.s - b.s; });
  }

  // items: [{id, nombre, saldo, i (tasa mensual), pago (cuota mínima)}]
  function simular(items, extra, estrategia, conPlan){
    var ds = items.filter(function(x){ return x.saldo > 0.5; }).map(function(x){ return {id:x.id, nombre:x.nombre, s:x.saldo, i:Math.max(0, x.i||0), pago:Math.max(0, x.pago||0), fin:null, interes:0, orden:null}; });
    var presupuesto = ds.reduce(function(t,d){ return t + d.pago; }, 0) + (conPlan ? Math.max(0, extra||0) : 0);
    var mes = 0, interes = 0, orden = 0, curva = [r2(ds.reduce(function(t,d){ return t + d.s; }, 0))];
    while(ds.some(function(d){ return d.s > 0.5; }) && mes < MAX_MESES){
      mes++;
      var antes = ds.reduce(function(t,d){ return t + d.s; }, 0);
      ds.forEach(function(d){ if(d.s > 0.5){ var it = d.s*d.i; d.s += it; d.interes += it; interes += it; } });
      var disp = presupuesto;
      ds.forEach(function(d){ if(d.s > 0.5){ var p = Math.min(d.pago, d.s); d.s -= p; disp -= p; } });
      if(conPlan){
        ordenar(ds, estrategia).forEach(function(d){ if(disp <= 0.005) return; var p = Math.min(disp, d.s); d.s -= p; disp -= p; });
      }
      ds.forEach(function(d){ if(d.s <= 0.5 && d.fin===null){ d.s = 0; d.fin = mes; d.orden = ++orden; } });
      var despues = ds.reduce(function(t,d){ return t + d.s; }, 0);
      curva.push(r2(despues));
      if(mes >= 24 && despues >= antes - 0.01) break;                    // la plata no alcanza ni para los intereses: no termina nunca
    }
    var ok = ds.every(function(d){ return d.fin!==null; });
    return {ok:ok, meses: ok ? mes : Infinity, interes: ok ? r2(interes) : Infinity, presupuesto:r2(presupuesto), curva:curva,
      deudas: ds.map(function(d){ return {id:d.id, nombre:d.nombre, fin:d.fin, orden:d.orden, interes:r2(d.interes)}; }),
      atascadas: ds.filter(function(d){ return d.fin===null; }).map(function(d){ return d.nombre; })};
  }

  // Compara «solo cuotas» contra el plan. sinCubrir: deudas cuya cuota no alcanza para los intereses de un mes.
  function plan(items, extra, estrategia){
    var base = simular(items, 0, estrategia, false), con = simular(items, extra, estrategia, true);
    var sinCubrir = items.filter(function(x){ return x.saldo > 0.5 && !(x.pago > x.saldo*(x.i||0)); }).map(function(x){ return x.nombre; });
    var res = {base:base, plan:con, sinCubrir:sinCubrir, estrategia: estrategia==='bola' ? 'bola' : 'avalancha', extra:Math.max(0, extra||0)};
    if(base.ok && con.ok){ res.mesesMenos = base.meses - con.meses; res.ahorro = r2(base.interes - con.interes); }
    else if(!base.ok && con.ok){ res.mesesMenos = null; res.ahorro = null; res.rescata = true; }   // sin plan no terminabas; con plan sí
    return res;
  }

  var API = {simular:simular, plan:plan};
  root.PlanDeudas = API;
  if(typeof module!=='undefined' && module.exports) module.exports = API;
})(typeof window!=='undefined' ? window : globalThis);
