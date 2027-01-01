# Mi Suite Financiera — publicar en GitHub Pages y activar la sincronización con Google Drive

## 0. Novedades de esta versión

**v47 · Hecha para Colombia**

*Nuevo*
- **Mensaje del banco:** toca **+** → «Pegar el mensaje del banco» y el registro queda lleno (monto, comercio, cuenta, categoría y fecha). Reconoce Bancolombia, Nequi, DaviPlata, Davivienda, Nu, BBVA, Caja Social y RappiCard; ignora claves y compras rechazadas, avisa si ya lo tenías registrado y aprende a qué cuenta corresponden los cuatro últimos números. **En Android**, con la app instalada, basta con *Compartir* el SMS con «Mi Suite» (esa opción puede tardar uno o dos días en aparecer: Android actualiza la app instalada cuando el celular está cargando y con wifi; «Pegar» funciona desde el primer momento). Se lee en el celular; no se envía a ninguna parte. En compras en dólares deja el monto vacío para que escribas el valor en pesos.
- **Cuadra tus saldos** (Hoy y Cuentas, una vez a la semana): comparas cada cuenta con tu banco y, si no es igual, te muestra qué puede ser (un pago repetido, un fijo sin registrar, una cuota de manejo) antes de dejar un ajuste. Se apaga en Ajustes → Hoy.
- **Día de pago:** último día hábil, un día fijo, **cada quincena** (15 y 30) o **último o penúltimo viernes**. Con quincena, Hoy reparte medio sueldo en cada una.
- **Fechas que te importan** (Hoy): intereses de cesantías, cesantías, primas, planilla PILA si eres independiente, tu fecha de renta con los dos últimos números de la cédula y el próximo festivo. La campana abre tu Google Calendar con el recordatorio listo (sin montos); cada gasto fijo y cada tarjeta tienen «Recordármelo cada mes».
- **Horas extra en tres toques** (Sueldo → Turnos): horas extra, domingo o festivo, turno de noche, vacaciones. Muestra cuánto vale y en qué mes te lo pagan antes de guardar.
- **Renta:** de enero a octubre abre en el año que se presenta este año y dice tu fecha límite.
- **Bienvenida** con bancos colombianos para tocar y «¿Cuándo te pagan?» en Hoy.
- **Ventanas que se cierran deslizando hacia abajo**, iguales en toda la app.

*Gráficas*
- Todas usan el mismo dibujo: se tocan o se recorren con el dedo y arriba se lee el valor. La dona y «Categorías principales» quedaron en **una sola lista** que se abre por subcategoría y compara con el mes anterior.
- El ritmo de gasto ya no proyecta en línea recta (el arriendo del día 4 inflaba el mes): suma lo que gastaste en el resto del mes anterior.

*Arreglos*
- **Festivo nuevo:** Virgen de Chiquinquirá (Ley 2578 de 2026), desde 2026. Si trabajaste el 13 de julio de 2026, ahora cuenta como festivo.
- Pagar una tarjeta con intereses desde Hoy la dejaba como pendiente; «Pagar» abre ahora la ventana real de la tarjeta.
- El diagnóstico de fijos ya no propone como fijo un gasto que cambia mucho de un mes a otro.
- Quien empieza hoy ya no ve avisos de «ayer» ni de un sueldo sin registrar.
- Montos negativos en Sueldo salían «$-337.963»; ahora «−$337.963» y también se ocultan con el ojo.
- **Borrar todo** guarda antes una copia de seguridad.
- En v46 quedaron sin quitar el selector Simple/Completo de Sueldo → Contrato y la firma al final de Sueldo: ahora sí se quitaron.

*Se quitó o se juntó:* la dona, las cajas dentro de cajas, «(COP)» en cada campo, los nombres «gestor» y «calculadora» en los textos (ahora: Gastos, Cuentas, Sueldo) y, del modo simple, nada: ahora incluye Turnos.

Archivos nuevos: `suite-graficas.js`, `suite-mensajes.js`, `gastos/cuadre.js`. Los resultados de 2026 no cambian (salvo el festivo nuevo) y los datos guardados son los mismos.

**v46 · Menos pasos**

