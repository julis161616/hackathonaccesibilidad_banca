/* core.js · datos, estado y cálculo. Todo ficticio, sin datos personales. */
(function(){
  'use strict';
  var PA = window.PA = {};

  PA.PRODS = [
    {id:'personal', n:'Préstamo personal',     d:'Para lo que necesites',           tin:7},
    {id:'coche',    n:'Préstamo para coche',   d:'Para comprar o adaptar un coche', tin:6},
    {id:'reforma',  n:'Préstamo para reforma', d:'Para obras en tu casa',           tin:6.5}
  ];
  PA.PLAZOS = [24,36,48,60,72];

  PA.$ = function(id){ return document.getElementById(id); };
  PA.desktop = function(){ return window.matchMedia('(min-width:768px)').matches; };

  /* Formato español: 8.000 €  ·  191,57 €  ·  7,23 % */
  PA.grp = function(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.'); };
  PA.eur = function(n){
    var s=(Math.round(n*100)/100).toFixed(2).split('.');
    return s[1]==='00' ? PA.grp(s[0]) : PA.grp(s[0])+','+s[1];
  };
  PA.pct = function(x){ return x.toFixed(2).replace('.',','); };

  /* Estado de la sesión (en memoria; no se guarda nada de la persona) */
  PA.S = {
    perfil:'estandar', large:false, voice:false, demo:false,
    prod:PA.PRODS[0], imp:8000, plazo:48,
    step:'pref', ti:0, phase:'q',
    st:{}, expl:{}, rep:{}, shown:{}, log:[],
    t0:null, secs:null, fromMobile:false,
    jump:'482913', sms:'731906'
  };

  /* Sistema francés: cuota, total, intereses, TAE */
  PA.calc = function(){
    var S=PA.S, tin=S.prod.tin, n=S.plazo, C=S.imp, i=tin/1200, f=Math.pow(1+i,n);
    var cuota=Math.round(C*i*f/(f-1)*100)/100;
    var total=Math.round(cuota*n*100)/100;
    return {tin:tin, n:n, c:cuota, tot:total, int:Math.round((total-C)*100)/100,
            tae:(Math.pow(1+i,12)-1)*100, dem:tin+2};
  };
})();
