/* documentos.js · los dos documentos que recibe la persona al terminar:
 *   PA.docContrato()  contrato de préstamo completo (texto legal de DEMOSTRACIÓN, con cuadro de amortización)
 *   PA.docResumen()   versión compacta en lenguaje claro, de una página
 * Cada uno devuelve una página HTML completa e independiente (sin archivos externos), para
 * abrirla en otra pestaña, imprimirla o guardarla en PDF. Se generan con las cifras de la sesión.
 * NO es un contrato real: entidad ficticia, sin datos personales y sin valor legal.
 */
(function(){
  'use strict';
  var PA=window.PA, S=PA.S, eur=PA.eur, pct=PA.pct, grp=PA.grp;

  function hoy(){ return new Date().toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'}); }
  function anios(n){ return n%12===0 ? ' ('+(n/12)+(n/12===1?' año':' años')+')' : ''; }
  /* Número de contrato de demo: estable durante la sesión */
  function numero(){ if(!S.docNum) S.docNum='DEMO-'+new Date().getFullYear()+'-'+String(Math.floor(100000+Math.random()*900000)); return S.docNum; }
  PA.docNumero = numero;

  var CSS=''
    +':root{color-scheme:light}'
    +'*{box-sizing:border-box}'
    +'body{margin:0;background:#fafafa;color:#212121;font:18px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'
    +'.hoja{max-width:46rem;margin:0 auto;padding:32px 24px 64px;background:#fff}'
    +'.aviso{margin:0 0 24px;padding:12px 16px;border:1px solid #8a8a8a;border-radius:12px;background:#fff8e1;font-size:16px}'
    +'.aviso strong{font-weight:600}'
    +'h1{font-size:28px;line-height:1.2;font-weight:600;margin:0 0 8px}'
    +'h2{font-size:21px;line-height:1.3;font-weight:600;margin:32px 0 8px}'
    +'h3{font-size:18px;font-weight:600;margin:20px 0 4px}'
    +'p{margin:0 0 12px}'
    +'.meta{color:#5c5c5c;margin:0 0 24px}'
    +'dl{margin:0 0 16px;border-top:1px solid #e0e0e0}'
    +'dl div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;padding:10px 0;border-bottom:1px solid #e0e0e0}'
    +'dt{color:#5c5c5c}dd{margin:0;font-weight:600;font-variant-numeric:tabular-nums}'
    +'table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}'
    +'caption{text-align:left;color:#5c5c5c;padding:0 0 8px}'
    +'th,td{padding:6px 8px;border-bottom:1px solid #e0e0e0;text-align:right}'
    +'th:first-child,td:first-child{text-align:left}'
    +'thead th{font-weight:600;border-bottom:1px solid #8a8a8a}'
    +'tfoot td{font-weight:600;border-top:1px solid #8a8a8a}'
    +'ol,ul{margin:0 0 12px;padding-left:1.4em}li{margin:0 0 6px}'
    +'.firma{margin:32px 0 0;padding:16px;border:1px solid #e0e0e0;border-radius:12px}'
    +'.dato{font-size:24px;font-weight:600;font-variant-numeric:tabular-nums;display:block}'
    +'.bloque{border:1px solid #e0e0e0;border-radius:12px;padding:16px 20px;margin:0 0 12px}'
    +'.bloque .k{color:#5c5c5c;display:block}'
    +'.acciones{margin:0 0 24px}'
    +'button{font:inherit;font-weight:500;min-height:48px;padding:0 24px;border-radius:999px;border:1px solid #8a8a8a;background:#fff;color:#212121;cursor:pointer}'
    +'button:focus-visible{outline:3px solid #003b8e;outline-offset:2px}'
    +'@media print{body{background:#fff;font-size:11pt}.hoja{padding:0;max-width:none}.acciones{display:none}'
    +'  h2{break-after:avoid}table{font-size:9pt}tr{break-inside:avoid}.aviso{background:none}}';

  function pagina(titulo, cuerpo){
    return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">'
      +'<meta name="viewport" content="width=device-width, initial-scale=1">'
      +'<title>'+titulo+'</title><style>'+CSS+'</style></head><body><main class="hoja">'
      +'<p class="aviso" role="note"><strong>Documento de demostración.</strong> Banco Ejemplo es una entidad ficticia, los datos son inventados y este documento no tiene valor legal.</p>'
      +'<p class="acciones"><button type="button" onclick="window.print()">Imprimir o guardar en PDF</button></p>'
      +cuerpo+'</main></body></html>';
  }

  function fila(k, v){ return '<div><dt>'+k+'</dt><dd>'+v+'</dd></div>'; }

  /* ---------- contrato completo ---------- */
  PA.docContrato = function(){
    var k=PA.calc(), P=S.prod, f=PA.logica.cuadro(S.imp, P.tin, k.n), fecha=hoy();
    var filas=f.map(function(x){
      return '<tr><td>'+x.mes+'</td><td>'+eur(x.cuota)+' €</td><td>'+eur(x.interes)+' €</td><td>'+eur(x.capital)+' €</td><td>'+eur(x.pendiente)+' €</td></tr>';
    }).join('');
    var registro=S.log.length
      ? '<ol>'+S.log.map(function(e){ return '<li>'+PA.termName(e.t)+': '+(e.tipo==='comprension'?'comprensión':'acuerdo')+', respuesta «'+e.r+'», '+e.e+' explicaciones adicionales, a las '+e.h+'.</li>'; }).join('')+'</ol>'
      : '<p>No hay registro en esta sesión (se llegó con un enlace desde otro dispositivo).</p>';

    var c=''
      +'<h1>Contrato de '+P.n.toLowerCase()+'</h1>'
      +'<p class="meta">Contrato n.º '+numero()+' · Celebrado a distancia el '+fecha+'</p>'

      +'<h2>Partes</h2>'
      +'<p><strong>El Prestamista:</strong> Banco Ejemplo, S.A. (entidad ficticia de demostración), en adelante «el Banco».</p>'
      +'<p><strong>El Prestatario:</strong> la persona titular de la solicitud, identificada en el proceso de contratación a distancia. En esta demostración no se recoge ningún dato personal.</p>'

      +'<h2>Condiciones financieras</h2>'
      +'<dl>'
      +fila('Importe del préstamo', eur(S.imp)+' €')
      +fila('Tipo de interés nominal anual (TIN), fijo', pct(P.tin)+' %')
      +fila('Tasa Anual Equivalente (TAE)', pct(k.tae)+' %')
      +fila('Plazo', k.n+' meses'+anios(k.n))
      +fila('Cuota mensual', eur(k.c)+' €')
      +fila('Número de cuotas', String(k.n))
      +fila('Intereses totales', eur(k.int)+' €')
      +fila('Importe total adeudado', eur(k.tot)+' €')
      +fila('Comisión de apertura', '0 €')
      +fila('Comisión por reembolso anticipado', '0 €')
      +fila('Interés de demora', pct(k.dem)+' % anual')
      +'</dl>'

      +'<h2>Cláusulas</h2>'
      +'<h3>Primera. Objeto</h3>'
      +'<p>El Banco concede al Prestatario un préstamo de '+eur(S.imp)+' euros ('+P.d.toLowerCase()+'), que el Prestatario acepta y se obliga a devolver con sus intereses en los términos de este contrato.</p>'
      +'<h3>Segunda. Entrega del capital</h3>'
      +'<p>El Banco abonará el importe del préstamo en la cuenta designada por el Prestatario en un plazo máximo de dos días hábiles desde la firma.</p>'
      +'<h3>Tercera. Amortización</h3>'
      +'<p>El Prestatario abonará cuotas mensuales constantes de '+eur(k.c)+' euros. El préstamo se amortizará en '+k.n+' cuotas mensuales, según el sistema de amortización francés, conforme al cuadro del Anexo I. La primera cuota vence un mes después de la entrega del capital.</p>'
      +'<h3>Cuarta. Intereses</h3>'
      +'<p>El capital pendiente devengará un tipo de interés nominal fijo del '+pct(P.tin)+' % anual durante toda la vida del préstamo, liquidable mensualmente junto con cada cuota. El importe total adeudado, con los intereses, es de '+eur(k.tot)+' euros.</p>'
      +'<h3>Quinta. Tasa Anual Equivalente</h3>'
      +'<p>La Tasa Anual Equivalente (TAE) es del '+pct(k.tae)+' %. Se calcula conforme a la normativa de crédito al consumo, suponiendo que el contrato estará vigente durante el plazo pactado y que ambas partes cumplirán sus obligaciones.</p>'
      +'<h3>Sexta. Interés de demora</h3>'
      +'<p>Si no se paga una cuota a su vencimiento, se devengará un interés de demora del '+pct(k.dem)+' % anual sobre la cantidad vencida y no pagada, desde el día siguiente al vencimiento hasta su pago. El impago puede suponer la comunicación de la deuda a sistemas de información crediticia, con aviso previo al Prestatario.</p>'
      +'<h3>Séptima. Reembolso anticipado</h3>'
      +'<p>El Prestatario podrá reembolsar total o parcialmente el préstamo antes del vencimiento, en cualquier momento. En este contrato no se cobra comisión por ello. El reembolso reducirá los intereses y los costes correspondientes al tiempo que quede por transcurrir.</p>'
      +'<h3>Octava. Derecho de desistimiento</h3>'
      +'<p>El Prestatario podrá desistir del contrato en el plazo de 14 días naturales desde su firma, sin indicar los motivos y sin penalización. Para ello, pulsará «Desistir del préstamo» en la web del Banco o lo comunicará por cualquier otro medio que deje constancia y devolverá el capital recibido con los intereses devengados desde su entrega, en un plazo máximo de 30 días naturales.</p>'
      +'<h3>Novena. Información durante el contrato</h3>'
      +'<p>El Prestatario tiene derecho a recibir gratuitamente, en cualquier momento, el cuadro de amortización actualizado. El Banco facilitará este contrato y su resumen en formatos accesibles cuando el Prestatario lo solicite.</p>'
      +'<h3>Décima. Reclamaciones</h3>'
      +'<p>El Prestatario puede presentar reclamaciones ante el Servicio de Atención al Cliente del Banco. Si no recibe respuesta en el plazo legal o no está conforme con ella, puede acudir al Servicio de Reclamaciones del Banco de España.</p>'
      +'<h3>Undécima. Ley aplicable</h3>'
      +'<p>Este contrato se rige por la legislación española y, en particular, por la Ley 16/2011, de 24 de junio, de contratos de crédito al consumo, y por la normativa que incorpore la Directiva (UE) 2023/2225.</p>'
      +'<h3>Duodécima. Información previa</h3>'
      +'<p>Antes de firmar, el Prestatario ha recibido la Información normalizada europea sobre el crédito al consumo de la oferta n.º '+numero()+', con las mismas condiciones de este contrato.</p>'
      +'<h3>Decimotercera. Firma electrónica</h3>'
      +'<p>Las partes aceptan la firma de este contrato por medios electrónicos mediante un código de un solo uso enviado al Prestatario. Antes de firmar, el Prestatario ha confirmado uno a uno los términos principales, como consta en el Anexo II.</p>'

      +'<div class="firma"><p><strong>Firmado electrónicamente</strong> por el Prestatario el '+fecha+' con código de un solo uso (simulado).</p>'
      +'<p style="margin:0">Por el Banco: Banco Ejemplo, S.A. (firma de demostración). Supervisado por el Banco de España, C/ Alcalá, 48, 28014 Madrid.</p></div>'

      +'<h2>Anexo I. Cuadro de amortización</h2>'
      +'<table><caption>'+k.n+' cuotas mensuales de '+eur(k.c)+' €. Importes en euros.</caption>'
      +'<thead><tr><th scope="col">Mes</th><th scope="col">Cuota</th><th scope="col">Intereses</th><th scope="col">Capital</th><th scope="col">Pendiente</th></tr></thead>'
      +'<tbody>'+filas+'</tbody>'
      +'<tfoot><tr><td>Total</td><td>'+eur(k.tot)+' €</td><td>'+eur(k.int)+' €</td><td>'+eur(S.imp)+' €</td><td></td></tr></tfoot></table>'

      +'<h2>Anexo II. Registro del proceso de comprensión</h2>'
      +'<p>Solo se registra el proceso, sin datos de salud ni preferencias de accesibilidad.</p>'
      +registro;
    return pagina('Contrato de '+P.n.toLowerCase()+' · '+numero(), c);
  };

  /* ---------- resumen claro (versión compacta) ---------- */
  PA.docResumen = function(){
    var k=PA.calc(), P=S.prod;
    function b(t, v, s){ return '<div class="bloque"><span class="k">'+t+'</span><span class="dato">'+v+'</span>'+(s?'<span>'+s+'</span>':'')+'</div>'; }
    var c=''
      +'<h1>Tu préstamo, en claro</h1>'
      +'<p class="meta">'+P.n+' · Contrato n.º '+numero()+' · '+hoy()+'</p>'
      +'<p>Este resumen te ayuda a entender tu contrato. <strong>El documento que vale legalmente es el contrato completo.</strong></p>'
      +b('Recibes', eur(S.imp)+' €', 'En tu cuenta, en dos días hábiles como mucho.')
      +b('Pagas cada mes', eur(k.c)+' €', 'Siempre la misma cantidad, durante '+k.n+' meses'+anios(k.n)+'.')
      +b('En total devuelves', eur(k.tot)+' €', 'Los '+eur(S.imp)+' € que te prestan, más '+eur(k.int)+' € de intereses. Los intereses son lo que te cuesta el préstamo.')
      +b('TAE', pct(k.tae)+' %', 'Sirve para comparar este préstamo con otros.')
      +'<h2>Lo que puedes hacer</h2>'
      +'<ul>'
      +'<li><strong>Echarte atrás durante 14 días</strong> desde la firma, sin dar explicaciones. Devuelves el dinero y los intereses de esos días.</li>'
      +'<li><strong>Devolver antes de tiempo</strong> todo o una parte, sin comisión. Pagarás menos intereses.</li>'
      +'<li><strong>Pedir gratis</strong> el cuadro de pagos actualizado o el contrato en otro formato.</li>'
      +'</ul>'
      +'<h2>Si te retrasas</h2>'
      +'<p>Se cobra un interés extra del '+pct(k.dem)+' % anual, solo sobre lo que debes. Cuanto antes pagues, menos pagas de más.</p>'
      +'<h2>Si no estás de acuerdo</h2>'
      +'<p>Reclama al Servicio de Atención al Cliente del banco. Si no te responden o no te convence la respuesta, puedes ir al Banco de España.</p>';
    return pagina('Resumen claro de tu préstamo · '+numero(), c);
  };

  /* Intereses de un día (para el desistimiento): capital × TIN / 365 */
  PA.interesDia = function(){ return Math.round(S.imp*S.prod.tin/100/365*100)/100; };

  /* ---------- Información normalizada europea (INE / SECCI) ----------
     Sigue los apartados del Anexo II de la Ley 16/2011. Se entrega ANTES de firmar (art. 10). */
  PA.docINE = function(){
    var k=PA.calc(), P=S.prod;
    var c=''
      +'<h1>Información normalizada europea sobre el crédito al consumo</h1>'
      +'<p class="meta">'+P.n+' · Oferta n.º '+numero()+' · '+hoy()+'</p>'
      +'<p>Esta información te la damos <strong>antes de firmar</strong>, para que puedas comparar con otras ofertas. Las condiciones son las de tu solicitud y nos comprometemos a mantenerlas durante 14 días.</p>'

      +'<h2>1. Identidad y datos de contacto del prestamista</h2>'
      +'<dl>'+fila('Prestamista','Banco Ejemplo, S.A. (entidad ficticia)')+fila('Dirección','Calle Ejemplo, 1, 08000 Barcelona (ficticia)')
      +fila('Teléfono','900 000 000 (ficticio)')+fila('Web','banco-ejemplo.example (ficticia)')+'</dl>'

      +'<h2>2. Características principales del crédito</h2>'
      +'<dl>'
      +fila('Tipo de crédito', P.n+', a tipo fijo')
      +fila('Importe total del crédito', eur(S.imp)+' €')
      +fila('Condiciones de disposición', 'Se abona en tu cuenta en dos días hábiles como mucho desde la firma')
      +fila('Duración del contrato', k.n+' meses'+anios(k.n))
      +fila('Pagos', k.n+' cuotas mensuales de '+eur(k.c)+' €. Cada cuota paga primero los intereses y el resto, el capital')
      +fila('Importe total que deberás pagar', eur(k.tot)+' € ('+eur(S.imp)+' € de capital y '+eur(k.int)+' € de intereses)')
      +fila('Garantías', 'Ninguna')
      +'</dl>'

      +'<h2>3. Costes del crédito</h2>'
      +'<dl>'
      +fila('Tipo deudor (TIN)', pct(P.tin)+' % fijo')
      +fila('Tasa Anual Equivalente (TAE)', pct(k.tae)+' %')
      +fila('Comisión de apertura', '0 €')
      +fila('Seguros u otros servicios obligatorios', 'Ninguno')
      +fila('Interés por pago atrasado', pct(k.dem)+' % anual sobre la cantidad vencida')
      +'</dl>'
      +'<p><strong>Ejemplo representativo:</strong> para un préstamo de '+eur(S.imp)+' € a '+k.n+' meses, con un TIN fijo del '+pct(P.tin)+' %, pagarías '+k.n+' cuotas de '+eur(k.c)+' €. El importe total adeudado sería '+eur(k.tot)+' € y la TAE, el '+pct(k.tae)+' %.</p>'
      +'<p>La TAE es el coste total del crédito expresado en porcentaje anual. Sirve para comparar ofertas. No pagar puede tener consecuencias graves: intereses de demora, comunicación a ficheros de solvencia y, en último término, reclamación judicial.</p>'

      +'<h2>4. Otros aspectos jurídicos importantes</h2>'
      +'<dl>'
      +fila('Derecho de desistimiento', 'Sí. 14 días naturales desde la firma, sin dar motivos')
      +fila('Reembolso anticipado', 'Sí, total o parcial, en cualquier momento y sin comisión')
      +fila('Consulta de bases de datos', 'Si se deniega el crédito por una consulta a un fichero de solvencia, te lo diremos gratis y al momento')
      +fila('Borrador del contrato', 'Tienes derecho a pedir gratis una copia del borrador del contrato')
      +fila('Validez de esta información', '14 días naturales desde hoy')
      +'</dl>'

      +'<h2>5. Información adicional: contratación a distancia</h2>'
      +'<dl>'
      +fila('Supervisor', 'Banco de España, C/ Alcalá, 48, 28014 Madrid')
      +fila('Ejercicio del desistimiento', 'Desde la propia web, con el botón «Desistir del préstamo», o por cualquier medio que deje constancia. Devuelves el capital y los intereses de los días que lo hayas tenido ('+eur(PA.interesDia())+' € por día), en 30 días como máximo')
      +fila('Ley aplicable', 'Legislación española. Tribunales del domicilio del consumidor')
      +fila('Idioma', 'Español')
      +fila('Reclamaciones', 'Servicio de Atención al Cliente del banco y, después, Servicio de Reclamaciones del Banco de España')
      +'</dl>';
    return pagina('Información normalizada europea · '+numero(), c);
  };

  /* Enlaces a los documentos (blob: no sale nada del navegador). Se liberan los anteriores. */
  var urls=[];
  PA.enlazarDocs = function(){
    urls.forEach(function(u){ URL.revokeObjectURL(u); }); urls=[];
    [['docC',PA.docContrato],['docR',PA.docResumen],['docI',PA.docINE]].forEach(function(d){
      if(!PA.$(d[0])) return;   // solo se genera el documento que tiene enlace en la pantalla
      d=[d[0],d[1]()];
      var a=PA.$(d[0]); if(!a) return;
      var u=URL.createObjectURL(new Blob([d[1]],{type:'text/html;charset=utf-8'}));
      urls.push(u); a.href=u;
    });
  };
})();
