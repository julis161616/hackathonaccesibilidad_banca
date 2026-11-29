/* terminos.js · términos legales del precheck con doble confirmación.
 * Cada término tiene:
 *   cl   texto del contrato
 *   alt  explicación alternativa escrita a mano, con ejemplo en euros (no generada)
 *   ac   frase de acuerdo con la cifra exacta
 *   dicho  lo que dice la voz al pulsar Confirmo ("Confirmado: " + dicho), con "euros" y "por ciento" en letra
 * Por defecto se agrupan en 3 confirmaciones (lo que pagas, si te retrasas, tus derechos):
 * 7 términos con doble confirmación eran 14 pulsaciones y cansaban. Con S.detalle (la persona
 * pulsa «Prefiero verlo término a término») salen los 7 por separado.
 * El contrato completo (documentos.js) tiene siempre las 7 cláusulas: solo cambia cómo se confirman.
 */
(function(){
  'use strict';
  var PA = window.PA, eur = PA.eur, pct = PA.pct;

  PA.terms = function(modo){
    var S=PA.S, k=PA.calc(), P=S.prod;
    var anios=(k.n%12===0) ? (' (' + (k.n/12) + (k.n/12===1?' año':' años') + ')') : '';
    var T = {
      cuota:{id:'cuota', nombre:'Cuota mensual',
        cl:'El Prestatario abonará cuotas mensuales constantes de '+eur(k.c)+' euros.',
        alt:'Cada mes el banco te cobrará '+eur(k.c)+' euros de tu cuenta. Siempre es la misma cantidad.',
        ac:'Confirmas que pagarás '+eur(k.c)+' € al mes.',
        dicho:'pagarás '+eur(k.c)+' euros al mes.'},
      ncuotas:{id:'ncuotas', nombre:'Número de cuotas',
        cl:'El préstamo se amortizará en '+k.n+' cuotas mensuales.',
        alt:'Pagarás durante '+k.n+' meses'+anios+'. Una cuota cada mes.',
        ac:'Confirmas que pagarás '+k.n+' cuotas, una cada mes.',
        dicho:'pagarás '+k.n+' cuotas, una cada mes.'},
      total:{id:'total', nombre:'Coste total',
        cl:'El importe total adeudado, con los intereses, es de '+eur(k.tot)+' euros.',
        alt:'Pides '+eur(S.imp)+' € y devolverás '+eur(k.tot)+' €. La diferencia, '+eur(k.int)+' €, son los intereses.',
        ac:'Confirmas que devolverás '+eur(k.tot)+' € en total.',
        dicho:'devolverás '+eur(k.tot)+' euros en total.'},
      tae:{id:'tae', nombre:'TAE',
        cl:'La Tasa Anual Equivalente (TAE) es del '+pct(k.tae)+' %, con un tipo de interés nominal fijo del '+pct(P.tin)+' %.',
        alt:'La TAE es lo que cuesta el préstamo en un año, en porcentaje. Sirve para comparar con otros préstamos. Aquí es el '+pct(k.tae)+' %.',
        ac:'Confirmas una TAE del '+pct(k.tae)+' %.',
        dicho:'la TAE es del '+pct(k.tae)+' por ciento.'},
      demora:{id:'demora', nombre:'Interés de demora',
        cl:'Si no se paga una cuota a su vencimiento, se devengará un interés de demora del '+pct(k.dem)+' % anual sobre la cantidad vencida y no pagada.',
        alt:'Si te retrasas con una cuota, pagas un interés extra solo por lo que debes. Cuanto antes pagues, menos pagas de más.',
        ac:'Confirmas que, si te retrasas, se aplica un interés extra del '+pct(k.dem)+' % anual sobre lo que debes.',
        dicho:'si te retrasas, pagarás un interés extra del '+pct(k.dem)+' por ciento anual sobre lo que debes.'},
      desist:{id:'desist', nombre:'Derecho de desistimiento',
        cl:'El Prestatario podrá desistir del contrato en el plazo de 14 días naturales desde su firma, sin indicar los motivos.',
        alt:'Después de firmar tienes 14 días para arrepentirte y deshacer el préstamo, sin dar explicaciones.',
        ac:'Confirmas que puedes echarte atrás durante 14 días.',
        dicho:'puedes echarte atrás durante 14 días.'},
      reemb:{id:'reemb', nombre:'Reembolso anticipado',
        cl:'El Prestatario podrá reembolsar total o parcialmente el préstamo antes del vencimiento. En este ejemplo, sin comisión.',
        alt:'Si un día tienes dinero de sobra, puedes devolver todo el préstamo o una parte antes de tiempo, y pagarás menos intereses.',
        ac:'Confirmas que puedes devolver el préstamo antes de tiempo.',
        dicho:'puedes devolver el préstamo antes de tiempo.'}
    };
    var detalle=(modo===undefined) ? S.detalle : modo;
    if(detalle) return [T.cuota,T.ncuotas,T.total,T.tae,T.demora,T.desist,T.reemb];
    return [
      {id:'pagas', nombre:'Lo que pagas',
       cl:T.cuota.cl+' '+T.ncuotas.cl+' '+T.total.cl+' '+T.tae.cl,
       alt:'Cada mes el banco te cobrará '+eur(k.c)+' euros, durante '+k.n+' meses'+anios+'. Siempre la misma cantidad. '
         +'Al final habrás devuelto '+eur(k.tot)+' €: los '+eur(S.imp)+' € que te prestan y '+eur(k.int)+' € de intereses. '
         +'La TAE, del '+pct(k.tae)+' %, sirve para comparar con otros préstamos.',
       ac:'Confirmas que pagarás '+eur(k.c)+' € al mes durante '+k.n+' meses, '+eur(k.tot)+' € en total.',
       dicho:'pagarás '+eur(k.c)+' euros al mes durante '+k.n+' meses, '+eur(k.tot)+' euros en total.'},
      {id:'demora', nombre:'Si te retrasas', cl:T.demora.cl, alt:T.demora.alt, ac:T.demora.ac, dicho:T.demora.dicho},
      {id:'derechos', nombre:'Tus derechos',
       cl:T.desist.cl+' '+T.reemb.cl,
       alt:'Después de firmar tienes 14 días para arrepentirte, sin dar explicaciones. '
         +'Y si un día tienes dinero de sobra, puedes devolver todo o una parte antes de tiempo, sin comisión, y pagarás menos intereses.',
       ac:'Confirmas que puedes echarte atrás durante 14 días y devolver el préstamo antes de tiempo, sin comisión.',
       dicho:'puedes echarte atrás durante 14 días y devolver el préstamo antes de tiempo, sin comisión.'}
    ];
  };

  /* Nombre de un término en cualquiera de los dos modos (el registro puede tener de los dos). */
  PA.termName = function(id){
    if(id==='desistimiento') return 'Desistimiento';
    var L=PA.terms(false).concat(PA.terms(true));
    for(var i=0;i<L.length;i++) if(L[i].id===id) return L[i].nombre;
    return id;
  };
})();
