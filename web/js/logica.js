/* logica.js · cálculo del préstamo y reglas del precheck. Sin pantalla (sin DOM): se prueba con Node.
 * Funciona igual en el navegador (doble clic en index.html) y en las pruebas. */
(function(root){
  'use strict';

  /* Sistema francés: cuota constante */
  function calc(C, tin, n){
    var i=tin/1200, f=Math.pow(1+i,n);
    var c=Math.round(C*i*f/(f-1)*100)/100, tot=Math.round(c*n*100)/100;
    return {c:c, tot:tot, int:Math.round((tot-C)*100)/100, tae:(Math.pow(1+i,12)-1)*100, dem:tin+2};
  }

  /* Cuadro de amortización (sistema francés), en céntimos para no arrastrar decimales.
     Cada fila: {mes, cuota, interes, capital, pendiente}. La cuota es siempre la misma:
     el redondeo de céntimos se ajusta en los intereses del último mes, así la suma de
     cuotas es exactamente el total de calc() y la suma de intereses, sus intereses. */
  function cuadro(C, tin, n){
    var i=tin/1200, c=Math.round(calc(C,tin,n).c*100), pend=Math.round(C*100), filas=[];
    for(var m=1;m<=n;m++){
      var it=(m<n) ? Math.round(pend*i) : c-pend, cap=c-it;
      pend-=cap;
      filas.push({mes:m, cuota:c/100, interes:it/100, capital:cap/100, pendiente:pend/100});
    }
    return filas;
  }

  /* Precheck: cada término pasa por pendiente → entendido → confirmado */
  function nuevoEstado(ids){ var st={}; ids.forEach(function(id){ st[id]='pendiente'; }); return st; }
  function entender(st, id){ st[id]='entendido'; return st; }
  function confirmar(st, id){
    if(st[id]!=='entendido') throw new Error('Primero hay que confirmar que se ha entendido: '+id);
    st[id]='confirmado'; return st;
  }
  function volver(st, id){ st[id]='pendiente'; return st; }
  /* Regla de firma: solo si TODOS los términos están confirmados */
  function puedeFirmar(st, ids){
    return ids.length>0 && ids.every(function(id){ return st[id]==='confirmado'; });
  }

  /* Una confirmación vale solo para la frase exacta que se aceptó (con sus cifras).
     firmas: {id: frase aceptada}; actuales: {id: frase de ahora}. Si la persona cambia el importe
     o el plazo, los términos cuya frase ha cambiado vuelven a pendiente. Devuelve sus ids. */
  function revalidar(st, firmas, actuales){
    var cambiados=[];
    Object.keys(st).forEach(function(id){
      if(st[id]==='confirmado' && firmas[id]!==actuales[id]){ st[id]='pendiente'; delete firmas[id]; cambiados.push(id); }
    });
    return cambiados;
  }

  /* De cada 100 € que se devuelven, cuántos son intereses (enteros que suman 100) */
  function repartoCada100(tot, int){ var i=Math.round(int/tot*100); return {intereses:i, capital:100-i}; }

  var L={cuadro:cuadro, repartoCada100:repartoCada100, revalidar:revalidar, calc:calc, nuevoEstado:nuevoEstado, entender:entender, confirmar:confirmar, volver:volver, puedeFirmar:puedeFirmar};
  if(typeof module!=='undefined' && module.exports) module.exports=L;
  else { root.PA=root.PA||{}; root.PA.logica=L; }
})(typeof window!=='undefined' ? window : this);
