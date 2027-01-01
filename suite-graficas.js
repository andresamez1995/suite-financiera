/* Gráficas de la suite (v47): un solo estilo para Hoy, Gastos y Sueldo.
   · Se dibujan al ancho real de la pantalla: la letra siempre se lee (11 px o más) y nada se deforma.
   · Arriba va una línea con el dato exacto: toca o arrastra sobre la gráfica para ver cada punto (con teclado, flechas).
   · Usan los colores del tema: cambian solas en modo oscuro. Los montos llevan «$», así que «ocultar montos» también las tapa.
   Uso: html += SuiteGraf.html({tipo:'linea'|'barras', x:[...], series:[{n, c, v:[...]}], ejes:[[i,'texto']], ...}) */
(function(w, d){
  'use strict';
  var specs = {}, sig = 0, ctx = null;
  var esc = function(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  function plata(v){
    var a = Math.abs(Number(v)||0), s = v<0 && a>=0.5 ? '−' : '';
    if(a>=999500){ var m = a/1e6; return s+'$'+m.toLocaleString('es-CO',{maximumFractionDigits: m>=100 ? 0 : m>=10 ? 1 : 2})+' M'; }
    if(a>=1000) return s+'$'+Math.round(a/1000)+' mil';
    return s+'$'+Math.round(a);
  }
  function entero(v){ return (v<0?'−':'')+'$'+Math.round(Math.abs(Number(v)||0)).toLocaleString('es-CO'); }
  function ancho(t){ try{ ctx = ctx || d.createElement('canvas').getContext('2d'); ctx.font = '11px Inter, sans-serif'; return ctx.measureText(t).width; }catch(e){ return String(t).length*6.2; } }
  function escala(mn, mx, k){   // pasos redondos
    var span = (mx-mn) || Math.abs(mx) || 1, p = Math.pow(10, Math.floor(Math.log(span/k)/Math.LN10)), e = span/k/p; p *= e>7 ? 10 : e>3.2 ? 5 : e>1.5 ? 2 : 1;
    var lo = Math.floor(mn/p + 1e-9)*p, hi = Math.ceil(mx/p - 1e-9)*p, t = []; if(hi<=lo) hi = lo+p;
    for(var v=lo; v<=hi+p*1e-6; v+=p) t.push(Math.round(v/p)*p);
    return {lo:lo, hi:hi, t:t};
  }
  function html(s){ var id = String(++sig); specs[id] = {s:s, sel:null}; return '<div class="sg" data-sg="'+id+'" style="min-height:'+((s.alto||170)+(s.sinLinea ? 0 : 26))+'px"></div>'; }
  function lectura(s, i){
    if(s.lee){ var r = s.lee(i); if(r) return r; }
    return {t:s.x[i], v:s.series.map(function(q){ return [q.c, s.series.length>1 || q.siempre ? q.n : '', q.v[i]]; }).filter(function(q){ return q[2]!==null && q[2]!==undefined; })};
  }
  function dibujar(el){
    var R = specs[el.dataset.sg]; if(!R) return; var W = Math.floor(el.clientWidth); if(!(W>40)) return; el._w = W;
    var s = R.s, n = s.x.length, H = s.alto||170, eje = s.eje||plata, fmt = s.fmt||entero; if(!n) return;
    var def = s.sel===undefined ? n-1 : s.sel, i = R.sel===null ? def : R.sel;
    var vals = []; s.series.forEach(function(q){ q.v.forEach(function(v,k){ if(v!==null && v!==undefined && isFinite(v)) vals.push(v + ((q.base && q.base[k]) || 0)); }); }); if(s.ref) vals.push(s.ref.v);
    var mn = Math.min.apply(null, vals.concat(s.sinCero ? [] : [0])), mx = Math.max.apply(null, vals.concat(s.sinCero ? [] : [0])); if(!vals.length){ mn = 0; mx = 1; }
    var E = escala(s.min!==undefined ? s.min : mn, s.max!==undefined ? s.max : mx, H<130 ? 2 : 3), et = E.t.map(eje);
    var L = Math.ceil(Math.max.apply(null, et.map(ancho)))+8, T = 10, B = 20, Rm = 8, pw = W-L-Rm, ph = H-T-B, barras = s.tipo==='barras';
    var y = function(v){ return T + ph*(1-(v-E.lo)/(E.hi-E.lo)); }, x = barras ? function(k){ return L + pw*(k+0.5)/n; } : function(k){ return n<2 ? L+pw/2 : L + pw*k/(n-1); };
    var f1 = function(v){ return v.toFixed(1); }, o = [], banda = pw/n;
    E.t.forEach(function(v,k){ o.push('<line x1="'+L+'" x2="'+(W-Rm)+'" y1="'+f1(y(v))+'" y2="'+f1(y(v))+'" class="'+(v===0 && E.lo<0 ? 'sg-0' : 'sg-g')+'"/><text x="'+(L-7)+'" y="'+f1(y(v)+3.8)+'" text-anchor="end">'+esc(et[k])+'</text>'); });
    var ult = -99;
    (s.ejes||[]).slice().sort(function(a,b){ return a[0]-b[0]; }).forEach(function(q, k, l){   // etiquetas del eje de abajo: si dos se montan, gana la primera (y la última siempre sale)
      var an = ancho(q[1]), cx = Math.max(L+an/2, Math.min(W-2-an/2, x(q[0]))), fin = k===l.length-1, sigI = fin ? 1e9 : Math.max(L, Math.min(W-2-ancho(l[l.length-1][1]), x(l[l.length-1][0])-ancho(l[l.length-1][1])/2));
      if(cx-an/2 < ult+6 || (!fin && cx+an/2 > sigI-6)) return; ult = cx+an/2;
      o.push('<text x="'+f1(cx)+'" y="'+(H-5)+'" text-anchor="middle">'+esc(q[1])+'</text>');
    });
    if(barras){
      o.push('<rect x="'+f1(L+banda*i)+'" y="'+(T-4)+'" width="'+f1(banda)+'" height="'+(ph+4)+'" rx="5" class="sg-b"/>');
      var ns = s.series.length, gw = Math.min(24*ns, banda*0.72), bw = Math.max(2, (gw-2*(ns-1))/ns);
      for(var k=0;k<n;k++) s.series.forEach(function(q, qi){
        var v = q.v[k]; if(v===null || v===undefined) return; var b0 = (q.base && q.base[k]>0) ? q.base[k] : 0, x0 = L+banda*(k+0.5)-gw/2+qi*(bw+2), y0 = y(Math.max(b0,E.lo)), y1 = y(v+b0), h = Math.abs(y0-y1), r = Math.min(4, bw/2, h), up = y1<=y0;
        if(b0){ var yb = y(0)-y0; if(yb>1) o.push('<rect x="'+f1(x0)+'" y="'+f1(y0+1.5)+'" width="'+f1(bw)+'" height="'+f1(Math.max(1,yb-1.5))+'" rx="1" style="fill:'+q.c+'; opacity:.36"/>'); if(!(v>0)) return; }
        if(h<1.5){ h = 1.5; y1 = y0-1.5; up = true; r = 0.7; }
        o.push('<path d="'+(up ? 'M'+f1(x0)+','+f1(y0)+'V'+f1(y1+r)+'Q'+f1(x0)+','+f1(y1)+' '+f1(x0+r)+','+f1(y1)+'H'+f1(x0+bw-r)+'Q'+f1(x0+bw)+','+f1(y1)+' '+f1(x0+bw)+','+f1(y1+r)+'V'+f1(y0)+'Z'
          : 'M'+f1(x0)+','+f1(y0)+'V'+f1(y1-r)+'Q'+f1(x0)+','+f1(y1)+' '+f1(x0+r)+','+f1(y1)+'H'+f1(x0+bw-r)+'Q'+f1(x0+bw)+','+f1(y1)+' '+f1(x0+bw)+','+f1(y1-r)+'V'+f1(y0)+'Z')+'" style="fill:'+(q.col ? q.col(k)||q.c : q.c)+'"/>');
      });
    } else {
      if(i>=0) o.push('<line x1="'+f1(x(i))+'" x2="'+f1(x(i))+'" y1="'+T+'" y2="'+(T+ph)+'" class="sg-x"/>');
      s.series.forEach(function(q){
        var p = '', ini = null, fin = null; q.v.forEach(function(v,k){ if(v===null || v===undefined){ p += ' '; return; } p += (p===''||p.slice(-1)===' ' ? 'M' : 'L')+f1(x(k))+','+f1(y(v)); if(ini===null) ini = k; fin = k; });
        if(q.area && ini!==null && p.indexOf(' ')<0) o.push('<path d="'+p+'L'+f1(x(fin))+','+f1(y(Math.max(0,E.lo)))+'L'+f1(x(ini))+','+f1(y(Math.max(0,E.lo)))+'Z" style="fill:'+q.c+'; opacity:.11"/>');
        o.push('<path d="'+p+'" fill="none" style="stroke:'+q.c+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"'+(q.dash ? ' stroke-dasharray="1 5.5"' : '')+'/>');
      });
    }
    if(s.ref){ var yr = y(s.ref.v); o.push('<line x1="'+L+'" x2="'+(W-Rm)+'" y1="'+f1(yr)+'" y2="'+f1(yr)+'" class="sg-r"/>'); }
    (s.marcas||[]).forEach(function(m){ var v = s.series[m.s||0].v[m.i]; if(v===null || v===undefined) return; o.push('<circle cx="'+f1(x(m.i))+'" cy="'+f1(y(v))+'" r="4" class="sg-m" style="fill:'+m.c+'"/>'); });
    if(!barras && i>=0) s.series.forEach(function(q){ var v = q.v[i]; if(v!==null && v!==undefined) o.push('<circle cx="'+f1(x(i))+'" cy="'+f1(y(v))+'" r="5" class="sg-m" style="fill:'+q.c+'"/>'); });
    var r = i>=0 ? lectura(s, i) : null, lin = s.sinLinea ? '' : '<div class="sg-l">'+(r ? '<span class="sg-t">'+esc(r.t)+'</span>'+r.v.map(function(q){ return '<span class="sg-v">'+(q[0] ? '<i style="background:'+q[0]+'"></i>' : '')+(q[1] ? esc(q[1])+' ' : '')+'<b>'+esc(typeof q[2]==='string' ? q[2] : fmt(q[2]))+'</b></span>'; }).join('')+(s.ref && s.ref.n ? '<span class="sg-v"><i class="sg-k"></i>'+esc(s.ref.n)+' <b>'+esc(s.ref.t||fmt(s.ref.v))+'</b></span>' : '')+(r.s ? '<span class="sg-s">'+esc(r.s)+'</span>' : '')+(r.b||'') : '')+'</div>';   // r.b: botón ya armado por la app
    var foco = d.activeElement && el.contains(d.activeElement);
    el.innerHTML = lin+'<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" tabindex="0" aria-label="'+esc((s.aria||'Gráfica')+(r ? '. '+r.t+': '+r.v.map(function(q){ return (q[1] ? q[1]+' ' : '')+(typeof q[2]==='string' ? q[2] : fmt(q[2])); }).join(', ') : ''))+'">'+o.join('')+'</svg>';
    if(foco){ var sv = el.querySelector('svg'); if(sv) sv.focus({preventScroll:true}); }
    el._i = function(px){ var k = barras ? Math.floor((px-L)/banda) : Math.round((px-L)/pw*(n-1)); return Math.max(0, Math.min(n-1, k)); }; el._n = n; el._act = i;
  }
  function elegir(el, k){ var R = specs[el.dataset.sg]; if(!R || R.sel===k) return; R.sel = k; dibujar(el); }
  function enganchar(el){
    if(el._sg) return; el._sg = true; dibujar(el);
    if(w.ResizeObserver){ var ro = new ResizeObserver(function(){ if(!el.isConnected){ ro.disconnect(); delete specs[el.dataset.sg]; return; } if(Math.floor(el.clientWidth)!==el._w) dibujar(el); }); ro.observe(el); }
    var mover = function(e){ if(!el._i || !e.target.closest('svg')) return; elegir(el, el._i(e.clientX - el.getBoundingClientRect().left)); };
    el.addEventListener('pointerdown', function(){ el.classList.remove('tec'); }); el.addEventListener('pointerdown', mover); el.addEventListener('pointermove', mover);
    el.addEventListener('pointerleave', function(e){ if(e.pointerType==='mouse') elegir(el, null); });
    el.addEventListener('keydown', function(e){ var m = {ArrowLeft:-1, ArrowRight:1}[e.key]; if(!m || !el._n) return; e.preventDefault(); el.classList.add('tec'); elegir(el, Math.max(0, Math.min(el._n-1, (el._act<0 ? 0 : el._act)+m))); });
  }
  function buscar(nodo){ if(nodo.nodeType!==1) return; if(nodo.matches('.sg[data-sg]')) enganchar(nodo); nodo.querySelectorAll('.sg[data-sg]').forEach(enganchar); }
  function limpiar(){ Object.keys(specs).forEach(function(k){ if(+k < sig-60 && !d.querySelector('.sg[data-sg="'+k+'"]')) delete specs[k]; }); }
  function arrancar(){ buscar(d.body); new MutationObserver(function(l){ l.forEach(function(m){ m.addedNodes.forEach(buscar); }); limpiar(); }).observe(d.body, {childList:true, subtree:true}); }
  if(d.body) arrancar(); else d.addEventListener('DOMContentLoaded', arrancar);
  w.SuiteGraf = {html:html, plata:plata, entero:entero, escala:escala};
})(window, document);
