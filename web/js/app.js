/* app.js · navegación, eventos, voz y arranque. */
(function(){
  'use strict';
  var PA=window.PA, S=PA.S, $=PA.$, SCREENS=PA.SCREENS;

  var main=$('main'), nextB=$('next'), backB=$('back'), listenB=$('listen'), msg=$('msg'),
      bar=document.querySelector('.bar'), row=document.querySelector('.bar .row'), prefB=$('prefBtn');
  var synth=('speechSynthesis' in window) ? window.speechSynthesis : null;

  /* ---------- orden de pasos ---------- */
  function order(){
    var o=['pref','catalogo','importe','contrato','revision','resumen'];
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
  function heading(titulo, vh){ return '<h1 id="title" tabindex="-1"><span class="vh">'+vh+'. </span>'+titulo+'</h1>'; }

  function render(focus){
    clearTimeout(annT);
    if(synth){ try{ synth.cancel(); }catch(e){} }
    setListen(false); msg.textContent='';
    var ord=order();
    if(S.step==='movil' && ord.indexOf('movil')<0) S.step='firma';
    var sc=SCREENS[S.step], idx=ord.indexOf(S.step), total=ord.length, label, next;
    if(S.step==='fin'){ label='Hecho'; }
    else{ label='Paso '+(idx+1)+' de '+total; next=ord[idx+1]; if(next) label+=' · Siguiente: '+PA.NAMES[next]; }
    var vh=(S.step==='fin') ? 'Hecho' : 'Paso '+(idx+1)+' de '+total + (sc.vh ? '. '+sc.vh() : '');
    $('steptxt').textContent=label;
    main.innerHTML=heading(sc.title(),vh)+sc.html();
    document.title=vh+': '+sc.title();
    if(sc.next) nextB.textContent=sc.next;
    nextB.hidden=!!sc.noNext;
    backB.disabled=!!sc.noBack;
    if(sc.after) sc.after();
    refreshNext(); fitBar();
    if(focus!==false){ var t=$('title'); if(t){ t.focus({preventScroll:true}); window.scrollTo(0,0); } }
  }
  function refreshNext(){ var sc=SCREENS[S.step]; nextB.disabled = sc.canNext ? !sc.canNext() : false; }
  function go(step){ S.step=step; render(); }
  function focusAsk(){ var a=$('ask'); if(a){ a.focus({preventScroll:true}); } }

  function goNext(){
    if(S.step==='fin'){ reset(); return; }
    if(S.step==='pref') S.t0=Date.now();
    var ord=order(), i=ord.indexOf(S.step);
    if(S.step==='firma'){ if(S.t0){ S.secs=Math.round((Date.now()-S.t0)/1000); } go('fin');
      announce('Firmado. Has contratado tu préstamo. Pagarás '+eurosMes()+'.'); return; }
    go(ord[i+1]);
  }
  function goBack(){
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

  /* ---------- voz: siempre desde un botón, nunca sola ---------- */
  /* Anuncio de lo que la persona acaba de elegir o confirmar.
     Solo suena si el perfil tiene voz (S.voice) y siempre como respuesta a un botón que ha pulsado.
     Se llama DESPUÉS de render(): render() cancela la voz, y el retraso corto evita que Chrome
     se trague el habla justo después de cancel(). Si se pulsa otra cosa antes, solo suena el último.
     No se escribe en ninguna región aria-live: el lector de pantalla ya lee la pantalla nueva. */
  var annT=null;
  function announce(text){
    clearTimeout(annT);
    if(!S.voice || !synth || !text) return;
    annT=setTimeout(function(){ annT=null; speak(text); }, 150);
  }
  function eurosMes(){ return PA.eur(PA.calc().c)+' euros al mes'; }

  function setListen(on){
    listenB.textContent=on?'Parar':'Escuchar';
    listenB.setAttribute('aria-label',on?'Parar la lectura':'Escuchar esta pantalla');
  }
  /* La voz se para en cuanto la persona hace algo: lo que se estaba leyendo ya puede no ser verdad. */
  function stopVoice(){ if(synth){ try{ synth.cancel(); }catch(e){} } setListen(false); }
  function speak(text, alternar){
    if(!synth){ msg.textContent='Este navegador no puede leer en voz alta.'; return; }
    try{
      if(alternar && synth.speaking){ synth.cancel(); setListen(false); return; }
      synth.cancel();
      var u=new SpeechSynthesisUtterance(text); u.lang='es-ES'; u.rate=0.95;
      var v=(synth.getVoices()||[]).filter(function(x){ return x.lang && x.lang.toLowerCase().indexOf('es')===0; })[0];
      if(v) u.voice=v; u.onend=u.onerror=function(){ setListen(false); };
      setListen(true); synth.speak(u);
    }catch(e){ msg.textContent='No se pudo activar la voz en este navegador.'; setListen(false); }
  }

  /* ---------- eventos: todos los botones con data-act ---------- */
  main.addEventListener('click',function(e){
    var t=e.target.closest('[data-act]'); if(!t) return;
    var a=t.getAttribute('data-act'), v=t.getAttribute('data-v');
    var L, term, id;
    stopVoice();
    if(a==='pref'){ PA.setPerfil(v); applyPrefs(); render(false);
<<<<<<< HEAD
      var elegido=main.querySelector('[data-act=pref][data-v="'+v+'"]'); if(elegido) elegido.focus({preventScroll:true});
      announce('Has elegido '+PA.perfil().nombre+'. Cuando te guste, pulsa Empezar.'); }
    else if(a==='prod'){ S.prod=PA.PRODS.filter(function(p){ return p.id===v; })[0]; go('importe');
      announce('Has elegido '+S.prod.n.toLowerCase()+'. Ahora elige cuánto necesitas y en cuántos meses.'); }
    else if(a==='imp'){ S.imp=Math.min(20000,Math.max(1000,S.imp+parseInt(t.getAttribute('data-d'),10))); PA.updateImporte();
      announce(PA.grp(S.imp)+' euros. Pagarás '+eurosMes()+'.'); }
    else if(a==='yes'){ L=PA.terms(); id=L[S.ti].id; PA.logica.entender(S.st,id); addLog(id,'comprension','Sí'); S.phase='a'; render(false); focusAsk();
      announce('Entendido. '+L[S.ti].ac.replace(/ €/g,' euros').replace(/ %/g,' por ciento')+' Pulsa Confirmo o Volver.'); }
=======
      var elegido=main.querySelector('[data-act=pref][data-v="'+v+'"]'); if(elegido) elegido.focus({preventScroll:true}); }
    else if(a==='prod'){ S.prod=PA.PRODS.filter(function(p){ return p.id===v; })[0]; go('importe'); }
    else if(a==='imp'){ S.imp=Math.min(PA.IMP_MAX,Math.max(PA.IMP_MIN,S.imp+parseInt(t.getAttribute('data-d'),10))); PA.updateImporte(); }
    else if(a==='yes'){ L=PA.terms(); id=L[S.ti].id; PA.logica.entender(S.st,id); addLog(id,'comprension','Sí'); S.phase='a'; render(false); focusAsk(); }
>>>>>>> e773c1baeaa244c495c7027250655aedd109db9b
    else if(a==='repeat'){ L=PA.terms(); term=L[S.ti]; id=term.id; S.rep[id]=(S.rep[id]||0)+1; addLog(id,'comprension','Repítelo');
      $('fb').textContent='Te lo repito: '+term.cl; if(S.vozActiva) speak(term.cl); }
    else if(a==='alt'){ L=PA.terms(); id=L[S.ti].id; S.expl[id]=(S.expl[id]||0)+1; S.shown[id]=true; addLog(id,'comprension','Explícamelo de otra forma'); render(false);
      var al=main.querySelector('.fact.alt'); if(al){ al.setAttribute('tabindex','-1'); al.focus({preventScroll:false}); } if(S.vozActiva) speak(PA.terms()[S.ti].alt); }
    else if(a==='ok'){ L=PA.terms(); id=L[S.ti].id; PA.logica.confirmar(S.st,id); addLog(id,'acuerdo','Confirmo'); S.phase='q';
      var dicho='Confirmado: '+L[S.ti].dicho;
      if(S.ti<L.length-1){ S.ti++; render(); announce(dicho+' Siguiente término: '+L[S.ti].nombre+'.'); }
      else { go('revision'); announce(dicho+' Has terminado los términos.'); } }
    else if(a==='volver'){ L=PA.terms(); PA.logica.volver(S.st,L[S.ti].id); S.phase='q'; render(false); focusAsk();
      announce('No has confirmado. Puedes volver a leerlo o pedir que te lo expliquen.'); }
    else if(a==='goterm'){ S.ti=parseInt(v,10); S.phase='q'; go('contrato'); }
    else if(a==='sendlink'){ msg.textContent='Enlace enviado a tu móvil (simulado en la demo).'; }
    else if(a==='newsms'){ S.sms=String(Math.floor(100000+Math.random()*900000)); var c=$('code'); if(c){ c.value=S.sms.slice(0,3)+' '+S.sms.slice(3); } refreshNext(); msg.textContent='Código nuevo enviado (simulado).'; }
  });
  main.addEventListener('change',function(e){
<<<<<<< HEAD
    if(e.target && e.target.name==='plazo'){ S.plazo=parseInt(e.target.value,10); PA.updateImporte();
      announce('Has elegido '+S.plazo+' meses. Pagarás '+eurosMes()+'.'); }
=======
    stopVoice();
    if(e.target && e.target.name==='plazo'){ S.plazo=parseInt(e.target.value,10); PA.updateImporte(); }
    if(e.target && e.target.id==='impIn'){ var r=PA.commitImporte(); if(r!==null) msg.textContent=r; }
>>>>>>> e773c1baeaa244c495c7027250655aedd109db9b
  });
  main.addEventListener('input',function(e){ stopVoice(); if(e.target && e.target.id==='code') refreshNext(); });
  main.addEventListener('keydown',function(e){ if(e.key==='Enter' && e.target && e.target.id==='impIn'){ e.preventDefault(); var r=PA.commitImporte(); if(r!==null) msg.textContent=r; } });
  nextB.addEventListener('click',goNext);
  backB.addEventListener('click',goBack);
<<<<<<< HEAD
  listenB.addEventListener('click',function(){ clearTimeout(annT); speak(main.innerText, true); });
  prefB.addEventListener('click',function(){ PA.setPerfil(S.large ? 'estandar' : 'grande'); applyPrefs(); render(false);
    announce('Letra grande y voz activadas.'); });
=======
  listenB.addEventListener('click',function(){
    S.vozActiva=true;   // quien pulsa Escuchar también oye "Repítelo" y "Explícamelo"; nadie oye nada sin pedirlo
    var sc=SCREENS[S.step]; speak(sc.voz ? sc.voz() : main.innerText, true);
  });
  prefB.addEventListener('click',function(){ PA.setPerfil(S.large ? 'estandar' : 'grande'); applyPrefs(); render(false); });
>>>>>>> e773c1baeaa244c495c7027250655aedd109db9b
  window.addEventListener('resize',fitBar);

  /* ---------- arranque ---------- */
  autoTheme();
  var hash=location.hash;
  if(hash==='#demo') S.demo=true;     // exacto: un enlace con estado no puede activarlo por casualidad
  var aviso='';
  var m=hash.match(/^#revision=([A-Za-z0-9_-]+)$/);
  if(m){                              // llegada desde el código del ordenador: se recupera la solicitud
    if(PA.decodeEstado(m[1])){ S.fromMobile=true; S.step='revision'; }
    else { aviso='El enlace no es válido. Empieza de nuevo.'; }
  } else if(/^#revision/.test(hash)){ aviso='El enlace no es válido. Empieza de nuevo.'; }
  applyPrefs(); render(false);
  if(aviso) msg.textContent=aviso;   // después de pintar, porque render() borra el mensaje
})();