- **Registrar sin salir:** la ventana del + se abre encima de la pantalla en la que estás. Pide cuánto y en qué; categoría, cuenta y fecha salen resumidas en una línea («Cambiar» las abre). Reconoce lo que escribes por tu historial y, si algo siempre cuesta lo mismo, pone el monto.
- **Lo que sigue (Hoy):** lo atrasado y lo de los próximos 7 días, con «Pagar» o «Llegó» que abre el registro ya lleno.
- **Botón Atrás del celular:** cierra la ventana abierta, luego vuelve a Hoy y solo entonces sale.
- **Buscar en todo el historial**, con el total de lo encontrado. Tocar una categoría en el Resumen muestra sus gastos.
- **Copias automáticas** (Ajustes → Copias automáticas): una por día, las últimas 7, y una antes de importar o restaurar. Viven en el dispositivo; no reemplazan el respaldo.
- **Se quitó:** el selector repetido Simple/Completo de Sueldo, la firma en cada pantalla y, del Resumen, las listas que repetían las pestañas (se pueden volver a poner en «Qué sale en el resumen»).
- Archivo nuevo: `suite-copias.js`. Los cálculos no cambian.

**v45 · Una sola app**

- **Barra única abajo:** Hoy · Gastos · + · Cuentas · Sueldo. Abre siempre en Hoy. El + registra desde cualquier pantalla y te devuelve a donde estabas.
- **Gastos** reúne Resumen, Gastos e Ingresos en pestañas. Las categorías están en Ajustes.
- **Resumen en tres bloques:** cómo vas, en qué se va y tus deudas. Las gráficas quedan en «Ver más del mes».
- **Ajustes únicos** (engranaje): modo simple o completo, tema, ocultar montos y lo propio de cada sección.
- **Ocultar montos** con el ojo de arriba. Solo cambia lo que se ve; es propio de cada dispositivo.
- **Cierre de mes:** los primeros 10 días propone cerrar el mes anterior con una frase tuya, que aparece todo el mes en Hoy y en el Resumen, y al siguiente cierre pregunta si se cumplió. Se sincroniza y va en el respaldo.
- **Arreglos:** barra torcida, círculo verde con colchón de menos de un mes (ahora amarillo), ceros del día 1 (ahora «Enero arranca con…»), + que tapaba texto y rojo solo para problemas.
- Los cálculos y los datos guardados no cambian.

**v44:** «Tu año en plata» sale solo del 15 de noviembre al 31 de diciembre; en enero ya no aparece (salvo que lo dejes fijo en Personalizar el resumen).

**v43: más fácil de usar (solo lo visual; los cálculos no cambian).**
- Registrar: el monto va primero y en grande, con el teclado de números abierto; las categorías son botones con su ícono (las que más usas primero); la fecha se escoge con «Hoy / Ayer / Antier»; la cuenta arranca en la última que usaste; al guardar sale una confirmación con vibración y, si falta el monto, el campo se sacude en vez de una alerta.
- Gastos: cada día dice «Hoy», «Ayer» o el día de la semana; la búsqueda y los filtros van plegados en «Buscar y filtrar» (con el número de filtros activos).
- Plata con «$» en toda la suite (antes el gestor decía «COP»). Encabezados de tarjeta alineados, la pestaña activa con pastilla como en la calculadora, el botón + ya no tapa el final de la página y el aviso de respaldo ocupa una línea.
- Días adelantado: la gráfica se escala a tus datos (la meta queda como etiqueta si está muy arriba).
- Hoy: los datos del período van en una cuadrícula de 2 y la proyección larga queda plegada en «¿Y si sigo gastando como siempre?».

**v42:** arreglo de la tarjeta de entrada a «Tu año en plata», que salía en blanco (el estilo general de las tarjetas le tapaba el fondo).

