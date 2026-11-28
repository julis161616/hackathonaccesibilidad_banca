/* core.js · datos, estado y cálculo. Todo ficticio, sin datos personales. */
(function(){
  'use strict';
  var PA = window.PA = window.PA || {};   // logica.js se carga antes y ya ha puesto PA.logica

  PA.PRODS = [
    {id:'personal', n:'Préstamo personal',     d:'Para lo que necesites',           tin:7},
    {id:'coche',    n:'Préstamo para coche',   d:'Para comprar o adaptar un coche', tin:6},
    {id:'reforma',  n:'Préstamo para reforma', d:'Para obras en tu casa',           tin:6.5}
  ];
  PA.PLAZOS = [24,36,48,60,72];
  PA.IMP_MIN = 1000; PA.IMP_MAX = 20000;

  PA.$ = function(id){ return document.getElementById(id); };
  /* Ordenador = puntero preciso con hover. No depende del ancho: ampliar la pantalla no cambia el recorrido. */
  PA.desktop = function(){ return window.matchMedia('(hover: hover) and (pointer: fine)').matches; };

  /* Formato español: 8.000 €  ·  191,57 €  ·  7,23 % */
  PA.grp = function(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.'); };
  PA.eur = function(n){
    var s=(Math.round(n*100)/100).toFixed(2).split('.');
    return s[1]==='00' ? PA.grp(s[0]) : PA.grp(s[0])+','+s[1];
  };
  PA.pct = function(x){ return x.toFixed(2).replace('.',','); };

  /* Estado de la sesión (en memoria; no se guarda nada de la persona) */
  PA.S = {
    perfil:'estandar', large:false, hc:false, demo:false, vozActiva:false,
    prod:PA.PRODS[0], imp:8000, plazo:48,
    step:'pref', ti:0, phase:'q',
    st:{}, expl:{}, rep:{}, shown:{}, log:[],
    t0:null, secs:null, fromMobile:false,
    jump:'482913', sms:'731906'
  };

  /* Cálculo del préstamo: lo hace logica.js (sin pantalla, con pruebas). Aquí solo añadimos tin y n. */
  PA.calc = function(){
    var S=PA.S, k=PA.logica.calc(S.imp, S.prod.tin, S.plazo);
    k.tin=S.prod.tin; k.n=S.plazo; return k;
  };

  /* Estado para el salto al móvil. SIMULACIÓN: en producción la sesión vive en el
     middleware y el enlace solo lleva un identificador firmado y de corta duración. */
  PA.encodeEstado = function(){
    var S=PA.S, conf=Object.keys(S.st).filter(function(k){ return S.st[k]==='confirmado'; });
    var d={p:S.prod.id, i:S.imp, n:S.plazo, d:S.demo?1:0, c:conf};
    return btoa(JSON.stringify(d)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  };

  /* Devuelve true si el enlace es válido y recupera la solicitud. Valida cada dato. */
  PA.decodeEstado = function(txt){
    try{
      var d=JSON.parse(atob(txt.replace(/-/g,'+').replace(/_/g,'/')));
      var prod=PA.PRODS.filter(function(p){ return p.id===d.p; })[0];
      if(!prod) return false;
      if(typeof d.i!=='number' || d.i<PA.IMP_MIN || d.i>PA.IMP_MAX || d.i%100!==0) return false;
      if(PA.PLAZOS.indexOf(d.n)<0 || !Array.isArray(d.c)) return false;
      var S=PA.S;
      S.prod=prod; S.imp=d.i; S.plazo=d.n; S.demo=(d.d===1);
      var validos=PA.terms().map(function(t){ return t.id; });
      d.c.forEach(function(id){ if(validos.indexOf(id)>=0) S.st[id]='confirmado'; });
      return true;
    }catch(e){ return false; }
  };
})();
