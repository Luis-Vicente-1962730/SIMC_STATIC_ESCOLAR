document.addEventListener("DOMContentLoaded", () => {

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");

  const header = document.querySelector(".site-header");
  const root = document.documentElement;
  // El panel del menú empieza justo debajo del encabezado
  const positionMenu = () =>
    root.style.setProperty("--nav-top", header.getBoundingClientRect().bottom + "px");

  const setMenu = (open) => {
    if (open) positionMenu();
    nav.classList.toggle("is-open", open);
    root.classList.toggle("menu-open", open); // bloquea el scroll de la página de fondo
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    toggle.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
  };

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => {
    if (nav.classList.contains("is-open")) positionMenu();
  });
  window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });

  /* ---------- Altura real del pie de página (para que Contacto + pie llenen la pantalla) ---------- */
  const footerEl = document.querySelector(".site-footer");
  const syncFooterHeight = () =>
    root.style.setProperty("--footer-h", Math.floor(footerEl.getBoundingClientRect().height) - 2 + "px");
  syncFooterHeight();
  window.addEventListener("resize", syncFooterHeight);
  window.addEventListener("load", syncFooterHeight);

  /* ---------- Mensajes rotativos de la barra superior ---------- */
  const messages = [
    "Distribuidor autorizado de marcas líderes",
    "19 años impulsando la automatización industrial",
    "Cobertura y envíos a todo México"
  ];
  const slider = document.getElementById("message-slider");
  let current = 0;

  setInterval(() => {
    slider.style.opacity = 0;
    setTimeout(() => {
      current = (current + 1) % messages.length;
      slider.textContent = messages[current];
      slider.style.opacity = 1;
    }, 400);
  }, 3500);

  /* ---------- Botón "volver arriba" ---------- */
  const btnTop = document.querySelector(".btn-top");
  const onScroll = () => btnTop.classList.toggle("is-visible", window.scrollY > 600);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Resaltar la sección activa en el menú ---------- */
  const links = [...document.querySelectorAll(".menu a[href^='#']:not(.btn)")];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          const active = a.getAttribute("href") === "#" + entry.target.id;
          a.classList.toggle("is-active", active);
          if (active) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => observer.observe(s));
  }

  /* ---------- Formulario de cotización (Formspree) ---------- */
  const form = document.getElementById("quote-form");
  const submitBtn = document.getElementById("quote-submit");
  const status = document.getElementById("form-status");
  const label = submitBtn.querySelector(".btn-label");
  const originalLabel = label.textContent;

  const showStatus = (type, text) => {
    status.className = "form-status is-" + type;
    status.textContent = text;
    status.focus();
  };

  /* ---------- Validaciones del formulario ---------- */
  const fields = {
    nombre: document.getElementById("nombre"),
    telefono: document.getElementById("telefono"),
    email: document.getElementById("email"),
    mensaje: document.getElementById("mensaje")
  };

  const errorBox = (input) => document.getElementById(input.id + "-error");

  const setError = (input, text) => {
    errorBox(input).textContent = text;
    input.setAttribute("aria-invalid", "true");
  };
  const clearError = (input) => {
    errorBox(input).textContent = "";
    input.removeAttribute("aria-invalid");
  };

  // Nombre o empresa: solo letras (con acentos y ñ), espacios y . , ' & - /
  const NAME_DISALLOWED = /[^\p{L}\s.,'’&\-\/]/gu;
  const NAME_BAD = /[^\p{L}\s.,'’&\-\/]/u;
  // Teléfono: dígitos, espacios, guiones, puntos y paréntesis; "+" solo al inicio
  const PHONE_DISALLOWED = /[^\d\s()\-.+]/g;
  const PHONE_BAD = /[^\d\s()\-.+]/;

  const validators = {
    nombre(value) {
      if (!value) return "Escriba su nombre o el de su empresa.";
      if (/\d/.test(value)) return "El nombre no puede contener números.";
      if (NAME_BAD.test(value)) return "Use solo letras en el nombre.";
      if ((value.match(/\p{L}/gu) || []).length < 2) return "El nombre debe tener al menos 2 letras.";
      return "";
    },
    telefono(value) {
      if (!value) return "Escriba un número de teléfono.";
      if (/[A-Za-zÀ-ÿ]/.test(value)) return "El teléfono no puede contener letras.";
      if (PHONE_BAD.test(value)) return "Use solo números en el teléfono.";
      if (value.lastIndexOf("+") > 0) return "El signo + solo puede ir al inicio del número.";
      const digits = value.replace(/\D/g, "");
      if (/^(\d)\1+$/.test(digits)) return "Escriba un número de teléfono válido.";
      const msg10 = "El teléfono debe tener 10 dígitos sin contar el código de país (lada + número), por ejemplo 81 1234 5678.";
      if (value.startsWith("+")) {
        if (digits.startsWith("52")) {
          // México: +52 (y el 1 antiguo de celulares) seguido de 10 dígitos
          let national = digits.slice(2);
          if (national.length === 11 && national.startsWith("1")) national = national.slice(1);
          if (national.length !== 10) return msg10;
        } else if (digits.startsWith("1")) {
          // EE. UU. y Canadá: +1 seguido de 10 dígitos
          if (digits.length !== 11) return "El teléfono debe tener 10 dígitos después del +1.";
        } else if (digits.length < 10 || digits.length > 15) {
          return "Revise el número: con código de país debe tener entre 10 y 15 dígitos.";
        }
      } else {
        // Sin "+": 10 dígitos, o con el 52 de México por delante
        let national = digits;
        if (national.startsWith("52") && (national.length === 12 || national.length === 13)) {
          national = national.slice(2);
          if (national.length === 11 && national.startsWith("1")) national = national.slice(1);
        }
        if (national.length !== 10) return msg10;
      }
      return "";
    },
    email(value) {
      if (!value) return "Escriba su correo electrónico.";
      if (/\s/.test(value)) return "El correo no debe llevar espacios.";
      if (!/^[A-Za-z0-9._%+\-]+@[A-Za-z0-9](?:[A-Za-z0-9\-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9\-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(value) || value.includes(".."))
        return "Escriba un correo válido, por ejemplo nombre@empresa.com.";
      return "";
    },
    mensaje(value) {
      if (!value) return "Escriba su mensaje.";
      if (value.length < 10) return "Cuéntenos un poco más (mínimo 10 caracteres).";
      if (!/[\p{L}\d]/u.test(value)) return "El mensaje debe incluir texto.";
      return "";
    }
  };

  const validateField = (key) => {
    const input = fields[key];
    const message = validators[key](input.value.trim());
    if (message) setError(input, message);
    else clearError(input);
    return !message;
  };

  // Quita caracteres no permitidos mientras la persona escribe o pega, sin mover el cursor
  const sanitize = (input, regex, message) => {
    const before = input.value;
    const caret = input.selectionStart;
    const cleaned = before.replace(regex, "");
    if (cleaned === before) return false;
    const newCaret = caret === null ? cleaned.length : before.slice(0, caret).replace(regex, "").length;
    input.value = cleaned;
    input.setSelectionRange(newCaret, newCaret);
    setError(input, message);
    return true;
  };

  // Aplica una transformación al texto conservando la posición del cursor
  const normalize = (input, fn) => {
    const value = input.value;
    const next = fn(value);
    if (next === value) return;
    const caret = input.selectionStart === null ? next.length : fn(value.slice(0, input.selectionStart)).length;
    input.value = next;
    input.setSelectionRange(caret, caret);
  };

  const touched = new Set();
  const hintTimers = new Map();

  // Muestra el aviso unos segundos tras bloquear un carácter y luego lo retira si el campo es válido
  const flashHint = (input, key) => {
    clearTimeout(hintTimers.get(key));
    hintTimers.set(key, setTimeout(() => {
      hintTimers.delete(key);
      if (touched.has(key)) validateField(key);
      else clearError(input);
    }, 2800));
  };

  fields.nombre.addEventListener("input", (e) => {
    if (e.isComposing) return;
    // Los números y símbolos se bloquean al escribirlos o pegarlos
    const removed = sanitize(fields.nombre, NAME_DISALLOWED, "El nombre solo puede llevar letras (sin números ni símbolos).");
    normalize(fields.nombre, (v) => v.replace(/^\s+/, "").replace(/\s{2,}/g, " "));
    if (removed) flashHint(fields.nombre, "nombre");
    else if (!hintTimers.has("nombre")) { if (touched.has("nombre")) validateField("nombre"); else clearError(fields.nombre); }
  });

  fields.telefono.addEventListener("input", (e) => {
    if (e.isComposing) return;
    let removed = sanitize(fields.telefono, PHONE_DISALLOWED, "El teléfono solo puede llevar números.");
    // "+" solo al inicio
    const v = fields.telefono.value;
    if (v.lastIndexOf("+") > 0) {
      fields.telefono.value = v[0] === "+" ? "+" + v.slice(1).replace(/\+/g, "") : v.replace(/\+/g, "");
      setError(fields.telefono, "El signo + solo puede ir al inicio del número.");
      removed = true;
    }
    normalize(fields.telefono, (s) => s.replace(/^\s+/, "").replace(/\s{2,}/g, " "));
    if (removed) flashHint(fields.telefono, "telefono");
    else if (!hintTimers.has("telefono")) { if (touched.has("telefono")) validateField("telefono"); else clearError(fields.telefono); }
  });

  fields.email.addEventListener("input", () => {
    fields.email.value = fields.email.value.replace(/\s/g, "");
    if (touched.has("email")) validateField("email");
    else clearError(fields.email);
  });

  fields.mensaje.addEventListener("input", () => {
    if (touched.has("mensaje")) validateField("mensaje");
  });

  Object.keys(fields).forEach((key) => {
    fields[key].addEventListener("blur", () => {
      if (!fields[key].value.trim() && !touched.has(key)) return; // no regañar a quien solo pasó por el campo
      touched.add(key);
      validateField(key);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = "";

    // Limpia espacios sobrantes antes de validar y de enviar
    Object.values(fields).forEach((input) => { input.value = input.value.trim(); });
    fields.nombre.value = fields.nombre.value.replace(/\s{2,}/g, " ");

    let firstInvalid = null;
    Object.keys(fields).forEach((key) => {
      touched.add(key);
      if (!validateField(key) && !firstInvalid) firstInvalid = fields[key];
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (form.action.includes("TU_ID_FORMSPREE")) {
      console.warn("Falta configurar el ID de Formspree en el atributo action del formulario.");
      showStatus("error", "El formulario aún no está configurado. Por favor llámenos al 81 2711-6068 o escríbanos por chat.");
      return;
    }

    submitBtn.disabled = true;
    label.textContent = "Enviando…";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });

      if (response.ok) {
        form.reset();
        touched.clear();
        Object.values(fields).forEach(clearError);
        showStatus("success", "¡Gracias! Recibimos su solicitud y nos pondremos en contacto con usted.");
      } else {
        const data = await response.json().catch(() => ({}));
        const detail = data.errors ? data.errors.map((err) => err.message).join(" ") + " " : "";
        showStatus("error", detail + "No pudimos enviar su mensaje. Inténtelo de nuevo o llámenos al 81 2711-6068.");
      }
    } catch (err) {
      showStatus("error", "No pudimos enviar su mensaje. Revise su conexión e inténtelo de nuevo, o llámenos al 81 2711-6068.");
    } finally {
      submitBtn.disabled = false;
      label.textContent = originalLabel;
    }
  });
});
