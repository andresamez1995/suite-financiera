/* «Tu año en plata»: resumen del año estilo historias (como el de Spotify) con los datos del gestor.
   Usa las mismas reglas que el resto del gestor: gasto = lo que cuenta como gasto (compras con tarjeta al pagarlas, sin «No cuenta como gasto»),
   ingresos sin «No es un ingreso». No guarda nada: se calcula cada vez que se abre. */
(function(){
  'use strict';
  const DOW = ['domingos','lunes','martes','miércoles','jueves','viernes','sábados'];
  const SUSCRIP_RE = /suscrip|membres|streaming/i;
  const r0 = n => Math.round(n);
  const pct = (a,b) => b>0 ? Math.round(a/b*100) : 0;
  const mesNom = k => MESES[parseInt(k.slice(5,7),10)-1];
  const fechaLarga = iso => new Date(iso+'T00:00').toLocaleDateString('es-CO',{day:'numeric', month:'long'});

  // En enero se mira el año que terminó; el resto del tiempo, el año en curso
  function anioResumen(){ const h = today(); return parseInt(h.slice(5,7),10)===1 ? parseInt(h.slice(0,4),10)-1 : parseInt(h.slice(0,4),10); }
  function enTemporada(){ const h = today(), m = parseInt(h.slice(5,7),10), d = parseInt(h.slice(8,10),10); return m===12 || (m===11 && d>=15); }   // del 15 de noviembre al 31 de diciembre (desde v44 ya no sale en enero)

  function datosAnio(Y){
    const hoy = today(), hoyK = hoy.slice(0,7), meses = [];
    for(let m=1; m<=12; m++){ const k = `${Y}-${String(m).padStart(2,'0')}`; if(k>hoyK) break; meses.push(k); }
    const conDatos = meses.filter(monthHasData); if(!conDatos.length) return null;
    const D = {Y, desde:conDatos[0], hasta:meses[meses.length-1], enCurso: Y===parseInt(hoy.slice(0,4),10) && hoy < `${Y}-12-31`};
    const gastos = meses.flatMap(k=>gastosDelMes(k).filter(isRealized)), mesesUsados = meses.filter(k=>k>=D.desde);
    D.gasto = fixNum(gastos.reduce((t,e)=>t+e.amount,0));
    D.ingreso = fixNum(mesesUsados.reduce((t,k)=>t+receivedIncome(k),0));
    D.balance = fixNum(D.ingreso - D.gasto);
    D.movs = STATE.expenses.filter(e=>e.date.slice(0,4)==Y).length + STATE.incomes.filter(i=>i.date.slice(0,4)==Y).length + STATE.transfers.filter(t=>t.date.slice(0,4)==Y).length;
    // por mes
    D.porMes = mesesUsados.map(k=>({k, v:fixNum(gastosDelMes(k).filter(isRealized).reduce((t,e)=>t+e.amount,0))}));
    const completos = D.porMes.filter(x=>x.k<hoyK && x.v>0);
    if(completos.length){ D.mesCaro = completos.reduce((a,b)=>b.v>a.v?b:a); D.mesBarato = completos.length>1 ? completos.reduce((a,b)=>b.v<a.v?b:a) : null; }
    D.promMes = completos.length ? fixNum(completos.reduce((t,x)=>t+x.v,0)/completos.length) : 0;
    // categorías y subcategorías
    const cat = {}, sub = {};
    gastos.forEach(e=>{
      const c = findCat(e.catId), s = findSub(e.catId, e.subId);
      const ck = e.catId||'otros', sk = ck+'/'+(e.subId||'');
      (cat[ck] ||= {nombre: c ? c.name : 'Otros', icono: c && c.icon || '', v:0}).v += e.amount;
      (sub[sk] ||= {nombre: s ? s.name : (c ? c.name : 'Otros'), cat: c ? c.name : '', v:0, n:0}); sub[sk].v += e.amount; sub[sk].n++;
    });
    D.cats = Object.values(cat).map(x=>Object.assign(x,{v:fixNum(x.v)})).sort((a,b)=>b.v-a.v);
    D.subs = Object.values(sub).map(x=>Object.assign(x,{v:fixNum(x.v)})).sort((a,b)=>b.v-a.v);
    // debo / necesito / quiero
    D.nivel = {debo:0, necesito:0, quiero:0}; gastos.forEach(e=>{ const n = nivelDe(e); if(n in D.nivel) D.nivel[n] += e.amount; });
    // hormiga
    const horm = gastos.filter(e=>e.amount<=HORMIGA_TOPE && nivelDe(e)==='quiero' && !esPagoDeudaGasto(e));
    D.hormiga = {v:fixNum(horm.reduce((t,e)=>t+e.amount,0)), n:horm.length, top:null};
    if(horm.length){ const c = {}; horm.forEach(e=>{ const k = (e.desc||'').trim().toLowerCase(); if(!k) return; (c[k] ||= {desc:e.desc.trim(), n:0, v:0}); c[k].n++; c[k].v += e.amount; });
      const t = Object.values(c).sort((a,b)=>b.n-a.n || b.v-a.v)[0]; if(t && t.n>=2) D.hormiga.top = t; }
    // suscripciones (subcategoría que se llame así)
    const sus = gastos.filter(e=>{ const s = findSub(e.catId, e.subId); return s && SUSCRIP_RE.test(s.name); });
    D.suscrip = {v:fixNum(sus.reduce((t,e)=>t+e.amount,0)), n:sus.length};
    // lo que costó deber
    const intTj = fixNum(gastos.filter(e=>e.catId==='costos_financieros').reduce((t,e)=>t+e.amount,0));
    let intD = 0, capD = 0; const porDeuda = [];
    (STATE.debts||[]).forEach(d=>{ try{ const f = estadoDeuda(d).filas.filter(x=>x.tipo==='pago' && x.date.slice(0,4)==Y);
      const it = f.reduce((t,x)=>t+x.interes,0), cp = f.reduce((t,x)=>t+x.capital,0); intD += it; capD += cp; if(it>0 || cp>0) porDeuda.push({nombre:d.nombre||'Deuda', interes:fixNum(it), capital:fixNum(cp)}); }catch(e){} });
    D.deber = {tarjetas:intTj, deudas:fixNum(intD), capital:fixNum(capD), total:fixNum(intTj+intD), porDeuda};
    // récords (sin pagos de deudas ni intereses: esos no son «compras»)
    const compras = gastos.filter(e=>!esPagoDeudaGasto(e) && e.catId!=='costos_financieros');
    D.mayor = compras.length ? compras.reduce((a,b)=>b.amount>a.amount?b:a) : null;
    if(D.mayor){ const s = findSub(D.mayor.catId, D.mayor.subId); D.mayor = {desc:(D.mayor.desc||'').trim() || (s ? s.name : 'Un gasto'), v:D.mayor.amount, fecha:D.mayor._fechaCompra || D.mayor.date}; }
    const dow = [0,0,0,0,0,0,0]; compras.forEach(e=>{ dow[new Date((e._fechaCompra||e.date)+'T00:00').getDay()] += e.amount; });
    const dmax = dow.indexOf(Math.max(...dow)); D.diaCaro = Math.max(...dow)>0 ? {dia:DOW[dmax], v:fixNum(dow[dmax]), pct:pct(dow[dmax], dow.reduce((a,b)=>a+b,0))} : null;
    return D;
  }

  /* ---------- Historias ---------- */
  function historias(D){
    const S = [], f = fmtCOP, desdeTxt = D.desde.slice(5,7)==='01' ? `en ${D.Y}` : `desde ${mesNom(D.desde).toLowerCase()}`;
    S.push({fondo:'f-intro', html:`<div class="w-kicker">Tu ${D.Y} en plata</div><div class="w-titulo">Abróchate el cinturón.</div>
      <p class="w-p">${D.desde.slice(5,7)==='01' ? 'Este año' : `Desde ${mesNom(D.desde).toLowerCase()}`} anotaste <b>${D.movs.toLocaleString('es-CO')}</b> movimientos. Disciplina… o ansiedad. No juzgamos.</p>
      ${D.enCurso ? `<p class="w-nota">Va hasta hoy, ${fechaLarga(today())}. En enero queda completo.</p>` : ''}`});
    S.push({fondo:'f-total', html:`<div class="w-kicker">${desdeTxt[0].toUpperCase()+desdeTxt.slice(1)} gastaste</div><div class="w-num" data-cuenta="${D.gasto}">${f(D.gasto)}</div>
      <p class="w-p">Y entraron <b>${f(D.ingreso)}</b>.</p>
      <p class="w-p w-grande">${D.balance>=0 ? `Te sobraron <b>${f(D.balance)}</b>: el ${pct(D.balance, D.ingreso)} % de lo que entró. Milagro navideño.` : `Gastaste <b>${f(-D.balance)}</b> más de lo que entró. El colchón te manda saludos.`}</p>
      ${D.promMes ? `<p class="w-nota">En promedio, ${f(D.promMes)} al mes.</p>` : ''}`});
    if(D.cats.length){ const top = D.cats[0], max = top.v;
      S.push({fondo:'f-cats', html:`<div class="w-kicker">Tu categoría del año</div><div class="w-titulo">${esc(top.icono)} ${esc(top.nombre)}</div>
        <p class="w-p">${f(top.v)}: el <b>${pct(top.v, D.gasto)} %</b> de todo lo que gastaste.</p>
        <ol class="w-rank">${D.cats.slice(0,5).map((c,i)=>`<li style="--d:${i*120}ms"><span class="w-rn">${i+1}</span><span class="w-rt">${esc(c.nombre)}<i style="--w:${(c.v/max*100).toFixed(1)}%"></i></span><span class="w-rv">${f(c.v)}</span></li>`).join('')}</ol>`}); }
    if(D.subs.length>=2){ const s = D.subs.slice(0,3);
      S.push({fondo:'f-subs', html:`<div class="w-kicker">Dónde se fue de verdad</div><div class="w-titulo">${esc(s[0].nombre)}</div>
        <p class="w-p">${f(s[0].v)} en ${s[0].n} ${s[0].n===1?'pago':'pagos'}. Le debes una tarjeta de agradecimiento.</p>
        <ol class="w-rank">${s.map((x,i)=>`<li style="--d:${i*120}ms"><span class="w-rn">${i+1}</span><span class="w-rt">${esc(x.nombre)}<small>${esc(x.cat)}</small></span><span class="w-rv">${f(x.v)}</span></li>`).join('')}</ol>`}); }
    if(D.porMes.length>=2){ const max = Math.max(...D.porMes.map(x=>x.v), 1);
      S.push({fondo:'f-meses', html:`<div class="w-kicker">Mes a mes</div>
        ${D.mesCaro ? `<div class="w-titulo">${mesNom(D.mesCaro.k)} fue el más caro</div><p class="w-p">${f(D.mesCaro.v)}${D.mesBarato ? `. El más tranquilo: <b>${mesNom(D.mesBarato.k).toLowerCase()}</b> (${f(D.mesBarato.v)}).` : '.'}</p>` : `<div class="w-titulo">Tu año, mes a mes</div>`}
        <div class="w-barras">${D.porMes.map((x,i)=>`<div class="w-barra${D.mesCaro && x.k===D.mesCaro.k ? ' caro' : ''}" style="--h:${(x.v/max*100).toFixed(1)}%; --d:${i*70}ms"><i></i><span>${mesNom(x.k).slice(0,3)}</span></div>`).join('')}</div>`}); }
    const nv = D.nivel, tn = nv.debo+nv.necesito+nv.quiero;
    if(tn>0){ const p = {debo:pct(nv.debo,tn), necesito:pct(nv.necesito,tn), quiero:pct(nv.quiero,tn)};
      S.push({fondo:'f-nivel', html:`<div class="w-kicker">Obligación vs. gusto</div><div class="w-titulo">El ${p.quiero} % fue puro gusto</div>
        <div class="w-nivel"><div style="--w:${p.debo}%" class="n-debo"><b>${p.debo} %</b><span>Debo</span></div><div style="--w:${p.necesito}%" class="n-nec"><b>${p.necesito} %</b><span>Necesito</span></div><div style="--w:${p.quiero}%" class="n-qui"><b>${p.quiero} %</b><span>Quiero</span></div></div>
        <p class="w-p">${p.quiero>=35 ? 'Sin juzgar. Bueno, un poquito.' : p.quiero>=15 ? 'Equilibrado. Casi sospechoso.' : 'Monje financiero. ¿Estás bien?'}</p>`}); }
    if(D.hormiga.n>=3){ const h = D.hormiga, sus = D.suscrip;
      S.push({fondo:'f-hormiga', html:`<div class="w-kicker">Gastos hormiga</div><div class="w-num" data-cuenta="${h.v}">${f(h.v)}</div>
        <p class="w-p">En <b>${h.n}</b> compras pequeñas de «Quiero» (de ${f(HORMIGA_TOPE)} o menos).</p>
        ${h.top ? `<p class="w-p w-grande">Lo que más repetiste: <b>${esc(h.top.desc)}</b>, ${h.top.n} veces.</p>` : ''}
        ${D.promMes ? `<p class="w-nota">Equivale a ${(h.v/D.promMes*30).toLocaleString('es-CO',{maximumFractionDigits:0})} días de un mes normal de gastos.</p>` : ''}`}); }
    if(D.suscrip.n>=2) S.push({fondo:'f-sus', html:`<div class="w-kicker">Suscripciones</div><div class="w-num" data-cuenta="${D.suscrip.v}">${f(D.suscrip.v)}</div>
      <p class="w-p">${D.suscrip.n} cobros. Las suscripciones no duermen, no se enferman y no se olvidan de cobrar.</p>`});
    if(D.deber.total>0 || D.deber.capital>0) S.push({fondo:'f-deber', html:`<div class="w-kicker">Lo que te costó deber</div><div class="w-num" data-cuenta="${D.deber.total}">${f(D.deber.total)}</div>
      <p class="w-p">en intereses${D.deber.tarjetas && D.deber.deudas ? `: ${f(D.deber.tarjetas)} de tarjetas y ${f(D.deber.deudas)} de tus deudas` : D.deber.tarjetas ? ' de tarjetas' : ' de tus deudas'}. Plata que se fue sin comprar nada.</p>
      ${D.deber.capital>0 ? `<p class="w-p w-grande">Y le abonaste <b>${f(D.deber.capital)}</b> a capital. Algo baja.</p>` : ''}`});
    if(D.mayor || D.diaCaro) S.push({fondo:'f-record', html:`<div class="w-kicker">Récords</div>
      ${D.mayor ? `<div class="w-titulo">${esc(D.mayor.desc)}</div><p class="w-p">Tu compra más grande: <b>${f(D.mayor.v)}</b>, el ${fechaLarga(D.mayor.fecha)}. (Sin contar deudas: esas no cuentan como capricho.)</p>` : ''}
      ${D.diaCaro ? `<p class="w-p w-grande">Gastas más los <b>${D.diaCaro.dia}</b>: el ${D.diaCaro.pct} % de tus compras.</p>` : ''}`});
    S.push({fondo:'f-final', final:true, html:''});
    return S;
  }

  /* ---------- Visor ---------- */
  let V = null;
  function abrir(){
    const D = datosAnio(anioResumen());
    if(!D){ toast('Todavía no hay datos de este año para armar tu resumen.'); return; }
    const S = historias(D);
    const el = document.createElement('div'); el.className = 'wr'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label', `Tu ${D.Y} en plata`);
    el.innerHTML = `<div class="wr-barras">${S.map(()=>'<span><i></i></span>').join('')}</div>
      <button type="button" class="wr-x" aria-label="Cerrar">${ic('x',24)}</button>
      <div class="wr-escena" aria-live="polite"></div>
      <div class="wr-zonas"><button type="button" class="wr-prev" aria-label="Anterior"></button><button type="button" class="wr-next" aria-label="Siguiente"></button></div>`;
    document.body.appendChild(el);
    V = {el, S, D, i:0, t:0, pausa:false, mostrar:false, foco:document.activeElement};
    el.querySelector('.wr-x').onclick = cerrar;
    el.querySelector('.wr-prev').onclick = ()=>ir(V.i-1);
    el.querySelector('.wr-next').onclick = ()=>ir(V.i+1);
    const zonas = el.querySelector('.wr-zonas');
    zonas.addEventListener('pointerdown', ()=>{ V.pausa = true; el.classList.add('pausa'); });
    ['pointerup','pointercancel','pointerleave'].forEach(t=>zonas.addEventListener(t, ()=>{ V.pausa = false; el.classList.remove('pausa'); }));
    let x0 = null; el.addEventListener('touchstart', e=>{ x0 = e.touches[0].clientX; }, {passive:true});
    el.addEventListener('touchend', e=>{ if(x0===null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if(Math.abs(dx)>60){ ir(V.i + (dx<0?1:-1)); e.preventDefault(); } });
    document.addEventListener('keydown', teclas);
    ir(0); el.querySelector('.wr-x').focus();
  }
  function teclas(e){ if(!V) return; if(e.key==='Escape') cerrar(); else if(e.key==='ArrowRight') ir(V.i+1); else if(e.key==='ArrowLeft') ir(V.i-1); }
  function cerrar(){ if(!V) return; clearTimeout(V.t); cancelAnimationFrame(V.raf); document.removeEventListener('keydown', teclas); V.el.remove(); try{ V.foco && V.foco.focus(); }catch(e){} V = null; }
  const reducido = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ir(i){
    if(!V) return; if(i<0) i = 0; if(i>=V.S.length) return cerrar();
    V.i = i; const s = V.S[i], escena = V.el.querySelector('.wr-escena');
    V.el.className = 'wr ' + s.fondo; escena.innerHTML = `<div class="wr-carta">${s.final ? final(V.D) : s.html}</div>`;
    V.el.querySelectorAll('.wr-barras span').forEach((b,k)=>{ b.className = k<i ? 'lleno' : k===i ? 'activo' : ''; });
    V.el.querySelector('.wr-zonas').style.display = s.final ? 'none' : '';
    contar(escena);
    clearTimeout(V.t); cancelAnimationFrame(V.raf);
    if(!s.final && !reducido()){ const dur = 7500; let ini = performance.now(), acum = 0;
      const barra = V.el.querySelector('.wr-barras span.activo i');
      const paso = t => { if(!V || V.i!==i) return; if(V.pausa){ ini = t - acum; } else acum = t - ini; barra.style.width = Math.min(100, acum/dur*100)+'%'; if(acum>=dur) return ir(i+1); V.raf = requestAnimationFrame(paso); };
      V.raf = requestAnimationFrame(paso); }
    if(s.final) conectarFinal();
  }
  function contar(box){
    box.querySelectorAll('[data-cuenta]').forEach(n=>{
      const fin = parseFloat(n.dataset.cuenta)||0; if(reducido()){ n.textContent = fmtCOP(fin); return; }
      const t0 = performance.now(), d = 1100; const paso = t => { const k = Math.min(1,(t-t0)/d), e = 1-Math.pow(1-k,3); n.textContent = fmtCOP(k<1 ? r0(fin*e) : fin); if(k<1) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
    });
  }
  function final(D){
    const m = V && V.mostrar;
    const top = D.cats.slice(0,3).map((c,i)=>`<li><span class="w-rn">${i+1}</span><span class="w-rt">${esc(c.nombre)}</span><span class="w-rv">${m ? fmtCOP(c.v) : pct(c.v,D.gasto)+' %'}</span></li>`).join('');
    const nv = D.nivel, tn = nv.debo+nv.necesito+nv.quiero;
    return `<div class="w-kicker">Tu ${D.Y} en plata${D.enCurso ? ' (hasta hoy)' : ''}</div>
      <div class="w-resumen">
        <div><small>Gastaste</small><b>${m ? fmtCOP(D.gasto) : '••••••'}</b></div>
        <div><small>${D.balance>=0 ? 'Te sobró' : 'Te faltó'}</small><b>${m ? fmtCOP(Math.abs(D.balance)) : pct(Math.abs(D.balance), D.ingreso)+' %'}</b></div>
        ${D.mesCaro ? `<div><small>Mes más caro</small><b>${mesNom(D.mesCaro.k)}</b></div>` : ''}
        ${tn>0 ? `<div><small>Puro gusto</small><b>${pct(nv.quiero,tn)} %</b></div>` : ''}
      </div>
      <div class="w-sub">Top categorías</div><ol class="w-rank chico">${top}</ol>
      <label class="w-check"><input type="checkbox" id="wrMontos" ${m?'checked':''}> Mostrar montos en la imagen</label>
      <div class="w-acc"><button type="button" class="w-btn" id="wrGuardar">${ic('download',18)} Guardar imagen</button><button type="button" class="w-btn sec" id="wrOtra">Ver otra vez</button><button type="button" class="w-btn sec" id="wrCerrar">Cerrar</button></div>`;
  }
  function conectarFinal(){
    const el = V.el;
    el.querySelector('#wrMontos').onchange = e=>{ V.mostrar = e.target.checked; el.querySelector('.wr-carta').innerHTML = final(V.D); conectarFinal(); };
    el.querySelector('#wrCerrar').onclick = cerrar;
    el.querySelector('#wrOtra').onclick = ()=>ir(0);
    el.querySelector('#wrGuardar').onclick = ()=>guardarImagen(V.D, V.mostrar);
  }

  /* ---------- Imagen para compartir (1080×1920, formato historia) ---------- */
  async function guardarImagen(D, montos){
    try{ await Promise.all([document.fonts.load('700 80px "Space Grotesk"'), document.fonts.load('400 40px Inter')]); }catch(e){}
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const g = x.createLinearGradient(0,0,W,H); g.addColorStop(0,'#0E2642'); g.addColorStop(.55,'#1F6F4E'); g.addColorStop(1,'#9A4A93'); x.fillStyle = g; x.fillRect(0,0,W,H);
    x.globalAlpha = .12; x.fillStyle = '#fff'; x.beginPath(); x.arc(W*.85, H*.12, 320, 0, Math.PI*2); x.fill(); x.beginPath(); x.arc(W*.1, H*.9, 260, 0, Math.PI*2); x.fill(); x.globalAlpha = 1;
    const F = (w,s,f) => `${w} ${s}px ${f==='d' ? '"Space Grotesk", sans-serif' : 'Inter, sans-serif'}`;
    const texto = (t, X, Y, font, color, align) => { x.font = font; x.fillStyle = color||'#fff'; x.textAlign = align||'left'; x.fillText(t, X, Y); };
    const ajusta = (t, max, size, w, f) => { let s = size; x.font = F(w,s,f); while(x.measureText(t).width>max && s>28){ s -= 4; x.font = F(w,s,f); } return F(w,s,f); };
    texto(`TU ${D.Y} EN PLATA${D.enCurso ? ' · HASTA HOY' : ''}`, 90, 190, F(700,40,'b'), 'rgba(255,255,255,.75)');
    const linea1 = montos ? fmtCOP(D.gasto) : (D.cats[0] ? D.cats[0].nombre : '');
    texto(montos ? 'Gasté' : 'Mi categoría del año', 90, 330, F(500,48,'b'), 'rgba(255,255,255,.85)');
    texto(linea1, 90, 450, ajusta(linea1, W-180, 120, 700, 'd'));
    let y = 600;
    const fila = (k, v) => { texto(k, 90, y, F(500,40,'b'), 'rgba(255,255,255,.75)'); texto(v, W-90, y, ajusta(v, 520, 52, 700, 'd'), '#fff', 'right'); y += 92; };
    fila(D.balance>=0 ? 'Me sobró' : 'Me faltó', montos ? fmtCOP(Math.abs(D.balance)) : pct(Math.abs(D.balance), D.ingreso)+' % de lo que entró');
    if(D.mesCaro) fila('Mes más caro', mesNom(D.mesCaro.k));
    const tn = D.nivel.debo+D.nivel.necesito+D.nivel.quiero; if(tn>0) fila('Puro gusto', pct(D.nivel.quiero, tn)+' %');
    if(D.hormiga.n>=3) fila('Gastos hormiga', montos ? fmtCOP(D.hormiga.v) : D.hormiga.n+' compras');
    y += 50; texto('TOP CATEGORÍAS', 90, y, F(700,36,'b'), 'rgba(255,255,255,.75)'); y += 40;
    const top = D.cats.slice(0,5), max = top.length ? top[0].v : 1;
    top.forEach((cc,i)=>{ y += 110; texto(String(i+1), 90, y, F(700,64,'d')); texto(cc.nombre, 170, y-8, ajusta(cc.nombre, 560, 48, 600, 'b'));
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(170, y+18, 560, 14); x.fillStyle = '#fff'; x.fillRect(170, y+18, 560*cc.v/max, 14);
      texto(montos ? fmtCOP(cc.v) : pct(cc.v, D.gasto)+' %', W-90, y, F(700,44,'d'), '#fff', 'right'); });
    texto('Mi suite financiera', W/2, H-110, F(600,34,'b'), 'rgba(255,255,255,.7)', 'center');
    const blob = await new Promise(r=>c.toBlob(r, 'image/png')), nombre = `mi-${D.Y}-en-plata.png`;
    try{ const file = new File([blob], nombre, {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:`Mi ${D.Y} en plata`}); return; } }catch(e){ if(e && e.name==='AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
    toast('Imagen guardada en tus descargas.');
  }

  /* ---------- Tarjeta de entrada en el Resumen ---------- */
  function tarjeta(){
    const Y = anioResumen(), D = datosAnio(Y); if(!D) return '';
    return `<button type="button" class="card wr-entrada" data-action="tu-anio" aria-label="Ver tu ${Y} en plata">
      <span class="wr-e-txt"><small>${D.enCurso ? 'Va hasta hoy' : 'Ya está listo'}</small><b>Tu ${Y} en plata</b><span>Gastaste ${fmtCOP(D.gasto)}${D.cats[0] ? ` · el top: ${esc(D.cats[0].nombre)}` : ''}</span></span>
      <span class="wr-e-play">${ic('chev-right',22)}</span></button>`;
  }

  /* ---------- Estilos (van con el script para no tocar el CSS del gestor) ---------- */
  const st = document.createElement('style');
  st.textContent = `
  .card.wr-entrada{display:flex; align-items:center; gap:14px; width:100%; text-align:left; cursor:pointer; color:#fff; border:none; padding:18px 18px;
    background:linear-gradient(120deg,#0E2642 0%,#1F6F4E 55%,#9A4A93 100%); position:relative; overflow:hidden; font-family:inherit;}
  .wr-entrada::after{content:''; position:absolute; width:180px; height:180px; border-radius:50%; right:-50px; top:-70px; background:rgba(255,255,255,.10);}
  .wr-e-txt{flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; position:relative; z-index:1;}
  .wr-e-txt small{font-size:11.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; opacity:.8;}
  .wr-e-txt b{font-family:var(--font-display); font-size:21px; letter-spacing:-.01em;}
  .wr-e-txt span{font-size:13px; opacity:.88; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}
  .wr-e-play{width:44px; height:44px; border-radius:50%; background:#fff; color:#0E2642; display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto; position:relative; z-index:1;}
  .wr{position:fixed; inset:0; z-index:90; color:#fff; display:flex; flex-direction:column; overflow:hidden; transition:background .5s ease; font-family:var(--font-body);
    padding:calc(12px + env(safe-area-inset-top,0px)) 0 calc(16px + env(safe-area-inset-bottom,0px));}
  .wr.f-intro{background:radial-gradient(circle at 80% 10%,#2C6E9E 0,transparent 45%),linear-gradient(160deg,#0E2642,#122F52);}
  .wr.f-total{background:linear-gradient(160deg,#1F6F4E,#0E2642);}
  .wr.f-cats{background:linear-gradient(160deg,#3F5FD0,#0E2642);}
  .wr.f-subs{background:linear-gradient(160deg,#9A4A93,#3F2A6B);}
  .wr.f-meses{background:linear-gradient(160deg,#0E2642,#1F6F4E);}
  .wr.f-nivel{background:linear-gradient(160deg,#2B2F6B,#9A4A93);}
  .wr.f-hormiga{background:linear-gradient(160deg,#8A5A00,#5A2E1A);}
  .wr.f-sus{background:linear-gradient(160deg,#C23B3B,#5A1E3A);}
  .wr.f-deber{background:linear-gradient(160deg,#4A1622,#0E2642);}
  .wr.f-record{background:linear-gradient(160deg,#1F6F4E,#3F5FD0);}
  .wr.f-final{background:linear-gradient(150deg,#0E2642 0%,#1F6F4E 55%,#9A4A93 100%);}
  .wr-barras{display:flex; gap:4px; padding:0 14px; position:relative; z-index:3;}
  .wr-barras span{flex:1; height:3px; border-radius:2px; background:rgba(255,255,255,.3); overflow:hidden;}
  .wr-barras span i{display:block; height:100%; width:0; background:#fff;}
  .wr-barras span.lleno i{width:100%;}
  .wr-x{position:absolute; top:calc(22px + env(safe-area-inset-top,0px)); right:8px; z-index:4; background:none; border:none; color:#fff; min-width:48px; min-height:48px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer;}
  .wr-escena{flex:1; display:flex; align-items:center; justify-content:center; padding:56px 26px 24px; position:relative; z-index:1; overflow-y:auto;}
  .wr-carta{width:100%; max-width:460px; animation:wrEntra .55s cubic-bezier(.2,.8,.2,1);}
  @keyframes wrEntra{from{opacity:0; transform:translateY(24px) scale(.98);} to{opacity:1; transform:none;}}
  .wr-zonas{position:absolute; inset:60px 0 0 0; display:flex; z-index:2;}
  .wr-zonas button{background:none; border:none; cursor:pointer; -webkit-tap-highlight-color:transparent;}
  .wr-prev{flex:0 0 32%;} .wr-next{flex:1;}
  .w-kicker{font-size:13px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; opacity:.8; margin-bottom:10px;}
  .w-titulo{font-family:var(--font-display); font-size:38px; line-height:1.08; font-weight:700; letter-spacing:-.02em; margin-bottom:12px; overflow-wrap:anywhere;}
  .w-num{font-family:var(--font-display); font-size:46px; font-weight:700; letter-spacing:-.03em; line-height:1.05; margin-bottom:14px; font-variant-numeric:tabular-nums; overflow-wrap:anywhere;}
  .w-p{font-size:16.5px; line-height:1.5; margin:0 0 12px; opacity:.95;}
  .w-p b{font-family:var(--font-display); font-variant-numeric:tabular-nums;}
  .w-grande{font-size:19px; font-weight:500;}
  .w-nota{font-size:13px; opacity:.75; margin:8px 0 0; line-height:1.45;}
  .w-rank{list-style:none; padding:0; margin:18px 0 0; display:flex; flex-direction:column; gap:12px;}
  .w-rank li{display:flex; align-items:center; gap:12px; animation:wrEntra .5s both; animation-delay:var(--d,0ms);}
  .w-rn{font-family:var(--font-display); font-size:24px; font-weight:700; width:26px; opacity:.85;}
  .w-rt{flex:1; min-width:0; font-weight:600; font-size:15.5px; display:flex; flex-direction:column; gap:5px;}
  .w-rt small{font-weight:500; font-size:12px; opacity:.75;}
  .w-rt i{display:block; height:6px; border-radius:3px; background:rgba(255,255,255,.9); width:var(--w); animation:wrCrece .9s cubic-bezier(.2,.8,.2,1) both; animation-delay:var(--d,0ms); transform-origin:left;}
  @keyframes wrCrece{from{transform:scaleX(0);} to{transform:scaleX(1);}}
  .w-rv{font-family:var(--font-display); font-weight:700; font-size:15px; white-space:nowrap; font-variant-numeric:tabular-nums;}
  .w-rank.chico{gap:8px; margin-top:8px;} .w-rank.chico .w-rn{font-size:18px;}
  .w-barras{display:flex; align-items:flex-end; gap:6px; height:200px; margin-top:20px;}
  .w-barra{flex:1; height:100%; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; gap:6px;}
  .w-barra i{display:block; width:100%; height:var(--h); min-height:3px; border-radius:6px 6px 2px 2px; background:rgba(255,255,255,.45); animation:wrSube .8s cubic-bezier(.2,.8,.2,1) both; animation-delay:var(--d,0ms); transform-origin:bottom;}
  .w-barra.caro i{background:#fff;}
  .w-barra span{font-size:11px; opacity:.8; text-transform:capitalize;}
  @keyframes wrSube{from{transform:scaleY(0);} to{transform:scaleY(1);}}
  .w-nivel{display:flex; height:120px; border-radius:16px; overflow:hidden; margin:16px 0 18px; gap:3px;}
  .w-nivel div{width:var(--w); min-width:78px; display:flex; flex-direction:column; justify-content:flex-end; padding:10px; animation:wrCrece .9s both; transform-origin:left;}
  .w-nivel b{font-family:var(--font-display); font-size:22px;} .w-nivel span{font-size:12px; opacity:.85;}
  .n-debo{background:rgba(131,151,255,.55);} .n-nec{background:rgba(245,176,65,.55);} .n-qui{background:rgba(214,147,206,.7);}
  .w-resumen{display:grid; grid-template-columns:1fr 1fr; gap:10px; margin:6px 0 18px;}
  .w-resumen div{background:rgba(255,255,255,.12); border-radius:14px; padding:12px 14px; display:flex; flex-direction:column; gap:4px; min-width:0;}
  .w-resumen small{font-size:12px; opacity:.8;} .w-resumen b{font-family:var(--font-display); font-size:19px; overflow-wrap:anywhere;}
  .w-sub{font-size:12px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; opacity:.8;}
  .w-check{display:flex; align-items:center; gap:10px; font-size:14px; margin:18px 0 6px; cursor:pointer; color:#fff !important; font-weight:600; opacity:1;}
  .w-check input{width:20px; height:20px; accent-color:#fff;}
  .w-acc{display:flex; flex-wrap:wrap; gap:10px; margin-top:12px;}
  .w-btn{flex:1 1 100%; min-height:48px; border-radius:14px; border:none; background:#fff; color:#0E2642; font-weight:700; font-size:15px; display:inline-flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; font-family:inherit;}
  .w-btn.sec{flex:1 1 40%; background:rgba(255,255,255,.16); color:#fff;}
  @media (prefers-reduced-motion: reduce){ .wr-carta, .w-rank li, .w-rt i, .w-barra i, .w-nivel div{animation:none !important;} }
  `;
  document.head.appendChild(st);
  window.TuAnio = {abrir, tarjeta, enTemporada, datosAnio, anioResumen};
})();
