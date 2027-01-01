/* Lee el mensaje de un banco (SMS, notificación o correo) y lo convierte en un registro (v47).
   Todo pasa en el celular: no usa internet ni pide claves. Sin pantalla, para poder probarlo aparte.
   leer(texto, hoy) → {ok, tipo:'gasto'|'ingreso'|'transfer'|'pago-tarjeta'|'retiro', monto, desc, fecha, dig, digDest, medio, banco, usd, devolucion, aviso} */
(function(root){
  'use strict';
  var norm = function(t){ return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(); };
  var pad = function(n){ return String(n).padStart(2,'0'); };
  // 150,000.00 · 58.400,00 · 50,000 · 12000 · 12.99: el último separador con 1 o 2 cifras detrás es el decimal; con 3, son miles
  function numero(s){
    s = String(s||'').replace(/[^\d.,]/g,'').replace(/[.,]+$/,''); if(!/\d/.test(s)) return 0;
    var m = s.match(/[.,](\d{1,2})$/), ent = m ? s.slice(0, -m[0].length) : s, n = parseFloat(ent.replace(/[.,]/g,'')+(m ? '.'+m[1] : ''));
    return Number.isFinite(n) ? Math.round(n*100)/100 : 0;
  }
  var BANCOS = [['Bancolombia',/\bbancolombia\b/],['Nequi',/\bnequi\b/],['DaviPlata',/\bdaviplata\b/],['Davivienda',/\bdavivienda\b/],['BBVA',/\bbbva\b/],['Banco de Bogotá',/banco de bogota|\bbdb\b/],
    ['Caja Social',/caja social/],['AV Villas',/av villas/],['Banco de Occidente',/banco de occidente/],['Banco Popular',/banco popular/],['Itaú',/\bitau\b/],['Scotiabank',/scotiabank|colpatria/],['Falabella',/\bfalabella\b/],
    ['RappiCard',/rappicard|rappicuenta|rappipay/],['Nu',/tarjeta (de credito )?nu\b|\bnu:|cuenta nu\b|^nu\b/],['Lulo',/\blulo\b/],['Banco Agrario',/banco agrario/],['Dale',/\bdale!/],['Movii',/\bmovii\b/],['Ualá',/\buala\b/]];
  var MESES = {enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,octubre:10,noviembre:11,diciembre:12};
  function esFecha(y,m,d){ return m>=1 && m<=12 && d>=1 && d<=new Date(y,m,0).getDate(); }
  function fechaDe(t, hoy){
    var l = [], r, re = /(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})|(\d{1,2})[-\/](\d{1,2})[-\/](\d{4}|\d{2})(?!\d)/g;
    while((r = re.exec(t))){ var y,m,d; if(r[1]){ y=+r[1]; m=+r[2]; d=+r[3]; } else { d=+r[4]; m=+r[5]; y=+r[6]; if(y<100) y+=2000; }
      var ops = r[1] ? [[y,m,d]] : [[y,m,d],[y,d,m]];   // algunos bancos escriben mes/día/año
      ops.forEach(function(o){ if(esFecha(o[0],o[1],o[2])) l.push(o[0]+'-'+pad(o[1])+'-'+pad(o[2])); }); if(l.length) break; }
    var n = norm(t), x = n.match(/\b(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?: (?:de|del) (\d{4}))?/);
    if(!l.length && x){ var yy = x[3] ? +x[3] : +hoy.slice(0,4), f = yy+'-'+pad(MESES[x[2]])+'-'+pad(+x[1]); if(!x[3] && f>hoy) f = (yy-1)+f.slice(4); if(esFecha(+f.slice(0,4), MESES[x[2]], +x[1])) l.push(f); }
    var ok = l.filter(function(f){ return f<=hoy; }); return ok.length ? ok[0] : '';
  }
  var PASARELA = /^(mercado ?pago|merpago|mp|paypal|payu\w*|wompi|bold|epayco|sumup|dlo|ebanx|dl|sp|sq|pos|rappipay|place ?to ?pay)\s*$/i, CHICAS = /^(de|del|la|las|los|el|y|e|en|a|al|por|para|con)$/i;
  function bonito(s){   // «MERCADO PAGO*WHOOSH» → «Whoosh»; «EXITO CALLE 80» → «Exito Calle 80»
    s = String(s||'').replace(/\s+/g,' ').replace(/^[\s\-:.,]+|[\s\-:.,]+$/g,'').slice(0,60); if(!s) return '';
    var p = s.split('*').map(function(x){ return x.trim(); }).filter(Boolean); if(p.length>1) s = PASARELA.test(p[0]) ? p.slice(1).join(' ') : p.join(' ');
    var let_ = s.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g,''); if(!let_ || (let_!==let_.toUpperCase() && let_!==let_.toLowerCase())) return s;
    return s.toLowerCase().split(' ').map(function(w,i){ return i && CHICAS.test(w) ? w : /^(sa|sas|s\.a\.?s?|ltda|eps|ips|d1|kfc|pse|epm|etb|wom|ara|atm|soat|ltd)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase()+w.slice(1); }).join(' ');
  }
  var PLATA = '(?:us\\$|usd|cop|\\$)?\\s?\\$?\\s?\\d[\\d.,]*';
  function leer(texto, hoy){
    var t = String(texto||'').replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g,'').replace(/\s+/g,' ').trim(), n = norm(t); hoy = hoy || (function(){ var d = new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); })();
    if(t.length<8) return {ok:false, motivo:'vacio'};
    if(t.length>6000) t = t.slice(0,6000), n = norm(t);
    var enlace = /https?:\/\/|www\.|\b(bit\.ly|bityl\.co|cutt\.ly|tinyurl|t\.ly|is\.gd)\b/.test(n), gancho = /(bloque|suspend|sera reversad|aceptar (el|la|tu) (pago|transferencia)|premio|puntos (por )?venc|actualiz\w+ (tus )?datos|ganaste|acepta(la|lo)? (en|aqui))/.test(n);
    var aviso = enlace && gancho ? 'Ojo: este mensaje parece una estafa. Los bancos no mandan enlaces para aceptar un pago ni para desbloquear tu cuenta. No lo abras.' : '';
    if(aviso) return {ok:false, motivo:'estafa', aviso:aviso};
    if(/(clave dinamica|codigo de (verificacion|seguridad|activacion)|token|no (la|lo) compartas|\botp\b)/.test(n)) return {ok:false, motivo:'codigo'};
    if(/(rechazad|no fue exitos|no exitos|declinad|fondos insuficientes|saldo insuficiente|no se te debito|negada|fallid)/.test(n)) return {ok:false, motivo:'rechazada'};
    var banco = ''; var nb = n.replace(/registrad[ao] en [a-z ]+/,''); BANCOS.some(function(b){ if(b[1].test(nb)){ banco = b[0]; return true; } return false; });
    // ---- qué pasó
    var tipo = '', dev = false, R = function(re){ return re.test(n); };
    if(R(/devolvimos|devolucion|reintegr|reversad|reverso|reembols/)){ tipo = 'ingreso'; dev = true; }
    else if(R(/recib(imos|io) (tu |un |el |su )?(pago|abono).{0,80}?\b(a|de|para|en) (la |tu |su )?tarjeta\b/) || R(/(tu|su) pago.{0,60}?\b(para|a|de) (la |tu |su )?tarjeta de credito\b/) || R(/pagaste.{0,60}?\b(a|de) (tu |la |su )?(tarjeta|t\.?\s?cred)/) || R(/pago (de|a) (tu |la )?(tarjeta de credito|t\.?\s?cred|tc)\b/) || R(/abono a (tu |la )?tarjeta/)) tipo = 'pago-tarjeta';
    else if(R(/retiraste|\bretiro\b/)) tipo = 'retiro';
    else if(R(/recibio (el valor de|\$|cop)[^.]*(enviaste|transferiste)|\btu envio\b|\benviaste\b|\btransferiste\b|transferencia (enviada|realizada)|hiciste una transferencia|realizaste una transferencia|\bpasaste\b/)) tipo = 'transfer';
    else if(R(/recibiste|te lleg(o|aron)|te envi(o|aron)|te consign|consignacion|te transfiri|te pag(o|aron)|abon(o|aron) (a|en) tu cuenta|pago de nomina|transferencia recibida|ingreso (de|por)/)) tipo = 'ingreso';
    else if(R(/compraste|\bcompra\b|recargaste|pagaste|\bpago\b|realizaste un pago|debito automatico|se debito|comercio/)) tipo = 'gasto';
    if(!tipo) return {ok:false, motivo:'sin_movimiento'};
    // ---- cuánto (nunca el «saldo» ni el «cupo»)
    var sinSaldo = t.replace(new RegExp('(saldo|cupo|disponible)[^$\\d]{0,40}'+PLATA,'gi'),' '), usd = false, monto = 0, m;
    m = sinSaldo.match(/(US\$|USD|COP|\$)\s?\$?\s?(\d[\d.,]*)/i);
    if(m){ usd = /^us/i.test(m[1]); monto = numero(m[2]); }
    else if((m = sinSaldo.match(/\b(?:por|de|envi[oó]|pagaste|recargaste|recibiste|compraste|enviaste|retiraste|transferiste)\s(\d[\d.,]*)(?![\d\/:-])/i))) monto = numero(m[1]);
    if(!(monto>0)) return {ok:false, motivo:'sin_monto'};
    // ---- con qué (últimos 4) y a dónde
    var ult4 = function(r){ return r ? r[1].replace(/\D/g,'').slice(-4) : ''; }, destino = t.match(/a (?:la|tu) cuenta\s*[*x•.]*\s?(\d{4,})/i), tDest = destino ? t.replace(destino[0],' ') : t;
    var dig = ult4(tDest.match(/(?:t\.?\s?(?:deb|cred|cr[eé]d)\w*\.?|terminad[ao] en|m[eé]todo de pago|(?:tu|la|su) (?:cuenta|producto|tarjeta)[^*\d$]{0,28}|producto|transferencia desde|exitosa en|usada:?)\s*[*x•.]*\s?(\d{4,})/i)) || ult4(tDest.match(/\*{1,}\s?(\d{4,})/));
    var medio = R(/t\.?\s?cred|tarjeta de credito|rappicard|tarjeta (de credito )?nu\b/) ? 'credito' : R(/t\.?\s?deb|tarjeta debito|debito/) ? 'debito' : '';
    // ---- en qué / quién
    var FIN = '(?=\\s+(?:con (?:tu|su|t\\.|tarjeta|nequi|codigo)|a las|desde|el (?:d[ií]a )?\\d|aprobad|fue|por\\s+(?:\\$|COP|USD|\\d)|en tu|conectada|de tu|hoy|para)|\\s*,|\\.(?:\\s|$|Banco)|\\s*\\d{1,2}[\\/-]\\d|\\s*\\d{4}-\\d|$)', d = '', q;
    var saca = function(re){ var r = t.match(re); return r && r[1] && !/^(tu|su|la|el|una?|tus)\s/i.test(r[1]) ? r[1] : ''; };
    if(tipo==='ingreso') d = saca(new RegExp('pago de n[oó]mina de (.+?)'+FIN,'i')) ? 'Nómina '+bonito(saca(new RegExp('pago de n[oó]mina de (.+?)'+FIN,'i')))
        : dev ? 'Devolución '+bonito(saca(new RegExp('compra (?:en|de) (.+?)'+FIN,'i')) || saca(new RegExp('\\ben (.+?)'+FIN,'i')))
        : bonito(saca(/^(?:[^:]{0,20}:\s?)?([A-ZÁÉÍÓÚÑ][^.,$\d]{2,40}?) te (?:envi|transfiri|pag|consign)/) || saca(new RegExp('(?:transferencia|pago|abono|consignaci[oó]n) de (.+?)'+FIN,'i')) || saca(new RegExp('(?:\\d|\\s)de ([A-Za-zÁÉÍÓÚÑáéíóúñ].+?)'+FIN,'i')));
    else if(tipo==='transfer') d = bonito(saca(/(?:^|\d\s|:\s)([A-ZÁÉÍÓÚÑ][^.,$\d]{2,40}?) recibi[oó]/) || saca(new RegExp('\\ba (?!las? |tu |su )([A-Za-zÁÉÍÓÚÑáéíóúñ].+?)'+FIN,'i'))) || ((q = t.match(/a? ?la llave (@?[\w.\-]{4,})/i)) ? 'Transferencia a '+q[1] : destino ? 'Transferencia a *'+ult4(destino) : 'Transferencia');
    else if(tipo==='retiro') d = ('Retiro '+bonito(saca(new RegExp('\\ben (.+?)'+FIN,'i')))).trim();
    else if(tipo==='pago-tarjeta') d = '';
    else d = bonito(saca(/comercio:? (.+?) (?:fecha|valor|monto|hora|no\.)/i) || saca(new RegExp('pago de factura (?:de )?(.+?)'+FIN,'i')) || saca(new RegExp('recargaste [\\d.,$ ]+ a (.+?)'+FIN,'i')) || saca(new RegExp('\\ben (?!tu |su |\\*)(.+?)'+FIN,'i')) || saca(new RegExp('\\ba (?!las? |tu |su )([A-Za-zÁÉÍÓÚÑáéíóúñ].+?)'+FIN,'i')))
        || ((q = t.match(/a la llave (@?[\w.\-]{4,})/i)) ? 'Pago QR a '+q[1] : '');
    var f = fechaDe(t, hoy);
    return {ok:true, tipo:tipo, monto:usd ? 0 : monto, usd:usd ? monto : 0, desc:d.trim(), fecha:f || hoy, fechaSupuesta:!f, dig:dig, digDest:destino ? ult4(destino) : '', medio:medio, banco:banco, devolucion:dev};
  }

  /* ---------- A qué cuenta y a qué categoría (con lo que ya tienes en Gastos) ---------- */
  function cuenta(r, S){
    var A = (S.accounts||[]), ap = (S.opciones && S.opciones.dig4) || {}, por = function(d){ return d && ap[d] ? A.find(function(a){ return a.id===ap[d]; }) : null; }, tj = function(a){ return a.type==='tarjeta'; };
    var x = por(r.dig); if(x) return {id:x.id, seguro:true};
    var b = norm(r.banco), c = b ? A.filter(function(a){ var n = norm(a.name); return n.indexOf(b)>=0 || (b.length>3 && b.indexOf(n)>=0 && n.length>2); }) : [], q = r.medio==='credito' || r.tipo==='pago-tarjeta';
    var p = c.filter(function(a){ return tj(a)===q; }); if(p.length===1) return {id:p[0].id, seguro:true}; if(p.length) return {id:p[0].id, seguro:false};
    if(q){ var t = A.filter(tj); if(t.length===1) return {id:t[0].id, seguro:false}; if(t.length) return {id:t[0].id, seguro:false}; }
    return null;
  }
  function cuentaDestino(r, S){ var ap = (S.opciones && S.opciones.dig4) || {}, a = r.digDest && ap[r.digDest] ? (S.accounts||[]).find(function(x){ return x.id===ap[r.digDest]; }) : null; return a ? a.id : null; }
  // Comercios frecuentes en Colombia → palabras con que la gente nombra esa subcategoría
  var COMERCIOS = [
    [/uber ?eats|didi ?food|rappi|domicilio|mcdonald|burger|kfc|subway|crepes|frisby|kokoriko|corral|presto|domino|papa john|pizza|juan valdez|starbucks|tostao|\boma\b|dunkin|\bwok\b|sushi|restaurante|cafe|panaderia|pollo|asadero|comidas|arepa|empanada|helad|popsy|qbano|archies|cantina|bar /, ['restaurante','domicilio','comida','almuerzo','salida']],
    [/exito|carulla|\bd1\b|\bara\b|jumbo|olimpica|\bmetro\b|makro|pricesmart|surtimax|super ?inter|\beuro\b|colsubsidio|cafam|mercado(?! ?(pago|libre))|supermercado|fruver|canaveral|merqueo|minimercado|tienda|cooratiendas|isimo|carniceria|salsamentaria/, ['mercado','supermercado','tienda']],
    [/\buber\b|didi|cabify|indrive|picap|taxi|yango/, ['app de transporte','taxi','transporte']],
    [/transmilenio|tullave|tu llave|sitp|metro de|\bmio\b|civica|transcaribe|megabus|metrolinea|peaje bus/, ['transporte publico','pasaje','bus','transporte']],
    [/terpel|primax|texaco|esso|mobil|biomax|petrobras|zeuss|\beds\b|estacion de serv|gasolina|combustible/, ['gasolina','combustible','carro','moto','transporte']],
    [/peaje|flypass|parqueadero|parking|city ?parking/, ['parqueadero','peaje','carro','transporte']],
    [/netflix|spotify|disney|\bhbo\b|\bmax\b|prime video|youtube|google (one|storage|play)|apple|itunes|icloud|microsoft|openai|chatgpt|anthropic|claude|paramount|crunchyroll|deezer|canva|adobe|dropbox|playstation|xbox|nintendo|steam/, ['suscripc','membresia','streaming','entretenimiento']],
    [/\benel\b|codensa|celsia|afinia|\baire\b|emcali|\bessa\b|energia/, ['electricidad','energia','luz','servicio']],
    [/vanti|gas natural|surtigas|efigas|alcanos|gases/, ['gas','servicio']],
    [/acueducto|aguas|\beaab\b/, ['agua','acueducto','servicio']],
    [/claro|movistar|tigo|\bwom\b|\betb\b|directv|virgin mobile|internet/, ['internet','celular','datos','servicio']],
    [/administracion|conjunto|copropiedad/, ['administracion']],
    [/farmatodo|cruz verde|la rebaja|drogueria|drogas|farmacia|audifarma|locatel|pasteur/, ['medicamento','farmacia','salud','medic']],
    [/sanitas|\bsura\b|compensar|\beps\b|clinica|hospital|medico|odontolog|laboratorio|optica|colmedica/, ['medicina','cita','eps','salud','medic']],
    [/smart ?fit|bodytech|spinning|gimnasio|\bgym\b|action fitness/, ['gimnasio','deporte']],
    [/veterinari|laika|puppis|mascota|gabrica/, ['mascota','veterinari']],
    [/falabella|zara|h&m|arturo calle|adidas|nike|koaj|studio f|velez|totto|bershka|pull|stradivarius|offcorss|\bgef\b|punto blanco|leonisa|bosi|spring step|crocs|decathlon|ropa|calzado/, ['ropa','calzado','compras']],
    [/mercado ?libre|\bmeli\b|amazon|temu|shein|aliexpress|alkosto|ktronix|panamericana|dollarcity|miniso|dafiti|homecenter|ikea/, ['compras online','compras','hogar']],
    [/universidad|instituto|colegio|icetex|platzi|udemy|coursera|sena/, ['educacion','universidad','colegio','curso']],
    [/cinemark|cine colombia|cineco|procinal|royal films|tuboleta|eticket|teatro/, ['cine','salida','entretenimiento']],
    [/peluqueria|barberia|spa\b|salon/, ['peluqueria','barber','belleza']]
  ];
  function categoria(desc, S){
    var n = norm(desc); if(!n) return null;
    var C = (S.categories||[]), existe = function(c,s){ var x = C.find(function(k){ return k.id===c; }); return x && (x.subcats||[]).some(function(k){ return k.id===s; }); };
    var pal = n.split(' ').filter(function(p){ return p.length>=4 && !/^(pago|compra|transferencia|calle|carrera|centro|comercial|bogota|medellin|cali|sucursal|tienda|almacen|almacenes|colombia)$/.test(p); });
    var h = (S.expenses||[]).filter(function(e){ return e.desc && existe(e.catId, e.subId); }).sort(function(a,b){ return a.date<b.date ? 1 : a.date>b.date ? -1 : (b.timestamp||0)-(a.timestamp||0); });
    var e = h.find(function(x){ return norm(x.desc)===n; }) || h.find(function(x){ var v = norm(x.desc); return v.length>=4 && (n.indexOf(v)>=0 || v.indexOf(n)>=0); }) || h.find(function(x){ return norm(x.desc).split(' ').some(function(p){ return pal.indexOf(p)>=0; }); });
    if(e) return {catId:e.catId, subId:e.subId, desc:norm(e.desc)===n || n.indexOf(norm(e.desc))>=0 ? e.desc : '', historia:true};
    var g = COMERCIOS.find(function(x){ return x[0].test(n); }); if(!g) return null;
    for(var i=0;i<g[1].length;i++) for(var j=0;j<C.length;j++){ var s = (C[j].subcats||[]).find(function(k){ return norm(k.name).indexOf(g[1][i])>=0; }); if(s && !(C[j].id==='mascotas' && g[1].indexOf('mascota')<0)) return {catId:C[j].id, subId:s.id, desc:''}; }
    return null;
  }
  var MOTIVOS = {vacio:'Pega el mensaje completo.', codigo:'Ese es un código de seguridad, no un movimiento. No lo compartas con nadie.', rechazada:'Esa compra no pasó, así que no hay nada que registrar.', sin_movimiento:'No veo una compra, un pago ni una transferencia en ese mensaje.', sin_monto:'No encontré el valor en ese mensaje.'};
  var API = {leer:leer, cuenta:cuenta, cuentaDestino:cuentaDestino, categoria:categoria, numero:numero, bonito:bonito, norm:norm, MOTIVOS:MOTIVOS};
  root.SuiteMensajes = API; if(typeof module!=='undefined' && module.exports) module.exports = API;
})(typeof window!=='undefined' ? window : globalThis);