**v41: mentalidad, calendario y revisiones.**
- **Gestor · Días adelantado** (primer bloque del Resumen): cuántos días lleva en tus cuentas la plata que gastas, junto a lo que llevas gastado en el mes. Meta: 30 días (que lo de un mes pague el siguiente). Barras de los últimos 6 meses y cuánta plata quieta suma un día. Archivo nuevo compartido: `suite-mentalidad.js`.
- **Gestor · Mapa de calor del mes:** cada día según lo que gastaste en el día a día (sin «Debo» ni cuotas), con el día de la semana más caro de los últimos 3 meses. Toca un día para ver en qué se fue.
- **Gestor · Tus suscripciones:** cobros que se repiten cada mes con valor parecido, lo que te cuestan al año y cuáles parecen canceladas. «Ya no la pago» la esconde (en todos tus dispositivos). Sale sola en enero, abril, julio y octubre; también se puede dejar fija en Personalizar el resumen.
- **Gestor · Mes en verde:** los primeros 10 días del mes, si el anterior entró más de lo que gastaste, se celebra (con la racha de meses seguidos).
- **Hoy · Calendario de la plata:** del día que llegó tu sueldo al próximo pago. Cada día muestra lo que entra y lo que sale; los días que vienen, lo que te quedaría al final del día (con lo que tienes o si llega lo esperado) y los pasados, lo que gastaste. Toca un día para el detalle.
- **Hoy · Tu semana** (lunes y martes): lo que gastaste la semana anterior contra una semana normal, los días que te quedaste en un día normal, lo más grande y tus días adelantado.
- A quien ya había personalizado el resumen se le agregan una vez «Días adelantado» y «Mapa de calor»; se pueden quitar.

**v40: Hoy muestra los dos números.** El grande sigue siendo lo que puedes gastar con la plata que ya tienes (los ingresos no cuentan hasta que llegan). Debajo aparece «Si te llega lo que esperas»: cuánto tendrías por día si llegan tus ingresos esperados (y los registrados con fecha futura). La gráfica de «Hasta cuándo te alcanza» dibuja las dos líneas (la punteada sube el día en que llegaría cada ingreso) y avisa si, aun llegando la plata, hay días en rojo mientras llega. En «Así sale el número» está el detalle de cada ingreso esperado. Cuando registras uno, sale del escenario y entra al número real.

**v39: aviso por ley, plan de deudas y Hoy con lo que tienes.**
- **Calculadora · «Por ley te llega X menos»:** en los meses de 2027 aparece debajo del neto lo que cambia frente a las reglas de 2026 con el mismo sueldo (salud, Fondo de Solidaridad, retención), con la ley de cada cambio, y avisa si más adelante en el año cambia otra vez (abril: reforma pensional).
- **Gestor · Plan para salir de deudas** (Cuentas → Deudas): cuánto más puedes poner al mes, estrategia avalancha (primero la más cara) o bola de nieve (primero la más pequeña), el pago mensual de cada tarjeta y qué deudas entran. Muestra cuándo quedas libre, cuánto ahorras en intereses, el orden en que se acaba cada deuda y la gráfica contra «solo cuotas». Se guarda y se sincroniza. Archivo nuevo: `gastos/plan-deudas.js`.
- **Hoy reparte solo la plata que ya tienes.** Los ingresos esperados (y los registrados con fecha futura) se muestran en «Por llegar», pero no cuentan hasta que llegan; cuando los registras, el presupuesto por día sube ese mismo día. Ya no hay límite por «lo que te deja tu sueldo»: para que una parte nunca se gaste, usa el **piso** en Ajustes.
- **Hoy · Hasta cuándo te alcanza:** proyección día por día hasta el pago con tu gasto de un día normal y cada pago en su fecha (fijos, tarjetas, lo programado). Te dice el día en que se acaba la plata si sigues igual, o con cuánto llegas.
- **Hoy · aviso de próximo sueldo:** si según la Calculadora tu próximo sueldo llega bastante menos que el anterior (como en enero de 2027), te avisa.

