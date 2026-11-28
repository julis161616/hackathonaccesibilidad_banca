/* perfiles.js · perfiles de usuario.
 *
 * Un perfil es un conjunto de ajustes de la interfaz. NO se pregunta por ninguna
 * discapacidad: la persona elige "cómo prefiere usar la app" y el perfil se nombra por el uso.
 *
 * Para AÑADIR un perfil:
 *   1) Añade un objeto en PA.PERFILES con un id nuevo.
 *   2) Añade ese id a PA.PERFILES_ORDEN (orden en que salen los botones).
 *   3) Si el perfil necesita un ajuste nuevo (por ejemplo "facil"), lo lee el código que
 *      corresponda con PA.perfil().facil:
 *        - texto más simple  → js/terminos.js (usar la explicación `alt` como texto principal)
 *        - cambios de diseño → css/app.css con una clase en <html>, ver applyPrefs() en js/app.js
 *
 * Ajustes que existen ahora:
 *   large  true = letra grande (28 px, respeta el tamaño del navegador)
<<<<<<< HEAD
 *   voice  true = muestra el botón "Escuchar" y la voz anuncia lo que eliges o confirmas
 *          (la voz solo suena al pulsar un botón, nunca sola; ver announce() en js/app.js)
=======
 *   (El botón "Escuchar" está SIEMPRE, en todos los perfiles: no es un ajuste.)
>>>>>>> e773c1baeaa244c495c7027250655aedd109db9b
 *   hc     true = contraste alto (amarillo sobre negro). También se activa solo con prefers-contrast: more
 *
 * Ideas para hablar con el equipo (no están activadas):
 *   { id:'texto',  nombre:'Todo por escrito', large:false, avisosVisuales:true }
 *   { id:'facil',  nombre:'Lectura fácil',    large:true,  facil:true }
 */
(function(){
  'use strict';
  var PA = window.PA;

  PA.PERFILES = {
    grande:   {id:'grande',   nombre:'Letra grande',   desc:'Letra más grande', large:true},
    contraste:{id:'contraste', nombre:'Contraste alto', desc:'Letras amarillas sobre fondo negro y letra grande', large:true, hc:true},
    estandar: {id:'estandar', nombre:'Modo estándar',  desc:'Tamaño de letra habitual', large:false}
  };
  PA.PERFILES_ORDEN = ['grande','contraste','estandar'];

  PA.perfil = function(){ return PA.PERFILES[PA.S.perfil]; };

  PA.setPerfil = function(id){
    var p = PA.PERFILES[id]; if(!p) return;
    PA.S.perfil = id;
    PA.S.large  = !!p.large;
    PA.S.hc     = !!p.hc;
  };
})();
