/* Scripts compartidos del portfolio (portada y paginas de proyecto). */

/* resaltado del bloque de codigo */
(function(){
  var KW = /^(if|else|return|for|while|switch|case|break|continue|const|static|void|float|int|bool|auto|true|false|nullptr|new|delete|class|struct|template|typename|this)$/;
  var TY = /^(F[A-Z]|U[A-Z]|A[A-Z]|E[A-Z]|T[A-Z])/;
  var RE = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*")|(\b\d[\d.]*f?\b)|([A-Za-z_]\w*)/g;
  function esc(s){
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function span(cls,s){ return '<span class="'+cls+'">'+esc(s)+'</span>'; }
  var blocks = document.querySelectorAll('pre code');
  for (var b=0;b<blocks.length;b++){
    var src = blocks[b].textContent, out = '', last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(src)) !== null){
      out += esc(src.slice(last, m.index));
      if (m[1])      out += span('t-cm', m[1]);
      else if (m[2]) out += span('t-st', m[2]);
      else if (m[3]) out += span('t-nu', m[3]);
      else {
        var w = m[4], nxt = src.charAt(RE.lastIndex);
        if (KW.test(w))                       out += span('t-kw', w);
        else if (nxt === '(')                 out += span('t-fn', w);
        else if (TY.test(w) && w.length > 2)  out += span('t-ty', w);
        else                                  out += esc(w);
      }
      last = RE.lastIndex;
    }
    out += esc(src.slice(last));
    blocks[b].innerHTML = out;
  }
})();

/* conmutador de idioma.
   Cada pagina define en <html> (opcional): data-title-es/en, data-desc-es/en
   y data-cv-es/en (href del CV, solo si hay enlaces .cv-link).
   Las <img> con data-alt-es/en cambian su alt con el idioma. */
(function(){
  var root = document.documentElement;
  var cvLinks = document.querySelectorAll('.cv-link');
  var desc = document.querySelector('meta[name="description"]');
  var imgs = document.querySelectorAll('img[data-alt-es]');
  var btns = [document.getElementById('btn-es'), document.getElementById('btn-en')];

  function set(lang, persist){
    var title = root.getAttribute('data-title-' + lang);
    var d = root.getAttribute('data-desc-' + lang);
    var cv = root.getAttribute('data-cv-' + lang);
    root.setAttribute('data-lang', lang);
    root.lang = lang;
    if (title) document.title = title;
    if (desc && d) desc.setAttribute('content', d);
    if (cv) for (var c=0;c<cvLinks.length;c++) cvLinks[c].setAttribute('href', cv);
    for (var a=0;a<imgs.length;a++){
      var t = imgs[a].getAttribute('data-alt-' + lang);
      if (t !== null) imgs[a].alt = t;
    }
    for (var i=0;i<btns.length;i++){
      if (!btns[i]) continue;
      btns[i].setAttribute('aria-pressed',
        btns[i].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
    if (persist) { try { localStorage.setItem('lang', lang); } catch(e) {} }
  }

  for (var i=0;i<btns.length;i++){
    if (!btns[i]) continue;
    btns[i].addEventListener('click', function(){
      set(this.getAttribute('data-lang'), true);
    });
  }

  set(root.getAttribute('data-lang') === 'en' ? 'en' : 'es', false);
})();

/* los botones de email copian la direccion al portapapeles */
(function(){
  var MAIL = 'pixellzdev04@gmail.com';
  var TXT  = { es:{ok:'¡Copiado!', err:'Copia manual'},
               en:{ok:'Copied!',   err:'Copy manually'} };
  var live = document.querySelector('.mail-live');

  function msg(kind){
    var l = document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'es';
    return TXT[l][kind];
  }

  /* Ultimo recurso para navegadores sin Clipboard API o sin contexto seguro. */
  function legacyCopy(){
    try {
      var ta = document.createElement('textarea');
      ta.value = MAIL;
      ta.setAttribute('readonly','');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, MAIL.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch(e) { return false; }
  }

  var links = document.querySelectorAll('.mail-btn');
  for (var n=0;n<links.length;n++) (function(link){
    var label = link.querySelector('.mail-text');
    if (!label) return;
    var original = label.textContent;
    var timer = null;

    function flash(text){
      if (timer) { clearTimeout(timer); }
      label.textContent = text;
      link.classList.add('copied');
      if (live) live.textContent = text + ' ' + MAIL;
      timer = setTimeout(function(){
        label.textContent = original;
        link.classList.remove('copied');
        if (live) live.textContent = '';
        timer = null;
      }, 1800);
    }

    link.addEventListener('click', function(ev){
      /* Con modificador o boton central, respeta lo que pide el usuario. */
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MAIL).then(function(){
          flash(msg('ok'));
        })['catch'](function(){
          if (legacyCopy()) { flash(msg('ok')); }
          else { flash(msg('err')); window.location.href = link.getAttribute('href'); }
        });
      } else if (legacyCopy()) {
        flash(msg('ok'));
      } else {
        /* Sin forma de copiar: comportamiento de siempre, abrir el correo. */
        window.location.href = link.getAttribute('href');
      }
    });
  })(links[n]);
})();

/* videos de clip: play al verse (>=35 %) y pause al salir.
   Con prefers-reduced-motion no se reproducen solos: se muestran los controles. */
(function(){
  var vids = document.querySelectorAll('video.autoplay-view');
  if (!vids.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce || !('IntersectionObserver' in window)) {
    for (var i=0;i<vids.length;i++){
      vids[i].removeAttribute('autoplay');
      vids[i].pause();
      if (!vids[i].hasAttribute("data-bg")) vids[i].controls = true;
    }
    return;
  }

  var io = new IntersectionObserver(function(entries){
    for (var e=0;e<entries.length;e++){
      var v = entries[e].target;
      if (entries[e].isIntersecting) {
        if (v.preload === 'none') v.preload = 'auto';
        var p = v.play();
        if (p && p['catch']) p['catch'](function(){});
      } else {
        v.pause();
      }
    }
  }, { threshold: 0.35 });
  for (var j=0;j<vids.length;j++) io.observe(vids[j]);
})();