**Año 2027 (v38).** La calculadora ya trae las cifras oficiales y las reglas nuevas:
- Salario mínimo **$1.927.746** (Decreto 1985 de 2026), auxilio de transporte **$294.254** (Decreto 1986 de 2026) y UVT **$55.673** (Resolución DIAN 000045 de 2026).
- **Salud por rangos** desde el 1-ene-2027 (Ley 2646 de 2026, art. 25): 4 % hasta 3 salarios mínimos, 4,5 % hasta 4, 5,5 % hasta 10, 6 % hasta 20 y 6,5 % hasta 25; la tarifa se aplica a todo el IBC. Contratistas: 12,5 %, 13 %, 13,5 % y 14 %.
- **Retención en la fuente** con la tabla nueva (art. 53): empieza en 65 UVT con un tramo del 9 % y los demás tramos suman 2 o 3 UVT. La renta exenta del 25 % baja a 630 UVT al año y el tope de exentas + deducciones a 1.180 UVT. Las deducciones mensuales (vivienda, prepagada, dependientes) no cambian.
- **Renta (año gravable 2027, se declara en 2028):** el tope de ingresos baja a 1.040 UVT; tarjeta, compras y consignaciones siguen en 1.400 UVT y patrimonio en 4.500. Dependientes adicionales: 40 UVT cada uno.
- **Contratistas:** desde el 1-abr-2027 la empresa que te contrata te descuenta y paga los aportes (art. 161); el neto no cambia.
- Ya estaban programados: Fondo de Solidaridad nuevo desde el 1-abr-2027 y recargo dominical/festivo del 100 % desde el 1-jul-2027.
- El año siguiente aparece solo en el selector (en 2027 verás 2028 como «provisional» hasta cargar sus cifras). 2026 da exactamente lo mismo que antes.
- **Hoy en diciembre:** si la calculadora aún no publicó enero, usa el neto del mes anterior marcado como «estimado» en vez de quedarse sin sueldo. Abre la Calculadora en enero para afinarlo.
- La copia diaria en Drive ya se nombra con la fecha del celular (antes, después de las 7 p. m. quedaba con la de mañana).

**Nueva app: Hoy (v29).** Responde «¿cuánto puedo gastar hoy?» con lo que registras en Gastos y tu sueldo de la Calculadora:
- **Libre** = plata de tus cuentas del día a día (banco y efectivo; el ahorro no, salvo que lo marques) + ingresos esperados que llegan antes del pago − gastos fijos pendientes − lo que vence de tus tarjetas y lo que compras con ellas en el período − tu piso. Se reparte en los días que faltan para tu sueldo (último día hábil del mes, o el día que elijas). Si un día gastas más, los demás bajan un poco; si gastas menos, suben.
- **Se recalcula solo** con cualquier cambio en Gastos o en la Calculadora (en este u otro dispositivo), al abrirla y al pasar la medianoche. No guarda resultados: siempre parte de tus datos.
- **Mensajes que explican el número:** ayer te pasaste o te sobró, un fijo llegó más caro, un ingreso llegó distinto o atrasado, un ingreso extra, una compra con tarjeta (a cuotas cuenta la primera), plata que pasaste al ahorro, déficit con ideas de dónde recortar, gastos hormiga del período.
- **Así sale el número:** el desglose completo, renglón por renglón. **Por pagar / Por llegar / Ya pagado**, tu período en un gráfico y **¿Me alcanza?** (de contado o a cuotas, con intereses).
- **Gastos fijos** por subcategoría (cada mes, cada 2 meses…; fijos o variables con el promedio de tus últimos 3 pagos). Se reconocen solos cuando registras el pago cerca de su fecha (también por partes). Las **cuotas de tus deudas** se apartan solas. **Ingresos esperados** con día ± margen: solo se cuentan si toda la ventana cae antes del pago y dejan de contarse si se atrasan.
- **Propuestas:** si algo se repite en tus últimos meses (arriendo, una suscripción, el agua cada 2 meses, un ingreso de alguien), Hoy te pregunta con un toque si es fijo.
- La configuración vive en la clave `co_hoy`: viaja con el respaldo y la sincronización. La Calculadora le pasa tu neto mes a mes (con prima e intereses de cesantías) en `suite_calc_hoy`, que no se sincroniza porque cada dispositivo lo recalcula.

**Ajustes a Hoy (v31):**
- **No gastar más de lo que ganas (v32).** Hoy mira dos límites y usa el menor: *lo que hay* en tus cuentas (menos fijos, tarjetas y piso) y *lo que te deja tu sueldo* en el período (sueldo normal de la Calculadora + otros ingresos − fijos del período − lo que ya gastaste en el día a día). Lo que hay de más es tu colchón: no se reparte y, si sobra al final, crece. «Así sale el número» muestra los dos cálculos. Un mes con sueldo incompleto (por ejemplo, el de ingreso) no te deja en $0: se usa tu sueldo normal. Se puede apagar en Ajustes («Lo que no se reparte»).
- **Varios pagos en el período (v33):** para subcategorías donde registras varios cobros en días distintos (por ejemplo, todas las suscripciones en «Membresías»): se suman los gastos de sueldo a sueldo, cada uno una sola vez, y se estima con lo que sumaron tus últimos períodos. También se corrigió que un pago cercano al ciclo siguiente se sumara al ciclo actual.
- **«Lo pago con el sueldo»** en gastos fijos y cuotas de deudas (por ejemplo, el leasing): cae el día de pago y se aparta en el período que ese sueldo abre, no en el actual.
- **Un día normal** reemplaza a «Sueles gastar»: el promedio diario sin el 10 % de días más caros, para que un domicilio grande o una compra de una vez no lo inflen.
- **Cierre del período:** los primeros días de cada período te dice cuánto sobró (o cuánto salió del colchón) en el anterior.
- «Te queda hoy» sale en rojo cuando es negativo.

