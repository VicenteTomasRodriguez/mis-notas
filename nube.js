/*
  Cuentas con Google y sincronización de notas (Firebase).
  Sin sesión: las notas quedan en este navegador (clave misNotas.v1).
  Con sesión: copia local propia de la cuenta + documento usuarios/{uid}.
  Usa de index.html: data, KEY, claveLocal, usarDatos, alGuardar, avisar.
*/
"use strict";
(() => {
  const VERSION = "12.6.0";
  const boton = document.querySelector("#cuenta");
  const linea = document.querySelector("#sync");

  const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const poner = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const parsear = t => { try { const d = JSON.parse(t); return d && typeof d.ramos === "object" && d.ramos ? d : null; } catch (e) { return null; } };
  const hayNotas = d => !!d && (Array.isArray(d.ocultos) || Object.values(d.ramos).some(s =>
    s.examen || s.repechaje || s.asistencia || Object.values(s.notas || {}).some(a => a.some(Boolean))));

  const estado = t => { linea.textContent = t; linea.hidden = !t; };
  const bloquear = si => { document.querySelector("#vista").inert = si; document.querySelector(".tools").inert = si; };

  function cargar(archivo) {
    return new Promise((ok, mal) => {
      const s = document.createElement("script");
      s.src = `https://www.gstatic.com/firebasejs/${VERSION}/${archivo}.js`;
      s.onload = ok; s.onerror = mal;
      document.head.append(s);
    });
  }

  async function iniciar() {
    const config = window.FIREBASE_CONFIG;
    if (!config || location.protocol === "file:") return;
    try {
      if (!window.firebase) for (const a of ["firebase-app-compat", "firebase-auth-compat", "firebase-firestore-compat"]) await cargar(a);
      firebase.initializeApp(config);
    } catch (e) { estado("No se pudo cargar el inicio de sesión. Revisa tu conexión y recarga."); return; }

    const auth = firebase.auth(), db = firebase.firestore();
    let sesion = null;   /* datos de la cuenta activa */

    function marcarPendiente(s, si) { poner(s.pend, si ? "1" : null); }

    async function subir(s) {
      clearTimeout(s.reloj); s.reloj = null;
      const texto = JSON.stringify(data), n = s.cambios;
      s.ultimo = texto;
      estado(navigator.onLine ? "Guardando…" : "Sin conexión: se subirá al reconectar.");
      try {
        await s.ref.set({ datos: texto, actualizado: firebase.firestore.FieldValue.serverTimestamp() });
        if (s !== sesion) return true;
        if (n === s.cambios) { marcarPendiente(s, false); estado("✓ Guardado en tu cuenta"); }
        return true;
      } catch (e) {
        if (s === sesion) estado("No se pudo guardar en tu cuenta. Quedó una copia en este navegador.");
        return false;
      }
    }

    /* primera respuesta real del servidor: decide quién manda */
    async function conciliar(s, remoto) {
      s.listo = true;
      if (leer(s.pend) && s.teniaCopia) { bloquear(false); await subir(s); return; }
      const anonimo = parsear(leer(KEY));
      if (remoto != null && (hayNotas(parsear(remoto)) || !hayNotas(anonimo))) { aplicar(s, remoto); bloquear(false); return; }
      /* cuenta nueva o todavía vacía */
      const llevar = hayNotas(anonimo) &&
        confirm("Tu cuenta aún no tiene notas. ¿Pasar a tu cuenta las notas guardadas en este navegador?\n\nAcepta solo si son tuyas.");
      if (!llevar && remoto != null) { aplicar(s, remoto); bloquear(false); return; }
      usarDatos(llevar ? anonimo : { ramos: {}, tema: data.tema });
      poner(claveLocal, JSON.stringify(data));
      marcarPendiente(s, true); s.teniaCopia = true; bloquear(false);
      /* se borran las notas sin cuenta solo cuando ya están en la nube */
      if (await subir(s) && llevar) poner(KEY, null);
    }

    function aplicar(s, texto) {
      const d = parsear(texto);
      if (!d) { estado("Los datos de tu cuenta no se pudieron leer."); return; }
      s.ultimo = texto; s.teniaCopia = true;
      poner(claveLocal, texto); marcarPendiente(s, false);
      usarDatos(d);
      estado("✓ Sincronizado con tu cuenta");
    }

    function entrarComo(user) {
      const clave = KEY + "." + user.uid;
      const copia = parsear(leer(clave));
      const s = sesion = { ref: db.collection("usuarios").doc(user.uid), pend: clave + ".pend",
        teniaCopia: !!copia, listo: false, cambios: 0, reloj: null, ultimo: null };
      claveLocal = clave;
      usarDatos(copia || { ramos: {}, tema: data.tema });
      /* sin copia local no se deja editar hasta saber qué hay en la cuenta */
      bloquear(!copia);
      estado("Cargando tu cuenta…");
      alGuardar = () => {
        s.cambios++; marcarPendiente(s, true);
        if (!s.listo) return;
        clearTimeout(s.reloj);
        s.reloj = setTimeout(() => subir(s), 900);
      };
      s.dejar = s.ref.onSnapshot({ includeMetadataChanges: true }, doc => {
        if (s !== sesion || doc.metadata.fromCache || doc.metadata.hasPendingWrites) return;
        const remoto = doc.exists ? doc.data().datos : null;
        if (!s.listo) conciliar(s, remoto);
        else if (remoto != null && remoto !== s.ultimo && !leer(s.pend)) aplicar(s, remoto); /* cambio desde otro equipo */
      }, () => {
        bloquear(false);
        if (!s.teniaCopia) auth.signOut();
        estado("");
        avisar("No se pudo acceder a tu cuenta. Inténtalo más tarde.");
      });
      boton.textContent = "Cerrar sesión";
      boton.title = user.email || "";
    }

    function salirDeCuenta() {
      if (sesion) { sesion.dejar && sesion.dejar(); clearTimeout(sesion.reloj); sesion = null; }
      alGuardar = null;
      claveLocal = KEY;
      usarDatos(parsear(leer(KEY)) || { ramos: {}, tema: data.tema });
      bloquear(false); estado("");
      boton.textContent = "Entrar con Google";
      boton.title = "";
    }

    async function cerrarSesion() {
      const s = sesion;
      if (leer(s.pend)) {
        const subido = s.listo && await Promise.race([subir(s), new Promise(r => setTimeout(r, 5000, false))]);
        if (!subido && !confirm("Hay cambios que aún no se suben. Quedarán en este navegador y se subirán la próxima vez que entres. ¿Cerrar sesión?")) return;
      }
      const copia = claveLocal, limpio = !leer(s.pend);
      await auth.signOut();
      /* en un computador compartido no queda copia de la cuenta */
      if (limpio) poner(copia, null);
    }

    boton.onclick = async () => {
      if (sesion) return cerrarSesion();
      try { await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
      catch (e) {
        if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
        avisar(e.code === "auth/popup-blocked" ? "El navegador bloqueó la ventana de Google. Permite ventanas emergentes y reintenta."
          : "No se pudo iniciar sesión. Si abriste el enlace dentro de otra app (Instagram, WhatsApp), ábrelo en Chrome o Safari.");
      }
    };

    addEventListener("online", () => { if (sesion && sesion.listo && leer(sesion.pend)) subir(sesion); });
    auth.onAuthStateChanged(user => {
      document.querySelector("#aviso").hidden = true;
      if (user) entrarComo(user); else if (sesion) salirDeCuenta();
      boton.hidden = false;
    });
    boton.textContent = "Entrar con Google";
  }

  window.iniciarNube = iniciar;
  iniciar();
})();
