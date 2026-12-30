/* ============================================================
   GENTE — comportamiento común de las páginas
   ============================================================ */
(function () {
  "use strict";

  /* ---------- CONFIGURACIÓN: cambiar aquí el correo lo cambia en todo el sitio ---------- */
  var CORREO = "gremiosunidosasonaltetgente@gmail.com";
  /* Después de activar FormSubmit se puede poner aquí el código que envía, en lugar del correo */
  var DESTINO_ENVIO = CORREO;
  var ASUNTO = "Mensaje desde gremiogente.com — I Congreso 2027";
  var SEGUNDOS = 6; /* tiempo de cada slide */

  var todos = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  todos("[data-correo]").forEach(function (a) {
    a.href = "mailto:" + CORREO;
    if (a.textContent.indexOf("@") > -1 && !a.children.length) a.textContent = CORREO;
  });
  todos("[data-correo-texto]").forEach(function (e) { e.textContent = CORREO; });

  /* ---------- Banner rotativo ---------- */
  todos(".carrusel").forEach(function (c) {
    var slides = todos(".slide", c), puntos = todos(".carrusel__puntos button", c), i = 0, reloj = null;
    var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function ir(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("es-activo", k === i); });
      puntos.forEach(function (p, k) { if (k === i) p.setAttribute("aria-current", "true"); else p.removeAttribute("aria-current"); });
    }
    function parar() { clearInterval(reloj); reloj = null; }
    function andar() { parar(); if (!quieto && !c.matches(":hover") && !c.querySelector(":focus-visible")) reloj = setInterval(function () { ir(i + 1); }, SEGUNDOS * 1000); }
    function mover(n) { ir(n); andar(); }
    c.querySelector(".carrusel__flecha--prev").addEventListener("click", function () { mover(i - 1); });
    c.querySelector(".carrusel__flecha--next").addEventListener("click", function () { mover(i + 1); });
    puntos.forEach(function (p, k) { p.addEventListener("click", function () { mover(k); }); });
    c.addEventListener("mouseenter", parar);
    c.addEventListener("mouseleave", andar);
    c.addEventListener("focusin", andar);
    c.addEventListener("focusout", function () { setTimeout(andar, 0); });
    var x = null;
    c.addEventListener("touchstart", function (e) { x = e.touches[0].clientX; }, { passive: true });
    c.addEventListener("touchend", function (e) {
      if (x === null) return;
      var d = e.changedTouches[0].clientX - x; x = null;
      if (Math.abs(d) > 50) mover(i + (d < 0 ? 1 : -1));
    });
    andar();
  });

  /* ---------- Pestañas del diagnóstico ---------- */
  todos("[data-pestanas]").forEach(function (p) {
    var tabs = todos("[role=tab]", p);
    function ver(t, foco) {
      tabs.forEach(function (b) {
        var on = b === t;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      });
      if (foco) t.focus();
    }
    tabs.forEach(function (b, k) {
      b.addEventListener("click", function () { ver(b); });
      b.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); ver(tabs[(k + d + tabs.length) % tabs.length], true); }
      });
    });
    p.classList.add("es-lista");
    ver(tabs[0]);
  });

  /* ---------- Llamadas: abre el marcador y deja el número copiado ---------- */
  var aviso = document.getElementById("aviso-copia"), relojAviso;
  todos("[data-copiar]").forEach(function (a) {
    a.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(a.getAttribute("data-copiar")).then(function () {
        aviso.textContent = "Número copiado: " + a.getAttribute("data-copiar");
        aviso.classList.add("es-visible");
        clearTimeout(relojAviso);
        relojAviso = setTimeout(function () { aviso.classList.remove("es-visible"); }, 3000);
      }, function () {});
    });
  });

  /* ---------- Redes flotantes ---------- */
  todos(".redes-flotante").forEach(function (r) {
    var b = r.querySelector("button");
    function poner(abierto) {
      r.classList.toggle("es-abierto", abierto);
      b.setAttribute("aria-expanded", abierto ? "true" : "false");
      b.setAttribute("aria-label", abierto ? "Cerrar redes sociales" : "Ver nuestras redes sociales");
    }
    b.addEventListener("click", function () { poner(!r.classList.contains("es-abierto")); });
    document.addEventListener("click", function (e) { if (!r.contains(e.target)) poner(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && r.classList.contains("es-abierto")) { poner(false); b.focus(); }
    });
  });

  /* ---------- Panel de correo ---------- */
  var panel = document.getElementById("panel-correo"), form = document.getElementById("form-correo");
  if (!panel || !form || !panel.showModal) return; /* sin soporte: el enlace abre el correo del equipo */
  var estado = document.getElementById("correo-estado"), enviar = form.querySelector("[type=submit]");
  function decir(t, clase) { estado.textContent = t; estado.className = "correo__estado" + (clase ? " " + clase : ""); }
  todos("[data-abrir-correo]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); decir(""); panel.showModal(); form.nombre.focus(); });
  });
  form.querySelector("[data-cerrar]").addEventListener("click", function () { panel.close(); });
  panel.addEventListener("click", function (e) { if (e.target === panel) panel.close(); });

  form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });

  function valido() {
    var malo = null;
    [form.nombre, form.email, form.mensaje].forEach(function (c) {
      var ok = c.value.trim() !== "" && c.checkValidity();
      c.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !malo) malo = c;
    });
    if (malo) {
      decir(malo === form.email ? "Escribe un correo válido para poder responderte." : "Completa tu nombre y el mensaje.", "es-error");
      malo.focus();
    }
    return !malo;
  }
  function texto() {
    return form.mensaje.value.trim() + "\n\n" + form.nombre.value.trim() + "\n" + form.email.value.trim() +
      (form.telefono.value.trim() ? "\nTel. " + form.telefono.value.trim() : "");
  }
  todos("[data-via]", form).forEach(function (b) {
    b.addEventListener("click", function () {
      var a = encodeURIComponent(ASUNTO), t = encodeURIComponent(texto().trim());
      if (b.getAttribute("data-via") === "gmail")
        window.open("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(CORREO) + "&su=" + a + "&body=" + t, "_blank", "noopener");
      else location.href = "mailto:" + CORREO + "?subject=" + a + "&body=" + t;
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form._honey.value || !valido()) return;
    enviar.disabled = true; decir("Enviando…");
    fetch("https://formsubmit.co/ajax/" + encodeURIComponent(DESTINO_ENVIO), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        nombre: form.nombre.value.trim(), email: form.email.value.trim(), telefono: form.telefono.value.trim(),
        mensaje: form.mensaje.value.trim(), _subject: ASUNTO, _replyto: form.email.value.trim(), _template: "table"
      })
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok || String(j.success) !== "true") throw new Error("envio"); });
    }).then(function () {
      form.reset(); decir("Mensaje enviado. Te responderemos al correo que indicaste.", "es-ok");
    }).catch(function () {
      decir("No se pudo enviar. Usa Gmail o tu aplicación de correo: tu mensaje ya va incluido.", "es-error");
    }).then(function () { enviar.disabled = false; });
  });
})();