**Tu año en plata (v37):** resumen del año en historias, estilo Spotify, dentro de Gastos: cuánto gastaste y cuánto entró, tu categoría y subcategoría del año, el mes más caro, Debo/Necesito/Quiero, gastos hormiga, suscripciones, lo que te costó deber (intereses y abono a capital) y récords. La tarjeta aparece sola en el Resumen del 15 de noviembre al 31 de enero (en enero muestra el año que terminó); el resto del año se activa en «Personalizar el resumen». La última historia guarda o comparte una imagen 1080×1920; por defecto sin montos (solo porcentajes). Archivo nuevo: `gastos/anio.js`.

**Corte por día de la semana (v36):** el corte también puede ser «el último / penúltimo / antepenúltimo <día de la semana> del mes» (por ejemplo, el penúltimo viernes), con la opción de si lo trabajado ese mismo día entra en ese mes o en el siguiente. Debajo se muestra qué días entran en la nómina del mes que estás viendo.

**Día de corte de novedades (v35):** en Contrato, debajo de «Pagar recargos… mes vencido», puedes poner el día de corte de tu empresa. Con 20, la nómina de octubre trae lo del 21 de septiembre al 20 de octubre: el neto, la retención, la prima y las cesantías quedan con el devengado real de cada mes (probado contra el desprendible de octubre de CTG: 8.274.286 devengados, 128.000 de retención). «Comparar con mi desprendible» ya no sugiere el procedimiento 2 cuando te pagaron más: eso sube la retención por la base, no por el procedimiento.

## Novedades anteriores (auditoría de octubre de 2026)
**Fallos corregidos**
- *Importar respaldo* ya funciona: antes la confirmación volvía a abrir el selector de archivos sin terminar nunca.
- Dos avisos seguidos (por ejemplo, al pagar la tarjeta con más de lo que debes y desde una cuenta sin saldo) ya no se repiten sin fin.
- **Saldos:** cada cuenta guarda su saldo inicial y el saldo de hoy se calcula con los movimientos. La sincronización ya no puede descuadrarlos (antes, un gasto con fecha futura podía descontarse dos veces). Los datos viejos se convierten solos la primera vez que abres la app.
- **Sincronización:** lo que registras mientras sincroniza no se pierde; si otro dispositivo guardó al mismo tiempo, se vuelve a fusionar en vez de pisarlo; las copias diarias se ordenan por fecha antes de borrar las viejas; la copia base vive en IndexedDB y ya no ocupa el doble de espacio.
- **Intereses de cesantías:** se calculan por los días trabajados (antes daban el 12 % completo aunque entraras en septiembre).

**Normativa colombiana**
- **Contratistas:** la retención por defecto es la **tabla del art. 383** (para quien no tiene 2 o más trabajadores), con aportes y 25 % exento. El 10/11 % queda como opción.
- **Retención por servicios:** base de **2 UVT** (Decreto 572 de 2025, vigente otra vez desde el 1-jul-2026), con fechas.
- **Reforma pensional:** desde el **1-abr-2027** el Fondo de Solidaridad sube (1,5 % a 3 %) para quien no esté en el régimen de transición; hay una casilla para marcarlo (aparece al pasar a 2027).
- **Prima en junio y diciembre:** se resta la retención en la fuente estimada.
- **Cesantías:** base con el último salario si no cambió en los últimos 3 meses (art. 253 CST); en Renta cuentan el año en que se consignan (las de 2026 son ingreso de 2027).
- **Para tu contador:** 72 UVT por dependiente adicional (40 UVT desde 2027), 1 % de compras con factura electrónica (si la activas en el gestor) y aviso cuando las transferencias entre tus cuentas te hacen pasar el tope de consignaciones.
- Liquidación: el mínimo de 15 días aplica solo al contrato por obra o labor (opción nueva). El auxilio de transporte también cubre el de conectividad.

