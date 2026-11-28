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

  PA.NAMES = {pref:'Preferencias', catalogo:'Elegir préstamo', importe:'Importe y plazo', contrato:'Contrato',
              revision:'Revisión', resumen:'Resumen', movil:'Seguir en el móvil', firma:'Firma', fin:'Hecho'};

  /* ---- ayudas de pantalla ---- */
  PA.updateImporte = function(){
    var k=PA.calc();
    $('imp').textContent=grp(S.imp)+' euros';
    $('impDown').disabled=S.imp<=1000; $('impUp').disabled=S.imp>=20000;
    PA.PLAZOS.forEach(function(n){
      var lb=$('lb'+n), inp=lb.querySelector('input');
      inp.checked=(S.plazo===n); lb.classList.toggle('sel',S.plazo===n);
    });
    $('res').innerHTML='<span class="k">Pagas cada mes</span><span class="v">'+eur(k.c)+' € al mes</span>'
      +'<span class="s">En total pagas '+eur(k.tot)+' €. De ellos, '+eur(k.int)+' € son intereses.</span>';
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
    pref:{ title:function(){ return '¿Cómo prefieres usar la app?'; }, noNext:true, noBack:true,
      html:function(){
        var botones=PA.PERFILES_ORDEN.map(function(id){
          var p=PA.PERFILES[id];
          return '<button type="button" class="choice" data-act="pref" data-v="'+p.id+'"><span><span class="t">'+p.nombre+'</span><span class="d">'+p.desc+'</span></span></button>';
        }).join('');
        return '<p class="lead">Puedes cambiarlo cuando quieras. No te preguntamos por ninguna discapacidad.</p>'+botones
          +'<details><summary>Opciones de la demo</summary><div class="in"><label class="choice" style="margin:0"><input type="checkbox" id="demoChk"'+(S.demo?' checked':'')+'>'
          +'<span><span class="t">Modo rápido</span><span class="d">Agrupa las confirmaciones en dos (cuota y coste total) para probarlo en un minuto</span></span></label></div></details>';
      }
    },

    catalogo:{ title:function(){ return '¿Qué préstamo quieres?'; }, noNext:true,
      html:function(){ return PA.PRODS.map(function(p){
        return '<button type="button" class="choice" data-act="prod" data-v="'+p.id+'"><span><span class="t">'+p.n+'</span><span class="d">'+p.d+'. Interés fijo del '+pct(p.tin)+' %.</span></span></button>'; }).join(''); }
    },

    importe:{ title:function(){ return '¿Cuánto necesitas y en cuánto tiempo?'; }, next:'Continuar',
      html:function(){ return ''
        +'<div class="grp"><p class="lab" id="implab">¿Cuánto dinero necesitas?</p><div class="stepper">'
        +'<button type="button" class="sq" id="impDown" data-act="imp" data-d="-500" aria-label="500 euros menos">−</button>'
        +'<output id="imp" aria-labelledby="implab"></output>'
        +'<button type="button" class="sq" id="impUp" data-act="imp" data-d="500" aria-label="500 euros más">+</button></div></div>'
        +'<fieldset class="grp"><legend>¿En cuántos meses lo pagas?</legend><div class="chips">'
        +PA.PLAZOS.map(function(n){ return '<label class="choice" id="lb'+n+'"><input type="radio" name="plazo" value="'+n+'"><span class="t">'+n+' meses</span></label>'; }).join('')
        +'</div></fieldset>'
        +'<div class="fact" id="res" aria-live="polite"></div>'; },
      after:function(){ PA.updateImporte(); }
    },

    contrato:{ noNext:true, title:function(){ return PA.terms()[S.ti].nombre; },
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
      html:function(){ var k=PA.calc();
        return '<p class="lead">Resumen en lenguaje claro.</p>'
        +'<div class="fact"><span class="k">Recibes</span><span class="v">'+eur(S.imp)+' euros</span></div>'
        +'<div class="fact"><span class="k">Pagas cada mes</span><span class="v">'+eur(k.c)+' euros</span><span class="s">durante '+k.n+' meses</span></div>'
        +'<div class="fact"><span class="k">En total pagas</span><span class="v">'+eur(k.tot)+' euros</span><span class="s">De ellos, '+eur(k.int)+' euros son intereses</span></div>'
        +'<div class="fact"><span class="k">Si te retrasas</span><span class="s">Se cobra un interés extra del '+pct(k.dem)+' % anual solo sobre lo que debes.</span></div>'
        +'<p class="note"><strong>El documento que vale legalmente es el contrato original</strong> que emite el banco. Este resumen te ayuda a entenderlo.</p>'; }
    },

    movil:{ title:function(){ return 'Sigue en tu móvil'; }, next:'Ya estoy en el móvil',
      html:function(){ return ''
        +'<p class="lead">Vas a cambiar de dispositivo para firmar. Tu solicitud sigue donde la dejas y no pierdes nada. Si prefieres, puedes terminar aquí.</p>'
        +'<button type="button" class="secondary inmain" data-act="skipjump">Terminar en este ordenador</button>'
        +'<div class="navi">Aquí irá el código NaviLens: apunta el móvil sin enfocar</div>'
        +'<details><summary>QR estándar y código para escribir</summary><div class="in"><div class="qr" id="qrbox"></div>'
        +'<p class="lab" style="margin-top:.8rem">Código para el móvil</p><p class="v" style="font-size:1.6rem;font-weight:800;margin:0"><span aria-hidden="true">'+S.jump.slice(0,3)+' '+S.jump.slice(3)+'</span><span class="vh">'+S.jump.split('').join(' ')+'</span></p></div></details>'
        +'<button type="button" class="secondary inmain" data-act="newjump">Generar código nuevo</button>'
        +'<p class="note">El código caduca a los 10 minutos. Si caduca, pides otro.</p>'; },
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
