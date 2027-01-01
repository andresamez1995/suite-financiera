/* Cuadre de saldos (v47): compara lo que dice la app con lo que dice el banco y busca por qué no coinciden.
   Sin pantalla, para probarlo aparte. dif = banco − app: negativo = en el banco hay menos (falta anotar una salida); positivo = hay más. */
(function(root){
  'use strict';
  var r2 = function(n){ return Math.round((Number(n)||0)*100)/100; };
  var norm = function(t){ return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' '); };
  function masDias(s, n){ var d = new Date(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10)+n); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function entre(a, b){ return Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5); }
  // Devuelve hasta 3 pistas: {tipo:'repetido'|'otra-cuenta'|'falta', clase:'gasto'|'ingreso', id, monto, fecha, nombre, otra}
  function pistas(S, accId, dif, hoy){
    dif = r2(dif); if(!dif) return []; var v = Math.abs(dif), out = [], igual = function(x){ return Math.abs(r2(x)-v) < 0.5; }, desde = masDias(hoy, -45);
    var tj = {}; (S.accounts||[]).forEach(function(a){ if(a.type==='tarjeta') tj[a.id] = 1; });
    var G = (S.expenses||[]).filter(function(e){ return e.date>=desde && e.date<=hoy; }), I = (S.incomes||[]).filter(function(e){ return e.date>=desde && e.date<=hoy; });
    var nom = function(e){ var c = (S.categories||[]).find(function(x){ return x.id===e.catId; }), s = c && (c.subcats||[]).find(function(x){ return x.id===e.subId; }); return String(e.desc||'').trim() || (s ? s.name : '') || 'sin nombre'; };
    var pon = function(tipo, clase, e, x){ if(out.length<3 && !out.some(function(o){ return o.id===e.id && o.tipo===tipo; })) out.push(Object.assign({tipo:tipo, clase:clase, id:e.id, monto:r2(e.amount), fecha:e.date, nombre: clase==='gasto' ? nom(e) : (String(e.desc||'').trim()||'Ingreso')}, x||{})); };
    var gemelo = function(L, e){ return L.find(function(x){ return x.id!==e.id && x.accountId===e.accountId && Math.abs(x.amount-e.amount)<0.5 && Math.abs(entre(x.date, e.date))<=3 && norm(x.desc)===norm(e.desc); }); };
    var rec = function(L){ return L.slice().sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : (b.timestamp||0)-(a.timestamp||0); }); };
    if(dif < 0){                                                       // en el banco hay menos: sobra un ingreso o falta una salida
      rec(I).forEach(function(i){ if(i.accountId===accId && igual(i.amount) && gemelo(I, i)) pon('repetido','ingreso', i); });
      rec(G).forEach(function(e){ if(e.accountId!==accId && !tj[e.accountId] && igual(e.amount)) pon('otra-cuenta','gasto', e, {otra:e.accountId}); });
      var mes = hoy.slice(0,7), ya = {}; (S.expenses||[]).forEach(function(e){ if(e.date.slice(0,7)===mes && e.date<=hoy) ya[norm(nom(e))] = 1; });
      var pm = masDias(mes+'-01', -1).slice(0,7); rec(S.expenses||[]).forEach(function(e){ if(e.date.slice(0,7)===pm && e.accountId===accId && igual(e.amount) && !ya[norm(nom(e))]) pon('falta','gasto', e, {catId:e.catId, subId:e.subId}); });
    } else {                                                           // en el banco hay más: sobra una salida o falta un ingreso
      rec(G).forEach(function(e){ if(e.accountId===accId && igual(e.amount)){ if(gemelo(G, e)) pon('repetido','gasto', e); else pon('otra-cuenta','gasto', e, {otra:null}); } });
      rec(I).forEach(function(i){ if(i.accountId!==accId && igual(i.amount)) pon('otra-cuenta','ingreso', i, {otra:i.accountId}); });
    }
    return out;
  }
  // ¿Hace cuánto cuadraste y cuántos movimientos van desde entonces?
  function estado(S, hoy){
    var u = (S.opciones && S.opciones.cuadre) || '', n = [].concat(S.expenses||[], S.incomes||[], S.transfers||[]).filter(function(x){ return x.date<=hoy && (!u || x.date>=u); }).length;
    return {ultimo:u, dias: u ? entre(u, hoy) : null, movs:n, toca: u ? entre(u, hoy)>=7 && n>=3 : n>=8};
  }
  var API = {pistas:pistas, estado:estado};
  root.Cuadre = API; if(typeof module!=='undefined' && module.exports) module.exports = API;
})(typeof window!=='undefined' ? window : globalThis);