**Nuevo**
- **Pagos no salariales** (Contrato): tarjeta o bonos de alimentación y otros pagos que el contrato llama «no salariales». No cuentan para prima, cesantías ni vacaciones; pagan salud y pensión solo en lo que pase del 40 % (Ley 1393 de 2010); la alimentación no es ingreso tuyo hasta 41 UVT al mes si tu salario no pasa de 310 UVT (art. 387-1 ET). El Resumen separa lo que llega a tu cuenta de lo que va a la tarjeta.
- **Cambio de año:** cada año guarda su «cierre». En enero aparecen solos los intereses de cesantías del año anterior (calculados con tus datos de ese año; si escribes el valor real, manda ese), Renta suma las cesantías del año anterior con esos mismos datos y, si cobras mes vencido, lo variable de diciembre se paga en enero del año siguiente. Lo de un año nunca toca el enero de ese mismo año.
- **Aumento o ascenso:** en Contrato, «Registrar aumento o ascenso» con la fecha desde la que rige. Los meses anteriores conservan el salario de antes y el mes del cambio se paga por días.
- **Tarjetas:** al pagar, lo que es interés o cuota de manejo queda como gasto en «Costos financieros» y el resto baja la deuda. Avisos si una compra pasa el cupo o un gasto pasa el saldo.
- **Factura electrónica (opcional):** se activa en ⚙ Ajustes del gestor y agrega una casilla discreta al registrar gastos (no aparece con efectivo).
- **Resumen por bloques:** ⚙ Ajustes → «Personalizar el resumen» para mostrar, quitar u ordenar: ritmo de gasto (comparado con el mes anterior), tu colchón, tendencia, saldo del mes, uso del cupo, gastos hormiga, ingresos, gastos, categorías y debo/necesito/quiero.
- Selector de mes «‹ Octubre 2026 ▾ ›», el neto ya no sale dos veces y Renta muestra lo que falta en una lista corta.

**Ajustes tras revisar datos reales (v26):** la alerta verde ya no promete un «excelente colchón» cuando el colchón es bajo (usa el mismo cálculo del bloque «Tu colchón»); en Categorías, el mes en curso se compara con el anterior hasta el mismo día; la línea punteada del saldo solo sale si hay movimientos con fecha futura; la dona del cupo en 0 % ya no pinta un punto; los títulos que estaban en MAYÚSCULAS quedaron como el resto de la app. Los centavos se mantienen a propósito (hay deudas con centavos).

**Registro de movimientos (v26):** la pestaña Gastos muestra también las transferencias, los pagos de tarjeta, los avances (pasar cupo de una tarjeta a tu cuenta) y los ajustes de saldo, cada uno con una explicación de qué hizo y qué cuentas tocó; todos se pueden abrir para editarlos o borrarlos, y las transferencias aceptan una nota. El filtro «Transferencias» los muestra solos. Los avances cuentan como plata que entró (en Resumen e Ingresos). «Ver cuentas y flujo de caja» cuadra el saldo paso a paso: lo que tenías, lo que entró, lo que salió por gastos, pagos a tarjetas y ajustes.

**Compras con tarjeta de crédito (v27):** comprar con la tarjeta no toca tus cuentas, así que la compra queda registrada en su categoría como **pendiente** (no suma a Gastos). Cuando pagas la tarjeta, el pago **confirma** las compras pendientes, de la más vieja a la más nueva, y cada una cuenta como gasto en su categoría en el mes del pago: nada se cuenta dos veces. Lo que el pago cubre de avances o de deuda anterior a registrar la tarjeta no es gasto. Para la DIAN (Renta) las compras se siguen contando en la fecha en que las hiciste, que es lo que reporta el banco.

**Préstamos, devoluciones y deudas viejas (v28):** al registrar o editar un ingreso hay una casilla «No es un ingreso» (préstamo o compra de cartera, plata que te devuelven, nivelaciones) y en los gastos una casilla «No cuenta como gasto» (pagar una deuda vieja con plata de otro préstamo, ahorro que sale a otra parte). Lo marcado se sigue viendo en las listas y mueve el saldo, pero no infla ingresos, gastos, promedios ni gráficas; en «Ver cuentas y flujo de caja» aparece en su propia línea. Para la DIAN, los depósitos siguen contando en consignaciones (el banco los reporta igual) y lo marcado como «no gasto» no cuenta como compra.

