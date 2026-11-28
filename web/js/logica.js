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

  /* De cada 100 € que se devuelven, cuántos son intereses (enteros que suman 100) */
  function repartoCada100(tot, int){ var i=Math.round(int/tot*100); return {intereses:i, capital:100-i}; }

  var L={repartoCada100:repartoCada100, calc:calc, nuevoEstado:nuevoEstado, entender:entender, confirmar:confirmar, volver:volver, puedeFirmar:puedeFirmar};
  if(typeof module!=='undefined' && module.exports) module.exports=L;
  else { root.PA=root.PA||{}; root.PA.logica=L; }
})(typeof window!=='undefined' ? window : this);
