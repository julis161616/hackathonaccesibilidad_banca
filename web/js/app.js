/* app.js · navegación, eventos, voz y arranque. */
(function(){
  'use strict';
  var PA=window.PA, S=PA.S, $=PA.$, SCREENS=PA.SCREENS;

  var main=$('main'), nextB=$('next'), backB=$('back'), listenB=$('listen'), msg=$('msg'),
      bar=document.querySelector('.bar'), row=document.querySelector('.bar .row'), prefB=$('prefBtn');
  var synth=('speechSynthesis' in window) ? window.speechSynthesis : null;

  /* ---------- orden de pasos ---------- */
  function order(){
    var o=['pref','importe','contrato','resumen'];   // la revisión no es un paso fijo: solo sale si falta algún término
    if(PA.desktop() && !S.fromMobile) o.push('movil');
    o.push('firma'); return o;
  }

  /* ---------- aspecto según perfil y sistema ---------- */
  function fitBar(){ bar.style.position=''; if(bar.offsetHeight > window.innerHeight*0.4) bar.style.position='static'; }
  var mqC=window.matchMedia('(prefers-contrast: more)');
  function autoTheme(){ document.body.classList.toggle('hc', !!S.hc || mqC.matches); }
  try{ mqC.addEventListener('change',autoTheme); }catch(e){}

  function applyPrefs(){
    document.documentElement.classList.toggle('large',S.large);
    prefB.setAttribute('aria-pressed',String(S.large));
    autoTheme();
    fitBar();
  }

  /* ---------- registro del precheck (lo que guardaría el banco) ---------- */
  function addLog(termId, tipo, resp){
    S.log.push({t:termId, tipo:tipo, r:resp, e:(S.expl[termId]||0)+(S.rep[termId]||0),
                h:new Date().toLocaleTimeString('es-ES')});
  }

  /* ---------- pintar pantalla ---------- */
  /* vhAfter: el lector de pantalla dice primero el título (por ejemplo, el nombre del término) y después "Paso X de Y". */
  function heading(titulo, vh, despues){ return despues ? '<h1 id="title" tabindex="-1">'+titulo+'<span class="vh">. '+vh+'</span></h1>'
    : '<h1 id="title" tabindex="-1"><span class="vh">'+vh+'. </span>'+titulo+'</h1>'; }

  function render(focus){
    stopVoice(); narrado=false; msg.textContent='';
    var ord=order();
    if(S.step==='movil' && ord.indexOf('movil')<0) S.step='firma';
    var sc=SCREENS[S.step], idx=ord.indexOf(S.step), total=ord.length, label, next, vh;
    if(S.step==='fin'){ label='Hecho'; vh='Hecho'; }
    else if(idx<0){ label='Antes de firmar'; vh='Revisión'; }
    else{ label='Paso '+(idx+1)+' de '+total; next=ord[idx+1]; if(next) label+=' · Siguiente: '+PA.NAMES[next]; vh='Paso '+(idx+1)+' de '+total+(sc.vh ? '. '+sc.vh() : ''); }
    $('steptxt').textContent=label;
    var pr=$('prog'); if(pr){ var h=''; for(var q=0;q<total;q++) h+='<i'+((S.step==='fin'||q<=idx||(idx<0&&q<total-1))?' class="on"':'')+'></i>'; pr.innerHTML=h; }
    main.innerHTML=heading(sc.title(),vh,sc.vhAfter)+sc.html();
    document.title=sc.vhAfter ? sc.title()+'. '+vh : vh+': '+sc.title();
    if(sc.next) nextB.textContent=sc.next;
    nextB.hidden=!!sc.noNext;
    backB.disabled=!!sc.noBack;
    if(sc.after) sc.after();
    refreshNext(); fitBar();
    if(focus!==false){ var t=$('title'); if(t){ t.focus({preventScroll:true}); window.scrollTo(0,0); } narrar(); }
  }
  function refreshNext(){ var sc=SCREENS[S.step]; nextB.disabled = sc.canNext ? !sc.canNext() : false; }
  function go(step){ S.step=step; render(); }
  function focusAsk(){ var a=$('ask'); if(a){ a.focus({preventScroll:true}); } }

  function goNext(){
    if(S.step==='fin'){ reset(); return; }
    if(S.step==='pref') S.t0=Date.now();
    if(S.step==='revision'){ go('resumen'); return; }
    var ord=order(), i=ord.indexOf(S.step);
    if(S.step==='firma'){ if(S.t0){ S.secs=Math.round((Date.now()-S.t0)/1000); } anunciar('Firmado. Has contratado tu préstamo. Pagarás '+eurosMes()+'.'); go('fin'); return; }
    go(ord[i+1]);
  }
  function goBack(){
    if(S.step==='revision'){ S.ti=PA.terms().length-1; S.phase='q'; go('contrato'); return; }
    if(S.step==='contrato'){
      if(S.phase==='a'){ S.phase='q'; render(); focusAsk(); return; }
      if(S.ti>0){ S.ti--; S.phase='q'; render(); return; }
    }
    var ord=order(), i=ord.indexOf(S.step);
    if(i>0){ if(ord[i-1]==='contrato'){ S.ti=PA.terms().length-1; S.phase='q'; } go(ord[i-1]); }
  }
  function reset(){
    S.st={}; S.expl={}; S.rep={}; S.shown={}; S.log=[]; S.ti=0; S.phase='q'; S.t0=null; S.secs=null;
    S.vozActiva=false; S.fromMobile=false; S.imp=8000; S.plazo=48; S.prod=PA.PRODS[0]; S.step='pref'; render();
  }

  /* ---------- voz ----------
     - Al entrar en una pantalla se narra sola lo que se ve (narración automática), pero solo tras el
       primer clic o tecla de la persona: los navegadores no dejan hablar antes.
     - Un interruptor visible ("Voz") la apaga y se recuerda en este navegador. Con lector de pantalla
       conviene apagarla para no oír dos voces.
     - El botón "Repetir" (antes "Escuchar") vuelve a leer lo que se ve, y también sirve para parar.
     - Lo que acabas de elegir o confirmar se anuncia ANTES de la narración de la pantalla nueva,
       en la misma cola, y no se corta. */
  var vT=null, vId=0, pendAnn='', narrado=false;
  var autoBtn=$('autoBtn');
  function hablaOK(){ return S.autoVoz || S.vozActiva; }
  function setListen(on){
    listenB.textContent=on?'Parar':'Repetir';
    listenB.setAttribute('aria-label',on?'Parar la lectura':'Repetir lo que se ve en voz alta');
  }
  /* La voz se para en cuanto la persona hace algo: lo que se estaba leyendo ya puede no ser verdad. */
  function stopVoice(){ clearTimeout(vT); vT=null; vId++; if(synth){ try{ synth.cancel(); }catch(e){} } setListen(false); }
  /* Habla varias frases seguidas, en orden y sin cortarse entre ellas. El retraso corto evita que Chrome
     se trague el habla justo después de cancel(). Si se pide otra cosa antes, solo suena lo último. */
  function hablar(parts){
    parts=parts.filter(Boolean); if(!parts.length) return;
    if(!synth){ msg.textContent='Este navegador no puede leer en voz alta.'; return; }
    clearTimeout(vT); var id=++vId;
    vT=setTimeout(function(){
      vT=null;
      try{
        synth.cancel();
        var v=(synth.getVoices()||[]).filter(function(x){ return x.lang && x.lang.toLowerCase().indexOf('es')===0; })[0];
        parts.forEach(function(txt,i){
          var u=new SpeechSynthesisUtterance(txt); u.lang='es-ES'; u.rate=0.95; if(v) u.voice=v;
          u.onend=function(){ if(id===vId && i===parts.length-1) setListen(false); };
          u.onerror=function(){ if(id===vId) setListen(false); };
          synth.speak(u);
        });
        setListen(true);
      }catch(e){ msg.textContent='No se pudo activar la voz en este navegador.'; setListen(false); }
    },150);
  }
  function speak(text, alternar){
    if(alternar && (vT || (synth && synth.speaking))){ stopVoice(); return; }
    hablar([text]);
  }
  /* Anuncio de lo que se acaba de elegir o confirmar. Se llama ANTES de cambiar de pantalla: render() lo
     recoge y lo dice primero, seguido de la narración. Si no hay cambio de pantalla, suena solo. */
  function anunciar(text){
    if(!hablaOK() || !text) return;
    pendAnn=text;
    setTimeout(function(){ if(pendAnn){ var t=pendAnn; pendAnn=''; hablar([t]); } },0);
  }
  function eurosMes(){ return PA.eur(PA.calc().c)+' euros al mes'; }
  function textoPantalla(){ var sc=SCREENS[S.step]; return sc.voz ? sc.voz() : main.innerText; }
  /* Se llama al entrar en una pantalla (y tras el primer gesto, para la primera). */
  function narrar(){
    var a=pendAnn; pendAnn='';
    var parts=[]; if(hablaOK()) parts.push(a);
    if(S.autoVoz && S.interactuado){ parts.push(textoPantalla()); narrado=true; }
    hablar(parts);
  }
  function guardarAuto(){ try{ localStorage.setItem('pa_autovoz', S.autoVoz?'1':'0'); }catch(e){} }
  function pintarAuto(){
    autoBtn.textContent='Voz: '+(S.autoVoz?'sí':'no');
    autoBtn.setAttribute('aria-checked',String(S.autoVoz));
    autoBtn.title=S.autoVoz?'La voz lee cada pantalla sola. Pulsa para apagarla.':'La voz está apagada. Pulsa para que lea cada pantalla sola.';
  }
  try{ S.autoVoz = localStorage.getItem('pa_autovoz')!=='0'; }catch(e){ S.autoVoz=true; }
  S.interactuado=false;
  /* Primer gesto de la persona: desde aquí el navegador deja hablar. Si nadie ha dicho nada aún, se narra la pantalla. */
  function primerGesto(){
    if(S.interactuado) return; S.interactuado=true;
    setTimeout(function(){ if(S.autoVoz && !narrado && !vT && !(synth && synth.speaking)) narrar(); },350);
  }
  document.addEventListener('pointerdown',primerGesto,true);
  document.addEventListener('keydown',primerGesto,true);

  /* ---------- eventos: todos los botones con data-act ---------- */
  main.addEventListener('click',function(e){
    var t=e.target.closest('[data-act]'); if(!t) return;
    var a=t.getAttribute('data-act'), v=t.getAttribute('data-v');
    var L, term, id;
    stopVoice();
    if(a==='pref'){ PA.setPerfil(v); applyPrefs(); render(false);
      var elegido=main.querySelector('[data-act=pref][data-v="'+v+'"]'); if(elegido) elegido.focus({preventScroll:true});
      anunciar('Has elegido '+PA.perfil().nombre+'. Cuando te guste, pulsa Empezar.'); }
    else if(a==='imp'){ S.imp=Math.min(PA.IMP_MAX,Math.max(PA.IMP_MIN,S.imp+parseInt(t.getAttribute('data-d'),10))); PA.updateImporte();
      anunciar(PA.grp(S.imp)+' euros. Pagarás '+eurosMes()+'.'); }
    else if(a==='yes'){ L=PA.terms(); id=L[S.ti].id; PA.logica.entender(S.st,id); addLog(id,'comprension','Sí'); S.phase='a'; render(false); focusAsk();
      anunciar('Entendido. '+L[S.ti].ac.replace(/ €/g,' euros').replace(/ %/g,' por ciento')+' Pulsa Confirmo o Volver.'); }
    else if(a==='repeat'){ L=PA.terms(); term=L[S.ti]; id=term.id; S.rep[id]=(S.rep[id]||0)+1; addLog(id,'comprension','Repítelo');
      $('fb').textContent='Te lo repito: '+term.cl; if(hablaOK()) speak(term.nombre+'. '+term.cl); }
    else if(a==='alt'){ L=PA.terms(); id=L[S.ti].id; S.expl[id]=(S.expl[id]||0)+1; S.shown[id]=true; addLog(id,'comprension','Explícamelo de otra forma'); render(false);
      var al=main.querySelector('.fact.alt'); if(al){ al.setAttribute('tabindex','-1'); al.focus({preventScroll:false}); } if(hablaOK()) speak(PA.terms()[S.ti].nombre+'. '+PA.terms()[S.ti].alt); }
    else if(a==='ok'){ L=PA.terms(); id=L[S.ti].id; PA.logica.confirmar(S.st,id); addLog(id,'acuerdo','Confirmo'); S.phase='q';
      anunciar('Confirmado: '+L[S.ti].dicho);
      var sig=-1; for(var q=S.ti+1;q<L.length;q++){ if(S.st[L[q].id]!=='confirmado'){ sig=q; break; } }   // salta los que ya están confirmados
      if(sig>=0){ S.ti=sig; render(); } else { go(PA.logica.puedeFirmar(S.st, L.map(function(t){ return t.id; })) ? 'resumen' : 'revision'); } }
    else if(a==='volver'){ L=PA.terms(); PA.logica.volver(S.st,L[S.ti].id); S.phase='q'; render(false); focusAsk();
      anunciar('No has confirmado. Puedes volver a leerlo o pedir que te lo expliquen.'); }
    else if(a==='goterm'){ S.ti=parseInt(v,10); S.phase='q'; go('contrato'); }
    else if(a==='sendlink'){ msg.textContent='Enlace enviado a tu móvil (simulado en la demo).'; }
    else if(a==='newsms'){ S.sms=String(Math.floor(100000+Math.random()*900000)); var c=$('code'); if(c){ c.value=S.sms.slice(0,3)+' '+S.sms.slice(3); } refreshNext(); msg.textContent='Código nuevo enviado (simulado).'; }
  });
  main.addEventListener('change',function(e){
    stopVoice();
    if(e.target && e.target.name==='plazo'){ S.plazo=parseInt(e.target.value,10); PA.updateImporte();
      anunciar('Has elegido '+S.plazo+' meses. Pagarás '+eurosMes()+'.'); }
    if(e.target && e.target.id==='impIn'){ var r=PA.commitImporte(); if(r!==null){ msg.textContent=r; } else { anunciar(PA.grp(S.imp)+' euros. Pagarás '+eurosMes()+'.'); } }
  });
  main.addEventListener('input',function(e){ stopVoice(); if(e.target && e.target.id==='code') refreshNext(); });
  main.addEventListener('keydown',function(e){ if(e.key==='Enter' && e.target && e.target.id==='impIn'){ e.preventDefault(); var r=PA.commitImporte(); if(r!==null) msg.textContent=r; } });
  nextB.addEventListener('click',goNext);
  backB.addEventListener('click',goBack);
  listenB.addEventListener('click',function(){
    S.vozActiva=true;   // quien pulsa Repetir también oye "Repítelo" y "Explícamelo", aunque la narración automática esté apagada
    narrado=true; speak(textoPantalla(), true);
  });
  autoBtn.addEventListener('click',function(){
    S.autoVoz=!S.autoVoz; guardarAuto(); pintarAuto();
    if(S.autoVoz){ msg.textContent='Voz automática activada.'; S.interactuado=true; narrar(); }
    else { stopVoice(); msg.textContent='Voz automática desactivada. El botón Repetir sigue disponible.'; }
  });
  prefB.addEventListener('click',function(){ PA.setPerfil(S.large ? 'estandar' : 'grande'); applyPrefs(); render(false); });
  window.addEventListener('resize',fitBar);

  /* ---------- arranque ---------- */
  autoTheme();
  var hash=location.hash;
  if(hash==='#demo') S.demo=true;     // exacto: un enlace con estado no puede activarlo por casualidad
  var aviso='';
  var m=hash.match(/^#revision=([A-Za-z0-9_-]+)$/);
  if(m){                              // llegada desde el código del ordenador: se recupera la solicitud
    if(PA.decodeEstado(m[1])){ S.fromMobile=true; S.step=PA.logica.puedeFirmar(S.st, PA.terms().map(function(t){ return t.id; })) ? 'resumen' : 'revision'; }
    else { aviso='El enlace no es válido. Empieza de nuevo.'; }
  } else if(/^#revision/.test(hash)){ aviso='El enlace no es válido. Empieza de nuevo.'; }
  pintarAuto(); applyPrefs(); render(false);
  if(aviso) msg.textContent=aviso;   // después de pintar, porque render() borra el mensaje
})();