**Limpieza:** las apps abiertas sueltas (`/gastos/`, `/calculadora/`) llevan a la suite; se quitaron el respaldo propio de la calculadora, `icon.png` (copia de `icons/icon-512.png`) y `_headers` (solo servía en Netlify). El color de arranque de la app instalada es el azul del ícono AURORA y la barra del celular sigue el tema que elijas.

**Sigue fuera (decidido):** incapacidades y licencias, descuentos de nómina, 4×1000, próximas cuotas de tarjeta y dólares.

**Para actualizar:** sube **todo el contenido** de la carpeta a GitHub (esta vez `suite-config.js` ya trae tu ID de cliente, así que no se pierde nada).

## 1. Qué hay en esta carpeta
- `index.html` — la app (calculadora + gestor + hoy). **Sube la carpeta completa**, no solo este archivo.
- `calculadora/`, `gastos/`, `hoy/` — las tres aplicaciones.
- `suite-*.js`, `suite-tema.css`, `sw.js`, `manifest.json`, `fonts/`, `icons/` — diseño, modo sin conexión, íconos.
- `suite-config.js` — configuración (opcional): aquí puedes pegar el **ID de cliente de Google** y tu **correo de contacto**.
- `suite-sync-core.js`, `suite-sync.js` — la sincronización con Google Drive.
- `suite-ui.js` — ventanas de aviso y confirmación propias.
- `suite-graficas.js` — todas las gráficas. `suite-mensajes.js` — lee los mensajes del banco. `suite-copias.js` — copias automáticas.
- `privacidad.html` — política de privacidad (tu correo aparece ahí si lo pones en `suite-config.js`).

## 2. Subir la versión nueva a GitHub
1. Descomprime el zip. Dentro hay una carpeta `mi-suite-financiera/`: lo que subes es **su contenido**, no la carpeta contenedora.
2. En tu repositorio `suite-financiera`: *Add file → Upload files* y arrastra todo el contenido (incluidas las carpetas `fonts/`, `icons/`, `calculadora/`, `gastos/` y la nueva `hoy/`). Si el navegador no deja arrastrar carpetas, súbelas una por una.
3. Escribe un mensaje (ej. «v47») y haz *Commit changes* a `main`.
4. Espera 1–2 minutos (pestaña *Actions* o *Settings → Pages* muestra el despliegue). Abre `https://andresamez1995.github.io/suite-financiera/`.
5. En la app ya instalada saldrá «Hay una versión nueva · Actualizar» (o menú ⋯ → *Buscar actualización*).
6. Limpieza opcional: subir archivos no borra los viejos. En GitHub puedes eliminar `icon.png` y `_headers` (ya no se usan; dejarlos no rompe nada).

Tus datos **no se tocan** al actualizar: la dirección es la misma.

## 3. Crear el acceso de Google (una sola vez, gratis)
1. Entra a **console.cloud.google.com** con la cuenta de Google que será la dueña del proyecto → selector de proyecto (arriba) → **Proyecto nuevo** → nombre `Mi Suite` → *Crear*.
2. **APIs y servicios → Biblioteca** → busca **Google Drive API** → *Habilitar*.
3. Menú ☰ → **Google Auth Platform** → *Comenzar*:
   - Nombre de la app: `Mi Suite Financiera`. Correo de asistencia: el tuyo.
   - Público: **Externo**. Correo de contacto: el tuyo. Acepta la política → *Crear*.
   - En **Branding** deja **vacíos** los campos «Página principal de la aplicación» y «Enlace a la política de privacidad». (GitHub no deja registrar `github.io` como dominio autorizado, y Google los exige en un dominio verificado. La política igual está en la app: `privacidad.html`.)
