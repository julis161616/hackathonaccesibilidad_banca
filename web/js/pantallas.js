/* pantallas.js · contenido de cada pantalla.
 * Cada pantalla es un objeto con:
 *   title()   título (h1)
 *   html()    contenido
 *   next      texto del botón principal (noNext:true = sin botón principal)
 *   noBack    true = sin "Atrás"
 *   canNext() (opcional) condición para activar el botón principal
 *   after()   (opcional) se ejecuta tras pintar la pantalla
 * Los botones con data-act="..." se gestionan en js/app.js.
 */
(function(){
  'use strict';
  var PA=window.PA, S=PA.S, $=PA.$, eur=PA.eur, pct=PA.pct, grp=PA.grp;

  PA.NAMES = {pref:'Preferencias', importe:'Importe y plazo', contrato:'Contrato',
              revision:'Revisión', resumen:'Resumen', movil:'Seguir en el móvil', firma:'Firma', fin:'Hecho'};

  /* ---- ayudas de pantalla ---- */
  PA.updateImporte = function(){
    var k=PA.calc();
    $('impIn').value=grp(S.imp);
    $('impDown').disabled=S.imp<=PA.IMP_MIN; $('impUp').disabled=S.imp>=PA.IMP_MAX;
    PA.PLAZOS.forEach(function(n){
      var lb=$('lb'+n), inp=lb.querySelector('input');
      inp.checked=(S.plazo===n); lb.classList.toggle('sel',S.plazo===n);
    });
    $('cuotaTxt').innerHTML='<span class="cq1">'+grp(S.imp)+' € en '+S.plazo+' meses</span><span class="cq2">Pagarás '+eur(k.c)+' € al mes</span>';
    $('res').innerHTML='<span class="vh">Pides '+grp(S.imp)+' euros en '+S.plazo+' meses. Pagarás cada mes '+eur(k.c)+' euros. </span><span class="k">En total devolverás</span><span class="v">'+eur(k.tot)+' €</span>'
      +'<span class="s">De ellos, '+eur(k.int)+' € son intereses.</span>';
  };

  /* Cantidad escrita por la persona: se queda en el rango y de 100 en 100, y se le dice si se ha ajustado. */
  PA.commitImporte = function(){
    var inp=$('impIn'), txt=String(inp.value).split(',')[0].replace(/\D/g,'');
    if(!txt){ PA.updateImporte(); return 'Escribe solo números. Se queda en '+grp(S.imp)+' euros.'; }
    var n=parseInt(txt,10), aj=Math.round(n/100)*100;
    if(n===S.imp){ PA.updateImporte(); return null; }   // ya estaba aplicado (Enter y luego salir del campo): no se toca el aviso
    aj=Math.min(PA.IMP_MAX, Math.max(PA.IMP_MIN, aj));
    S.imp=aj; PA.updateImporte();
    return (aj!==n) ? 'Cantidad ajustada a '+grp(aj)+' euros. Se puede de '+grp(PA.IMP_MIN)+' a '+grp(PA.IMP_MAX)+', de 100 en 100.' : '';
  };

  PA.drawQR = function(){
    var box=$('qrbox'); if(!box) return;
    var url=location.href.split('#')[0]+'#revision='+PA.encodeEstado();
    try{
      var qr=qrcode(0,'M'); qr.addData(url); qr.make();
      var n=qr.getModuleCount(), q=3, size=n+q*2, d='';
      for(var r=0;r<n;r++) for(var c=0;c<n;c++) if(qr.isDark(r,c)) d+='M'+(c+q)+' '+(r+q)+'h1v1h-1z';
      box.innerHTML='<svg viewBox="0 0 '+size+' '+size+'" role="img" aria-label="Código QR" shape-rendering="crispEdges"><rect width="'+size+'" height="'+size+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';
    }catch(e){ box.innerHTML='<p style="margin:0;font-weight:800">No se pudo dibujar el QR</p>'; }
  };

  /* ---- pantallas ---- */
  PA.SCREENS = {
    pref:{ title:function(){ return '¿Cómo prefieres usar la app?'; }, next:'Empezar', noBack:true,
      html:function(){
        var botones=PA.PERFILES_ORDEN.map(function(id){
          var p=PA.PERFILES[id], sel=(S.perfil===id);
          return '<button type="button" class="choice'+(sel?' sel':'')+'" data-act="pref" data-v="'+p.id+'" aria-pressed="'+sel+'">'
            +'<span><span class="t">'+p.nombre+'</span><span class="d">'+p.desc+'</span>'
            +(sel?'<span class="d"><strong>✔ Seleccionado</strong></span>':'')+'</span></button>';
        }).join('');
        return '<p class="lead">Toca una opción para ver cómo queda. Cuando te guste, pulsa Empezar.</p>'+botones
          +'<p class="note"><strong>La voz te lee cada pantalla sola.</strong> Puedes apagarla con el botón «Voz» de arriba, y pulsar «Repetir» para oírla otra vez.</p>'
          +'<p class="note">Puedes cambiarlo cuando quieras. No te preguntamos por ninguna discapacidad.</p>';
      }
    },

    importe:{ title:function(){ return '¿Cuánto necesitas y en cuánto tiempo?'; }, next:'Continuar',
      /* Lo que lee la voz: el estado actual, sin darlo por decidido y sin cifras que aún pueden cambiar. */
      voz:function(){ return '¿Cuánto necesitas y en cuánto tiempo? Ahora mismo tienes '+eur(S.imp)+' euros a '+S.plazo+' meses. '
        +'Puedes cambiar la cantidad escribiéndola o con los botones más y menos, y elegir el plazo. Cuando lo tengas, pulsa Continuar.'; },
      html:function(){ return ''
        +'<p class="sub">'+S.prod.n+'. Interés fijo del '+pct(S.prod.tin)+' %.</p>'
        +'<div class="cuotabar" aria-hidden="true"><span id="cuotaTxt"></span></div>'
        +'<div class="grp"><label class="lab" for="impIn">¿Cuánto dinero necesitas?</label>'
        +'<div class="amountrow"><input id="impIn" class="amount" type="text" inputmode="numeric" autocomplete="off" aria-describedby="imphelp"><span class="unit">euros</span></div>'
        +'<p class="note" id="imphelp" style="margin:.4rem 0 .7rem">Escribe la cantidad o usa los botones. De '+grp(PA.IMP_MIN)+' a '+grp(PA.IMP_MAX)+' euros.</p>'
        +'<div class="stepper">'
        +'<button type="button" class="sq" id="impDown" data-act="imp" data-d="-500" aria-label="500 euros menos">−</button>'
        +'<button type="button" class="sq" id="impUp" data-act="imp" data-d="500" aria-label="500 euros más">+</button></div></div>'
        +'<fieldset class="grp"><legend>¿En cuántos meses lo pagas?</legend><div class="chips">'
        +PA.PLAZOS.map(function(n){ return '<label class="choice" id="lb'+n+'"><input type="radio" name="plazo" value="'+n+'"><span class="t">'+n+' meses</span></label>'; }).join('')
        +'</div></fieldset>'
        +'<div class="fact" id="res" aria-live="polite"></div>'; },
      after:function(){ PA.updateImporte(); }
    },

    contrato:{ noNext:true, vhAfter:true, title:function(){ return PA.terms()[S.ti].nombre; },
      vh:function(){ return 'Término '+(S.ti+1)+' de '+PA.terms().length; },
      html:function(){
        var L=PA.terms(), t=L[S.ti], id=t.id, q=(S.phase==='q');
        var out='<p class="sub">Término '+(S.ti+1)+' de '+L.length+'</p>'
          +'<div class="fact" id="clause"><span class="k">El contrato dice</span><span class="s">'+t.cl+'</span></div>';
        if(S.shown[id]) out+='<div class="fact alt"><span class="k">Explicado de otra forma</span><span class="s">'+t.alt+'</span></div>';
        if(q){
          out+='<p class="lab ask" id="ask" tabindex="-1">¿Lo has entendido?</p>'
            +'<button type="button" class="primary" data-act="yes">Sí, lo entiendo</button>'
            +'<button type="button" class="secondary inmain" data-act="repeat">Repítelo</button>'
            +'<button type="button" class="secondary inmain" data-act="alt">Explícamelo de otra forma</button>';
        } else {
          out+='<p class="lab ask" id="ask" tabindex="-1">'+t.ac+'</p>'
            +'<button type="button" class="primary" data-act="ok">Confirmo</button>'
            +'<button type="button" class="secondary inmain" data-act="volver">Volver</button>';
        }
        return out+'<p id="fb" class="fb" role="status"></p>'; }
    },

    revision:{ title:function(){ return 'Revisa antes de firmar'; }, next:'Continuar',
      canNext:function(){ return PA.logica.puedeFirmar(S.st, PA.terms().map(function(t){ return t.id; })); },
      html:function(){
        var L=PA.terms(), ok=L.filter(function(t){ return S.st[t.id]==='confirmado'; }).length;
        var items=L.map(function(t,i){
          var c=S.st[t.id]==='confirmado';
          return '<li><span class="nm">'+t.nombre+'</span><span class="st">'+(c?'✔ Confirmado':'● Pendiente')+'</span>'
            +(c?'':' <button type="button" class="secondary inmain" style="margin:.4rem 0 0" data-act="goterm" data-v="'+i+'">Ir a este término</button>')+'</li>'; }).join('');
        return '<p class="lead">Has confirmado '+ok+' de '+L.length+' términos.'+(ok<L.length?' Para firmar tienes que confirmar los que faltan.':'')+'</p><ul class="list">'+items+'</ul>'; }
    },

    resumen:{ title:function(){ return 'Esto es lo que has contratado'; }, next:'Continuar',
      html:function(){ var k=PA.calc(), r=PA.logica.repartoCada100(k.tot,k.int);
        return '<p class="lead">Resumen en lenguaje claro.</p>'
        +'<div class="fact"><span class="k">Recibes</span><span class="v">'+eur(S.imp)+' euros</span></div>'
        +'<div class="fact"><span class="k">Pagas cada mes</span><span class="v">'+eur(k.c)+' euros</span><span class="s">durante '+k.n+' meses</span></div>'
        +'<div class="fact"><span class="k">En total pagas</span><span class="v">'+eur(k.tot)+' euros</span><span class="s">De ellos, '+eur(k.int)+' euros son intereses</span></div>'
        +'<div class="fact"><span class="k">De cada 100 € que devuelves</span><span class="v">'+r.intereses+' € son intereses</span><span class="s">Los otros '+r.capital+' € son el dinero que te prestan.</span>'
        +'<div class="reparto" aria-hidden="true"><span class="rc" style="width:'+r.capital+'%"></span><span class="ri" style="width:'+r.intereses+'%"></span></div>'
        +'<div class="leyenda" aria-hidden="true"><span><i class="sw sc"></i> Préstamo '+r.capital+' €</span><span><i class="sw si"></i> Intereses '+r.intereses+' €</span></div></div>'
        +'<div class="fact"><span class="k">Si te retrasas</span><span class="s">Se cobra un interés extra del '+pct(k.dem)+' % anual solo sobre lo que debes.</span></div>'
        +'<p class="note"><strong>El documento que vale legalmente es el contrato original</strong> que emite el banco. Este resumen te ayuda a entenderlo.</p>'; }
    },

    movil:{ title:function(){ return 'Sigue en tu móvil'; }, next:'Terminar en este ordenador',
      html:function(){ return ''
        +'<p class="lead">Para firmar, pasa al móvil. Tu solicitud no se pierde.</p>'
        +'<ol class="steps">'
        +'<li>Abre <strong>NaviLens</strong> en tu móvil.</li>'
        +'<li>Apúntalo hacia esta pantalla. No hace falta enfocar.</li>'
        +'<li>NaviLens te lo lee en voz alta y abre la firma.</li></ol>'
        +'<div class="qr" id="qrbox" role="img" aria-label="Código para continuar en el móvil. Se lee con NaviLens."></div>'
        +'<button type="button" class="secondary inmain" style="margin-top:.8rem" data-act="sendlink">Enviarme el enlace al móvil</button>'
        +'<p class="note">Demo: este es un QR normal, para escanearlo con cualquier cámara. En la versión real aquí iría el código NaviLens.</p>'; },
      after:function(){ PA.drawQR(); }
    },

    firma:{ title:function(){ return 'Firma tu préstamo'; }, next:'Firmar',
      canNext:function(){ var c=$('code'); return !!c && /^\d{6}$/.test(c.value.replace(/\s/g,'')); },
      html:function(){ var k=PA.calc();
        return (S.fromMobile?'<p class="note" style="margin:0 0 1rem">Has continuado en el móvil. Tu solicitud sigue donde la dejaste.</p>':'')
        +'<div class="fact"><span class="k">Vas a firmar</span><span class="v">'+eur(S.imp)+' euros</span><span class="s">Pagarás '+eur(k.c)+' euros al mes durante '+k.n+' meses.</span></div>'
        +'<div class="grp"><label class="lab" for="code">Código de un solo uso (simulado)</label>'
        +'<input id="code" class="code" type="text" inputmode="numeric" autocomplete="one-time-code" value="'+S.sms.slice(0,3)+' '+S.sms.slice(3)+'">'
        +'<button type="button" class="secondary inmain" style="margin-top:.6rem" data-act="newsms">Pedir otro código</button>'
        +'<p class="note">En el móvil se rellena solo. Sin límite de tiempo y sin dibujar tu firma.</p></div>'; }
    },

    fin:{ title:function(){ return 'Lo has hecho tú'; }, next:'Empezar de nuevo', noBack:true,
      html:function(){ var k=PA.calc();
        var secs=(S.demo && S.secs!==null)?'<div class="fact"><span class="k">Tu tiempo</span><span class="v">'+S.secs+(S.secs===1?' segundo':' segundos')+'</span></div>':'';
        var logs=S.log.map(function(e){ return '<li>'+PA.termName(e.t)+' · '+(e.tipo==='comprension'?'comprensión':'acuerdo')+' · '+e.r+' · '+e.e+' explicaciones · '+e.h+'</li>'; }).join('');
        return '<p class="lab">Has contratado un '+S.prod.n.toLowerCase()+' de '+eur(S.imp)+' euros. Pagarás '+eur(k.c)+' euros al mes durante '+k.n+' meses.</p>'
        +secs
        +'<div class="fact"><span class="k">Puedes echarte atrás</span><span class="v">14 días</span><span class="s">Sin dar explicaciones.</span></div>'
        +'<div class="fact"><span class="k">Recibirás</span><span class="s">El contrato original y el resumen claro. En esta demo no se envía nada.</span></div>'
        +'<details><summary>Registro que guardaría el banco</summary><div class="in"><p class="note" style="margin-top:0">Solo el proceso. Sin datos de salud ni preferencias de accesibilidad.</p><ol class="log">'+logs+'</ol></div></details>'; }
    }
  };
})();