4. **Acceso a los datos** → *Agregar o quitar permisos* → busca `drive.appdata` → marca **`.../auth/drive.appdata`** («Ver, crear y borrar sus propios datos de configuración en tu Google Drive») → *Actualizar* → *Guardar*. Es el único permiso y Google lo clasifica como **no sensible**.
5. **Público** (Audience) → **Usuarios de prueba** → *Add users* → agrega **tu Gmail** (y el de cada persona que vaya a usarla; hasta 100). Deja el estado en **Pruebas**.
6. **Clientes** → *Crear cliente* → tipo **Aplicación web** → nombre `Mi Suite web`:
   - **Orígenes autorizados de JavaScript** → *Agregar URI*:  
     `https://andresamez1995.github.io`  
     **Exactamente así**: sin `/suite-financiera`, sin barra final, con `https`.
   - No pongas URI de redireccionamiento.
   - *Crear* y copia el **ID de cliente** (termina en `.apps.googleusercontent.com`). Es público, no es un secreto.
   - Los cambios de orígenes pueden tardar unos minutos en aplicarse (a veces más).

## 4. Poner el ID en la app
- **Más fácil (cada dispositivo):** menú ⋯ → *Sincronizar con Google Drive* → pega el ID → *Guardar*. Hay que hacerlo en cada celular/computador.
- **Una sola vez para todos:** en GitHub abre `suite-config.js` (lápiz ✏️), pega el ID en `googleClientId: '...'` (y tu correo en `contacto`), *Commit changes*. Así los demás dispositivos ya lo traen.

## 5. Conectar
1. Menú ⋯ → *Sincronizar con Google Drive* → lee el aviso → marca «Entiendo y acepto» → *Conectar con Google*.
2. En la ventana de Google elige tu cuenta. Saldrá **«Google no ha verificado esta app»**: es normal mientras el estado sea *Pruebas* y no haya dominio propio. Toca *Avanzado → Ir a Mi Suite Financiera (no seguro)* y acepta el permiso.
3. En el segundo dispositivo: abre la misma dirección, conecta con la **misma cuenta**. En un celular nuevo, la bienvenida ofrece «Traer mis datos con Google Drive».
4. Para comprobar: en drive.google.com → ⚙ *Configuración → Administrar aplicaciones* → la app aparece con «Datos ocultos de la aplicación».

## 6. Cómo funciona
- Los datos de **cada persona** se guardan en la carpeta **oculta de la app en su propio Drive** (`suite-datos.json` y copias automáticas de los últimos 7 días). Quien publica la app no tiene servidor ni acceso.
- Se sincroniza al abrir, a los pocos segundos de cada cambio y cada ~30 segundos con la app abierta. **No es instantáneo.**
- El permiso de Google dura ~1 hora. El siguiente toque en la app lo renueva; si no, aparece «Reconectar». En modo *Pruebas*, Google puede volver a pedir permiso cada ~7 días. Sin internet todo sigue funcionando y se pone al día al volver.
- Si dos dispositivos cambian a la vez, se **combinan registro por registro** (los saldos suman los movimientos de ambos). Si uno borra algo que el otro editó, **se conserva lo editado**. Antes de combinar con conflictos se guarda una copia en Drive.
- Con un formulario abierto, los cambios entrantes esperan a que lo cierres.
- Si borras tu copia de Drive, los demás dispositivos se desconectan solos y conservan sus datos.
- «Restaurar» una copia automática lleva **todos** tus dispositivos a ese punto.

## 7. Problemas comunes
- **`origin_mismatch`**: el origen no coincide exactamente (revisa `https://andresamez1995.github.io`, sin ruta ni barra final) o aún no se aplicó; espera unos minutos.
- **`access_denied` / «no completó el proceso de verificación»**: esa cuenta no está en *Usuarios de prueba* (paso 3.5).
- **Error 403 al guardar en Drive / `accessNotConfigured`**: falta habilitar Google Drive API (paso 3.2).
- **No se abre la ventana de Google**: permite ventanas emergentes para el sitio y vuelve a tocar *Conectar*.
- **«Reconectar» cada hora**: es normal con este tipo de acceso; un toque en la app lo renueva.

## 8. Dominio propio (opcional, más adelante)
Con `github.io` no se puede verificar la marca en Google (nombre y logo en la pantalla de permisos): por eso aparece la advertencia de «app no verificada». Si algún día la compartes con muchas personas, un dominio propio la quita. Para ti y unas pocas personas de confianza no hace falta.

## 9. Antes de dar la app a otras personas
Revisa `privacidad.html` y el aviso del panel con alguien que sepa de protección de datos (Ley 1581 de 2012). El texto es una base razonable, **no asesoría legal**.
