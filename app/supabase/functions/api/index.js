// Se genera con «npm run servidor». El código que se edita está en la carpeta servidor.

// servidor/almacen.ts
var MESES_SESION = 180 * 864e5;
function enMemoria(ahora = () => /* @__PURE__ */ new Date()) {
  const datos = /* @__PURE__ */ new Map(), sesiones = /* @__PURE__ */ new Map(), cola = [], t = () => ahora().getTime();
  const vivo = (k) => {
    const x = datos.get(k);
    return x && x.vence > t() ? x : null;
  };
  return {
    async lee(k) {
      const x = vivo(k);
      return x ? JSON.parse(x.v) : null;
    },
    async pon(k, v2, s) {
      datos.set(k, { v: JSON.stringify(v2), vence: t() + s * 1e3 });
    },
    async borra(k) {
      datos.delete(k);
    },
    async suma(k, s) {
      const x = vivo(k), n = x ? Number(x.v) + 1 : 1;
      datos.set(k, { v: String(n), vence: x?.vence ?? t() + s * 1e3 });
      return n;
    },
    async candado(k, s) {
      if (vivo(k)) return false;
      datos.set(k, { v: "1", vence: t() + s * 1e3 });
      return true;
    },
    sesion: {
      async crea(h, contacto) {
        sesiones.set(h, { contacto, usada: t() });
      },
      async lee(h) {
        const s = sesiones.get(h);
        if (!s || t() - s.usada > MESES_SESION) return null;
        s.usada = t();
        return s.contacto;
      },
      async borra(h) {
        sesiones.delete(h);
      },
      async borraTodas(c) {
        for (const [h, s] of sesiones) if (s.contacto === c) sesiones.delete(h);
      },
      async mueve(de, a) {
        for (const s of sesiones.values()) if (s.contacto === de) s.contacto = a;
      }
    },
    espera: {
      async pon(x) {
        if (!cola.some((y) => y.contacto === x.contacto && y.clase === x.clase)) cola.push({ ...x });
      },
      async quita(c, clase) {
        for (let i = cola.length - 1; i >= 0; i--) if (cola[i].contacto === c && (!clase || cola[i].clase === clase)) cola.splice(i, 1);
      },
      async de(c) {
        return cola.filter((x) => x.contacto === c && Date.parse(x.inicia) > t());
      },
      async enClase(clase) {
        return cola.filter((x) => x.clase === clase);
      },
      async clases() {
        return [...new Set(cola.filter((x) => Date.parse(x.inicia) > t()).map((x) => x.clase))];
      }
    },
    async limpia() {
      for (const k of datos.keys()) if (!vivo(k)) datos.delete(k);
      for (let i = cola.length - 1; i >= 0; i--) if (Date.parse(cola[i].inicia) <= t()) cola.splice(i, 1);
    }
  };
}

// compartido/campos.ts
var CAMPOS = {
  meta: ["App Meta", "TEXT"],
  freno: ["App Freno", "TEXT"],
  talla: ["App Talla", "TEXT"],
  dias: ["App D\xEDas fijos", "TEXT"],
  hora: ["App Hora fija", "TEXT"],
  diasDesde: ["App D\xEDas fijos desde", "DATE"],
  plan: ["App Plan", "TEXT"],
  pagado: ["App Pagado hasta", "DATE"],
  pausa: ["App Pausa hasta", "DATE"],
  desde: ["App Socio desde", "DATE"],
  cancelo: ["App Cancelaci\xF3n", "DATE"],
  prueba: ["App Clase de prueba", "TEXT"],
  hits: ["App HITs", "NUMERICAL"],
  extra: ["App HITs extra", "NUMERICAL"],
  clases: ["App Clases", "NUMERICAL"],
  corazones: ["App Corazones", "NUMERICAL"],
  ultima: ["App \xDAltima clase", "DATE"],
  faltas: ["App Faltas seguidas", "NUMERICAL"],
  entregados: ["App Premios entregados", "TEXT"],
  carta: ["App Carta", "LARGE_TEXT"],
  respuesta: ["App Carta respuesta", "LARGE_TEXT"],
  archivo: ["App Carta archivo", "FILE_UPLOAD"],
  cartaFecha: ["App Carta fecha", "DATE"],
  frase: ["App Frase de su carta", "LARGE_TEXT"],
  palabras: ["App Usar mis palabras", "TEXT"],
  mandar: ["App Mandar mi carta", "TEXT"],
  llamadas: ["App Grabar llamadas", "TEXT"],
  fotos: ["App Usar mis fotos", "TEXT"],
  titular: ["App Cuenta de", "TEXT"],
  familia: ["App Familia", "TEXT"],
  cobro: ["App Cobro", "TEXT"],
  nacimiento: ["App Nacimiento", "DATE"],
  privacidad: ["App Acept\xF3 privacidad", "DATE"]
};
var VALORES = {
  codigo: "App C\xF3digo de entrada",
  whatsapp: "App WhatsApp",
  tienda: "App Tienda",
  sitio: "App P\xE1gina",
  tarjeta: "App Cambiar tarjeta",
  abre: "App Apertura de cartas",
  cerrados: "App D\xEDas cerrados",
  fundadorHasta: "App Fundador hasta",
  fundadorLugares: "App Fundador lugares",
  liga_elite: "App Liga \xC9lite",
  liga_fundador: "App Liga Fundador",
  liga_comercial: "App Liga Comercial",
  liga_2x1: "App Liga 2x1",
  liga_kids: "App Liga Kids",
  precio_elite: "App Precio \xC9lite",
  precio_fundador: "App Precio Fundador",
  precio_comercial: "App Precio Comercial",
  precio_2x1: "App Precio 2x1",
  precio_kids: "App Precio Kids"
};
var llaveDe = (nombre) => nombre.trim().replace(/\s+/g, "_").replace(/\W/g, "").toLowerCase();
var ETIQUETAS = {
  cuenta: "app-cuenta",
  nueva: "app-sin-confirmar",
  carta: "app-carta",
  pausa: "app-pausa",
  cancelar: "app-cancelar",
  horario: "app-horario",
  platicar: "app-platicar",
  borrar: "app-borrar",
  premio: "app-premio",
  kids: "app-kids",
  libre: "app-lugar-libre"
};

// compartido/fechas.ts
var ZONA = "America/Mexico_City";
var formato = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23"
});
var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
var DIAS = ["lunes", "martes", "mi\xE9rcoles", "jueves", "viernes", "s\xE1bado", "domingo"];
var dos = (n) => String(n).padStart(2, "0");
function local(d) {
  const p = {};
  for (const x of formato.formatToParts(d)) p[x.type] = x.value;
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
var fechaDe = (d) => local(new Date(d)).fecha;
var horaDe = (d) => local(new Date(d)).hora;
var utc = (fecha, hora = "00:00") => Date.parse(`${fecha}T${hora}:00Z`);
function instante(fecha, hora) {
  const meta = utc(fecha, hora);
  let t = meta + 6 * 36e5;
  const l = local(new Date(t));
  t += meta - utc(l.fecha, l.hora);
  return new Date(t);
}
var masDias = (fecha, n) => new Date(utc(fecha) + n * 864e5).toISOString().slice(0, 10);
var diasEntre = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
var diaDelMes = (fecha) => Number(fecha.slice(8, 10));
function masMeses(fecha, n, dia2 = diaDelMes(fecha)) {
  const m = Number(fecha.slice(0, 4)) * 12 + Number(fecha.slice(5, 7)) - 1 + n;
  const [a, mes] = [Math.floor(m / 12), m % 12 + 1];
  const ultimo = new Date(Date.UTC(a, mes, 0)).getUTCDate();
  return `${a}-${dos(mes)}-${dos(Math.min(dia2, ultimo))}`;
}
var diaSemana = (fecha) => (new Date(utc(fecha)).getUTCDay() + 6) % 7 + 1;
var textoFecha = (f) => `${diaDelMes(f)} de ${MESES[Number(f.slice(5, 7)) - 1]}`;
var textoFechaAnio = (f) => `${textoFecha(f)} de ${f.slice(0, 4)}`;
var textoLargo = (f) => `${DIAS[diaSemana(f) - 1]} ${textoFecha(f)}`;
function textoHora(h) {
  const [a, b] = h.split(":").map(Number);
  return `${a % 12 || 12}:${dos(b)} ${a < 12 ? "am" : "pm"}`;
}
var pesos = (n) => "$" + n.toLocaleString("en-US");

// servidor/ghl.ts
var FalloGhl = class extends Error {
  estado;
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
};
function momento(x) {
  if (typeof x === "number") return new Date(x);
  const t = String(x), m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(t);
  return m ? instante(m[1], m[2]) : new Date(/^\d{12,}$/.test(t) ? Number(t) : t);
}
var espera = (ms) => new Promise((s) => setTimeout(s, ms));
function crearGhl({ token, lugar, raiz = "https://services.leadconnectorhq.com", pide = (u, o) => fetch(u, o), duerme = espera, remitente }) {
  async function manda(metodo, ruta, { query, cuerpo, forma, version = "2021-07-28" } = {}) {
    const u = new URL(raiz + ruta);
    for (const [k, v2] of Object.entries(query ?? {})) if (v2 !== void 0 && v2 !== null) u.searchParams.set(k, String(v2));
    for (let vez = 0; ; vez++) {
      let r = null, falla = null;
      try {
        r = await pide(u.href, {
          method: metodo,
          signal: AbortSignal.timeout(forma ? 45e3 : 12e3),
          ...forma ? { body: forma } : cuerpo !== void 0 ? { body: JSON.stringify(cuerpo) } : {},
          headers: { authorization: `Bearer ${token}`, version, accept: "application/json", ...cuerpo !== void 0 ? { "content-type": "application/json" } : {} }
        });
      } catch (e) {
        falla = e;
      }
      if (r?.ok) return r;
      const otra = vez < 3 && (r?.status === 429 || metodo !== "POST" && (!r || r.status >= 500));
      if (!otra) {
        if (!r) throw new FalloGhl(0, `Go High Level no contest\xF3 en ${metodo} ${sinIds(ruta)}: ${falla instanceof Error ? falla.message : String(falla)}`);
        throw new FalloGhl(r.status, `Go High Level respondi\xF3 ${r.status} en ${metodo} ${sinIds(ruta)}: ${(await r.text()).slice(0, 200)}`);
      }
      await r?.body?.cancel();
      await duerme([500, 1500, 3500][vez] + Math.random() * 300);
    }
  }
  const sinIds = (ruta) => ruta.replace(/\/[A-Za-z0-9_-]{12,}/g, "/\u2026");
  const json = async (metodo, ruta, x) => await (await manda(metodo, ruta, x)).json();
  const de = { altId: lugar, altType: "location" };
  return {
    lugar,
    /** Para lo que solo usa scripts/prepara.ts. */
    llama: json,
    /** Nulo cuando ya no existe: lo borraron o lo unieron con otro. */
    async contacto(id) {
      try {
        return (await json("GET", `/contacts/${encodeURIComponent(id)}`)).contact;
      } catch (e) {
        if (e instanceof FalloGhl && [400, 404, 422].includes(e.estado)) return null;
        throw e;
      }
    },
    async repetido(x) {
      return (await json("GET", "/contacts/search/duplicate", { query: { locationId: lugar, ...x } })).contact ?? null;
    },
    creaContacto: async (x) => (await json("POST", "/contacts/", { cuerpo: { locationId: lugar, ...x } })).contact,
    cambiaContacto: async (id, x) => {
      await manda("PUT", `/contacts/${id}`, { cuerpo: x });
    },
    borraContacto: async (id) => {
      await manda("DELETE", `/contacts/${id}`);
    },
    ponEtiquetas: async (id, tags) => {
      await manda("POST", `/contacts/${id}/tags`, { cuerpo: { tags } });
    },
    quitaEtiquetas: async (id, tags) => {
      await manda("DELETE", `/contacts/${id}/tags`, { cuerpo: { tags } });
    },
    busca: (filters, pageLimit, searchAfter) => json("POST", "/contacts/search", { cuerpo: { locationId: lugar, pageLimit, filters, ...searchAfter ? { searchAfter } : {} } }),
    citasDe: async (id) => (await json("GET", `/contacts/${id}/appointments`)).events ?? [],
    tarea: async (id, x) => {
      await manda("POST", `/contacts/${id}/tasks`, { cuerpo: { ...x, completed: false } });
    },
    nota: async (id, body) => {
      await manda("POST", `/contacts/${id}/notes`, { cuerpo: { body } });
    },
    calendarios: async () => (await json("GET", "/calendars/", { query: { locationId: lugar, showDrafted: true } })).calendars ?? [],
    async libres(calendario, desde, hasta) {
      const r = await json("GET", `/calendars/${calendario}/free-slots`, { query: { startDate: desde.getTime(), endDate: hasta.getTime(), timezone: "America/Mexico_City" } });
      return Object.entries(r).flatMap(([k, v2]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v2 === "object" ? v2.slots ?? [] : []);
    },
    eventos: async (calendarId, desde, hasta) => (await json("GET", "/calendars/events", { query: { locationId: lugar, calendarId, startTime: desde.getTime(), endTime: hasta.getTime() } })).events ?? [],
    creaCita: (x) => json("POST", "/calendars/events/appointments", { cuerpo: { locationId: lugar, toNotify: true, ...x } }),
    estadoCita: async (id, appointmentStatus) => {
      await manda("PUT", `/calendars/events/appointments/${id}`, { cuerpo: { appointmentStatus, toNotify: true } });
    },
    persona: async (id) => json("GET", `/users/${id}`),
    campos: async () => (await json("GET", `/locations/${lugar}/customFields`, { query: { model: "contact" } })).customFields ?? [],
    valores: async () => (await json("GET", `/locations/${lugar}/customValues`)).customValues ?? [],
    suscripciones: async (contactId) => (await json("GET", "/payments/subscriptions", { query: { ...de, contactId, limit: 20 } })).data ?? [],
    transacciones: async (contactId) => (await json("GET", "/payments/transactions", { query: { ...de, contactId, limit: 30 } })).data ?? [],
    correo: async (contactId, emailTo, subject, html) => {
      await manda("POST", "/conversations/messages", { cuerpo: { type: "Email", contactId, emailTo, subject, html, ...remitente ? { emailFrom: remitente } : {} } });
    },
    async subeArchivo(contactId, campo, id, archivo, nombre) {
      const forma = new FormData();
      forma.append(`${campo}_${id}`, archivo, nombre);
      await manda("POST", "/forms/upload-custom-files", { query: { contactId, locationId: lugar }, forma });
    },
    async bajaArchivo(url) {
      const u = new URL(url), dentro = u.origin === new URL(raiz).origin;
      const r = await pide(u.href, { signal: AbortSignal.timeout(3e4), headers: dentro ? { authorization: `Bearer ${token}`, version: "2021-07-28" } : {} });
      if (!r.ok) throw new FalloGhl(r.status, `No se pudo abrir un archivo de la carta: ${r.status}`);
      return r;
    }
  };
}
function idsDe(campos) {
  const hay = new Map(campos.flatMap((c) => [[llaveDe(c.name), c.id], ...c.fieldKey ? [[c.fieldKey.replace(/^contact\./, ""), c.id]] : []]));
  const ids = {}, faltan = [];
  for (const [k, [nombre]] of Object.entries(CAMPOS)) {
    const id = hay.get(llaveDe(nombre));
    if (id) ids[k] = id;
    else faltan.push(nombre);
  }
  return { ids, faltan };
}
function fichaDe(c, ids) {
  const por = new Map((c.customFields ?? []).map((x) => [x.id, x.value])), campos = {};
  for (const k of Object.keys(CAMPOS)) {
    const v2 = por.get(ids[k]);
    if (v2 === void 0 || v2 === null || v2 === "" || CAMPOS[k][1] === "FILE_UPLOAD") continue;
    campos[k] = CAMPOS[k][1] === "DATE" ? dia(v2) : typeof v2 === "string" ? v2 : String(v2);
  }
  const a = por.get(ids.archivo), nombre = [c.firstName, c.lastName].filter(Boolean).join(" ").trim() || (c.name ?? "").trim();
  return { id: c.id, nombre, correo: c.email?.toLowerCase() || null, whatsapp: c.phone || null, coachId: c.assignedTo || null, etiquetas: c.tags ?? [], creada: new Date(c.dateAdded), campos, archivos: a && typeof a === "object" ? archivosDe(a) : [] };
}
var dia = (v2) => (typeof v2 === "number" || /^\d{12,}$/.test(String(v2)) ? new Date(Number(v2)).toISOString() : String(v2)).slice(0, 10);
function archivosDe(a) {
  return Object.values(a).flatMap((x) => {
    const y = x;
    return y?.url ? [{ url: y.url, tipo: y.meta?.mimetype ?? "", nombre: y.meta?.originalname ?? "" }] : [];
  });
}
var paraCampos = (ids, x) => Object.entries(x).filter(([, v2]) => v2 !== void 0).map(([k, v2]) => ({ id: ids[k], fieldValue: v2 ?? "" }));

// compartido/reglas.ts
var HITS_POR_CLASE = 12;
var CORAZONES = 5;
var CORAZONES_KIDS = 4;
var MARGEN = 5;
var AVISO = 5;
var ANTICIPACION = 7;
var LUGARES_PRUEBA = 2;
var LLEGADA = { antes: 40, despues: 75 };
var ESPERA_MINIMA = 120;
var PREMIOS = [
  { hits: 100, cosa: "playera_ubkn", nombre: "Playera UBKN", nota: "Se entrega en recepci\xF3n" },
  { hits: 500, cosa: "reconocimiento", nombre: "Reconocimiento", nota: "Frente al grupo" },
  { hits: 1e3, cosa: "playera_negra", nombre: "Playera negra", nota: "No est\xE1 a la venta" }
];
function avance(total) {
  const s = PREMIOS.find((x) => total < x.hits);
  return { total, siguiente: s ? { hits: s.hits, nombre: s.nombre, faltan: s.hits - total } : null };
}
var metasCruzadas = (antes, despues) => PREMIOS.filter((x) => antes < x.hits && despues >= x.hits);
function estatusDe(m, hoy) {
  if (!m.hasta) return { clave: "prueba", entra: false, proximo: null, limite: null, automatico: false, fallo: false, termina: null, pausa: null };
  const base = { proximo: m.hasta, limite: masDias(m.hasta, MARGEN), automatico: m.automatico, fallo: false, termina: null, pausa: null }, debe = { ...base, fallo: m.fallo };
  if (m.cancelado) return { ...base, clave: hoy <= m.hasta ? "corriente" : "baja", entra: hoy <= m.hasta, termina: m.hasta, automatico: false };
  if (m.pausa && hoy < m.pausa) return { ...base, clave: "pausa", entra: false, pausa: m.pausa };
  if (m.detenido && hoy > m.hasta) return { ...base, clave: "pausa", entra: false };
  if (hoy < masDias(m.hasta, -AVISO)) return { ...base, clave: "corriente", entra: true };
  if (hoy < m.hasta || hoy === m.hasta && !m.fallo) return { ...debe, clave: "por_vencer", entra: true };
  if (hoy <= base.limite) return { ...debe, clave: "pendiente", entra: true };
  return diasEntre(m.hasta, hoy) > 45 ? { ...base, clave: "baja", entra: false } : { ...debe, clave: "vencido", entra: false };
}
function cubre(e, fecha) {
  if (e.clave === "prueba") return true;
  if (e.termina) return fecha <= e.termina;
  if (e.clave === "pausa") return e.pausa !== null && fecha >= e.pausa;
  return e.entra;
}
var lunesDe = (fecha) => masDias(fecha, 1 - diaSemana(fecha));
function semanas(dias, hoy, cuantas, tope) {
  const lunes = lunesDe(hoy);
  return Array.from({ length: cuantas }, (_, i) => {
    const a = masDias(lunes, -7 * i), b = masDias(a, 6);
    return { lunes: a, corazones: Math.min(tope, dias.filter((d) => d >= a && d <= b).length) };
  });
}
function faltas(x) {
  let n = 0;
  for (let d = x.ultima && x.ultima >= x.desde ? masDias(x.ultima, 1) : x.desde; d <= x.ayer && n < 99; d = masDias(d, 1)) if (x.fijos.includes(diaSemana(d)) && !x.cerrados.includes(d)) n++;
  return n;
}
function lugares(cupo, socios, pruebas, guardados = LUGARES_PRUEBA) {
  const libres = Math.max(0, cupo - socios - pruebas);
  return { prueba: Math.min(libres, Math.max(0, guardados - pruebas)), socio: Math.max(0, Math.min(libres, cupo - socios - Math.max(pruebas, guardados))) };
}
function telefono(x) {
  const mas = x.trim().startsWith("+"), d = x.replace(/\D/g, "");
  if (d.length === 10 && !mas) return "+52" + d;
  if (d.startsWith("521") && d.length === 13) return "+52" + d.slice(3);
  if (d.startsWith("52") && d.length === 12) return "+" + d;
  return mas && !d.startsWith("52") && d.length >= 8 && d.length <= 15 ? "+" + d : null;
}
var sinAcentos = (x) => x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
var primerNombre = (x) => x.trim().split(/\s+/)[0] ?? "";
var correoBien = (x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x) && x.length <= 120;
var PLANES = [
  { clave: "elite", nombre: "\xC9lite", precio: "$17,999 al a\xF1o", detalle: "Pagas diez meses y entrenas doce. Incluye inscripci\xF3n, guantes y playera.", kids: false, monto: 17999, inscripcion: 0, meses: 12 },
  { clave: "fundador", nombre: "Fundador", precio: "$1,799 al mes", detalle: "Sin inscripci\xF3n y con el mismo precio por doce meses. Se cobra solo. Incluye guantes.", kids: false, monto: 1799, inscripcion: 0, meses: 1 },
  { clave: "comercial", nombre: "Comercial", precio: "$2,798 hoy", detalle: "Inscripci\xF3n de $999 y tu primer mes. Despu\xE9s, $1,799 al mes. Se cobra solo. Incluye guantes.", kids: false, monto: 1799, inscripcion: 999, meses: 1 },
  { clave: "2x1", nombre: "2x1", precio: "$2,298 hoy", detalle: "Por persona, si vienen dos. Inscripci\xF3n de $999 y tu primer mes. Despu\xE9s, $1,299 al mes. Se cobra solo.", kids: false, monto: 1299, inscripcion: 999, meses: 1 },
  { clave: "kids", nombre: "Kids", precio: "$2,298 hoy", detalle: "De lunes a jueves, 5:00 pm. Inscripci\xF3n de $999 y su primer mes. Despu\xE9s, $1,299 al mes. Se cobra solo.", kids: true, monto: 1299, inscripcion: 999, meses: 1 },
  { clave: "fighters", nombre: "Fighters", precio: "$1,499 al mes", detalle: "Para el equipo de pelea, por invitaci\xF3n. Se cobra solo.", kids: false, monto: 1499, inscripcion: 0, meses: 1, invitacion: true }
];
var GARANTIA = "tu primer mes";
var VISITAS_GARANTIA = 8;
function garantiaDe(x) {
  if (!GARANTIA || x.plan !== "Fundador" || !x.desde) return null;
  const hasta = masDias(x.desde, 27), antes = masMeses(x.desde, 1), van = x.dias.filter((d) => d >= x.desde && d <= hasta).length, lista = van >= VISITAS_GARANTIA;
  const aTiempo = x.cancelo ? x.cancelo < antes && x.hoy <= masDias(antes, 7) : x.hoy < antes;
  return x.hoy <= hasta || lista && aTiempo ? { van, hasta, antes, lista } : null;
}
function planDe(nombre, monto) {
  const n = sinAcentos(nombre ?? "");
  const clave = !n ? null : /\bkids?\b/.test(n) ? "kids" : /\bfighters?\b/.test(n) ? "fighters" : /\b2 ?x ?1\b/.test(n) ? "2x1" : /\bfundador/.test(n) ? "fundador" : /\b(elite|anual|ano)\b/.test(n) ? "elite" : /\b(comercial|mensual|mensualidad|mes)\b/.test(n) ? "comercial" : null;
  return PLANES.find((p) => p.clave === clave) ?? (monto ? PLANES.find((p) => p.clave !== "fundador" && (p.monto === monto || p.monto + p.inscripcion === monto)) : void 0) ?? null;
}

// servidor/servicio.ts
var Aviso = class extends Error {
  codigo;
  constructor(mensaje, codigo = "aviso") {
    super(mensaje);
    this.codigo = codigo;
  }
};
var SI = "S\xED";
var NO = "No";
var MIN = 6e4;
var hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
var texto = (x, max) => typeof x === "string" ? x.replace(/\u0000/g, "").trim().slice(0, max) : "";
var claseId = (cal, inicia) => `${cal}.${Math.round(inicia.getTime() / MIN).toString(36)}`;
function partesDe(clase) {
  const m = /^([A-Za-z0-9_-]{3,60})\.([0-9a-z]{4,8})$/.exec(clase);
  return m ? { cal: m[1], inicia: new Date(parseInt(m[2], 36) * MIN) } : null;
}
function conZona(d) {
  const f = fechaDe(d), h = horaDe(d), dif = Math.round((Date.parse(`${f}T${h}:00Z`) - d.getTime()) / MIN), a = Math.abs(dif);
  return `${f}T${h}:00${dif < 0 ? "-" : "+"}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}
var diasDe = (x) => {
  const t = sinAcentos(x ?? "");
  return DIAS.flatMap((d, i) => t.includes(sinAcentos(d)) ? [i + 1] : []);
};
var horaDeTexto = (x) => {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)?/i.exec(x ?? "");
  return m ? `${String(Number(m[1]) % 12 + (/pm/i.test(m[3] ?? "") ? 12 : 0)).padStart(2, "0")}:${m[2]}` : null;
};
var familiaDe = (x) => [...(x ?? "").matchAll(/([^,()]+)\(([\w-]+)\)/g)].map((m) => ({ nombre: m[1].trim(), id: m[2] }));
var numero = (x) => {
  const n = Number(x);
  return Number.isFinite(n) ? n : 0;
};
var mayor = (a, b) => a && b ? a > b ? a : b : a || b || null;
function situacion(x) {
  const s = String(x ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  return /^(active|trial|trialing|authorized)$/.test(s) ? "activo" : /^paused?$/.test(s) ? "pausado" : /^(scheduled|pending)$/.test(s) ? null : /^(cancel|complete|delete|end|expire|finish|inactive|incomplete_expired|terminat)/.test(s) ? "terminado" : "fallo";
}
function siguienteCobro(creado, meses, desde) {
  let n = meses;
  while (masMeses(creado, n) < desde) n += meses;
  return masMeses(creado, n);
}
function ultimoCobro(creado, meses, h) {
  let n = 0;
  while (masMeses(creado, n + meses) <= h) n += meses;
  return n ? masMeses(creado, n) : null;
}
function crearServicio({ ghl, almacen, ahora, config, anota = () => {
} }) {
  const hoy = () => fechaDe(ahora());
  const huella = async (x) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(config.sal + "|" + x)));
  async function copia(llave2, segundos, f) {
    const x = await almacen.lee(llave2);
    if (x) return x.v;
    const v2 = await f();
    await almacen.pon(llave2, { v: v2 }, segundos);
    return v2;
  }
  async function tope(llave2, maximo, segundos, mensaje = "Fueron muchos intentos. Espera un rato y vuelve a intentar.") {
    if (await almacen.suma("tope:" + llave2, segundos) > maximo) throw new Aviso(mensaje, "espera");
  }
  const comun = () => copia("comun", 180, async () => {
    const [campos, cals, vals] = await Promise.all([ghl.campos(), ghl.calendarios(), ghl.valores()]);
    const { ids, faltan } = idsDe(campos);
    if (faltan.length) throw new Error("Faltan campos en Go High Level: " + faltan.join(", "));
    const clases = cals.filter((c) => c.calendarType === "class_booking");
    const coaches = new Map(await Promise.all([...new Set(clases.flatMap((c) => c.teamMembers?.[0]?.userId ?? []))].map(async (id) => {
      const u = await ghl.persona(id).catch(() => null);
      return [id, u && u.roles?.role !== "admin" ? primerNombre(u.firstName || u.name || "") || null : null];
    })));
    const dicho = (x) => /coach:\s*([\p{L} ]{2,40})/iu.exec((x ?? "").replace(/<[^>]*>/g, "\n"))?.[1]?.trim().split(/\s{2,}/)[0] || null;
    const por = new Map(vals.map((v2) => [sinAcentos(v2.name).trim(), (v2.value ?? "").trim()])), valores = {};
    for (const [k, n] of Object.entries(VALORES)) {
      const v2 = por.get(sinAcentos(n));
      if (v2) valores[k] = v2;
    }
    return {
      ids,
      valores,
      calendarios: clases.map((c) => ({
        id: c.id,
        nombre: c.name.split(/\s+[·|–-]\s+/)[0].trim(),
        coach: dicho(c.description) ?? coaches.get(c.teamMembers?.[0]?.userId ?? "") ?? null,
        cupo: Number(c.appointmentPerSlot ?? c.appoinmentPerSlot ?? 1) || 1,
        minutos: (c.slotDuration ?? 60) * (c.slotDurationUnit === "hours" ? 60 : 1),
        kids: /kids/i.test(c.name),
        corre: /running|correr/i.test(c.name),
        activo: c.isActive !== false
      }))
    };
  });
  const crudas = () => copia("clases", 20, async () => {
    const { calendarios } = await comun(), desde = instante(hoy(), "00:00"), hasta = instante(masDias(hoy(), ANTICIPACION + 1), "00:00");
    const todas = await Promise.all(calendarios.filter((c) => c.activo).map(async (c) => {
      const [libres, eventos] = await Promise.all([ghl.libres(c.id, ahora(), hasta), ghl.eventos(c.id, desde, hasta)]);
      const por = /* @__PURE__ */ new Map();
      const de = (d) => {
        const id = claseId(c.id, d);
        if (!por.has(id)) por.set(id, { id, cal: c.id, inicia: d.toISOString(), fecha: fechaDe(d), hora: horaDe(d), socios: 0, pruebas: 0, abierta: false });
        return por.get(id);
      };
      for (const s of libres) de(momento(s)).abierta = true;
      for (const e of eventos) if (ocupa(e)) {
        const x = de(momento(e.startTime));
        if (/^prueba\b/i.test(e.title ?? "") || /^clase de prueba\b/i.test(e.notes ?? "")) x.pruebas++;
        else x.socios++;
      }
      return [...por.values()];
    }));
    return todas.flat().sort((a, b) => a.inicia.localeCompare(b.inicia) || a.cal.localeCompare(b.cal));
  });
  const estadoDe = (e) => (e.appointmentStatus ?? e.status ?? "").toLowerCase();
  const ocupa = (e) => !e.deleted && !["cancelled", "canceled", "invalid", "noshow"].includes(estadoDe(e));
  const libresDe = (x, cupo, prueba) => lugares(cupo, x.socios, x.pruebas)[prueba ? "prueba" : "socio"];
  function misCitas(eventos, calendarios) {
    const por = new Map(calendarios.map((c) => [c.id, c])), vistas = /* @__PURE__ */ new Map();
    for (const e of eventos) {
      const cal = por.get(e.calendarId), s = estadoDe(e);
      if (!cal || e.deleted || ["cancelled", "canceled", "invalid"].includes(s)) continue;
      const inicia = momento(e.startTime), clase = claseId(cal.id, inicia), estado = s === "showed" || s === "completed" ? "vino" : s === "noshow" ? "falto" : "apartada";
      if (!vistas.has(clase) || estado === "vino") vistas.set(clase, { cita: e.id, clase, cal, inicia, fecha: fechaDe(inicia), hora: horaDe(inicia), estado });
    }
    return [...vistas.values()].sort((a, b) => a.inicia.getTime() - b.inicia.getTime());
  }
  function estadoPago(x) {
    const s = String(x.status ?? "").toLowerCase(), monto = Number(x.amount ?? 0), devuelto = Number(x.amountRefunded ?? 0);
    if (devuelto > 0 && devuelto < monto) return "pagado";
    return devuelto > 0 || /^refund/.test(s) ? "devuelto" : /^(succe|paid|complet|partial)/.test(s) ? "pagado" : /^(fail|declin|cancel|reject|error)/.test(s) ? "fallido" : "pendiente";
  }
  const ultimos = /* @__PURE__ */ new Map(), dudosos = /* @__PURE__ */ new Set();
  async function cobros(contacto) {
    try {
      const r = await copia("cobros:" + contacto, 300, async () => {
        const [subs, tx] = await Promise.all([ghl.suscripciones(contacto), ghl.transacciones(contacto)]), h = hoy(), ids = new Set(subs.flatMap((s) => [s._id, s.subscriptionId ?? s._id]));
        const hechos = tx.map((t) => ({ sub: t.subscriptionId ?? null, monto: Number(t.amount ?? 0), plan: planDe(t.entitySourceName, Number(t.amount ?? 0)), estado: estadoPago(t), cuando: new Date(t.fulfilledAt || t.createdAt).getTime(), id: t._id })).sort((a, b) => a.cuando - b.cuando);
        const mensuales = subs.flatMap((s) => {
          let estado = situacion(s.status);
          if (!estado) return [];
          const creado = fechaDe(s.createdAt), monto = Number(s.amount ?? 0), plan = planDe(s.entitySourceName, monto), meses = plan?.meses ?? 1;
          const suyos = hechos.filter((x) => x.sub && ids.has(x.sub) ? x.sub === s._id || x.sub === s.subscriptionId : plan && x.plan?.clave === plan.clave && x.monto >= plan.monto / 2 && fechaDe(new Date(x.cuando)) >= masDias(creado, -1));
          const pago = suyos.findLast((x) => x.estado === "pagado"), visto = pago ? siguienteCobro(creado, meses, masDias(fechaDe(new Date(pago.cuando)), 2)) : null;
          if (estado === "activo" && suyos.some((x) => x.estado === "fallido" && x.cuando > (pago?.cuando ?? 0))) estado = "fallo";
          const hasta = estado === "activo" ? visto && visto >= h ? visto : siguienteCobro(creado, meses, h) : estado === "terminado" ? visto : visto ?? ultimoCobro(creado, meses, h);
          return [{ id: s._id, estado, hasta, visto: visto ?? hasta, plan: plan?.nombre ?? null, monto, creado, termina: s.subscriptionSnapshot?.cancel_at_period_end === true, solo: true }];
        });
        const anuales = [];
        for (const x of hechos) {
          if (x.sub || x.plan?.meses !== 12 || x.monto < x.plan.monto / 2 || x.estado !== "pagado") continue;
          const creado = fechaDe(new Date(x.cuando)), hasta = masMeses(mayor(anuales.at(-1)?.hasta, creado), 12);
          anuales.push({ id: x.id, estado: hasta >= h ? "activo" : "terminado", hasta, visto: hasta, plan: x.plan.nombre, monto: x.monto, creado, termina: false, solo: false });
        }
        return [...mensuales, ...anuales];
      });
      ultimos.set(contacto, r);
      dudosos.delete(contacto);
      return r;
    } catch (e) {
      anota("cobros", e);
      dudosos.add(contacto);
      return ultimos.get(contacto) ?? [];
    }
  }
  function pagadoDe(f, cs) {
    const x = f.campos, de = (e) => cs.filter((c2) => c2.estado === e && c2.hasta).sort((a, b) => b.hasta.localeCompare(a.hasta))[0];
    const c = de("activo") ?? de("pausado") ?? de("fallo") ?? de("terminado") ?? null, vive = c && c.estado !== "terminado" ? c : null;
    const aMano = Boolean(x.pagado && (!c || x.pagado > c.hasta));
    const nuevo = Boolean(vive && x.cancelo && (vive.creado > x.cancelo || vive.creado === x.cancelo && cs.some((y) => y !== vive && y.creado < x.cancelo)));
    const cancelado = Boolean(x.cancelo && !nuevo) || Boolean(vive?.termina) || Boolean(c && !vive && c.solo && !aMano);
    const plan = vive?.plan || planDe(x.plan)?.nombre || x.plan || c?.plan || null;
    return {
      suyo: vive,
      visto: mayor(x.pagado, c?.visto),
      plan,
      monto: vive?.monto || null,
      pagado: { plan, hasta: mayor(x.pagado, c?.hasta), pausa: x.pausa ?? null, detenido: c?.estado === "pausado", cancelado, fallo: c?.estado === "fallo" && !aMano, automatico: Boolean(vive?.solo) && !cancelado }
    };
  }
  async function cobroKids(f, titular) {
    const todos = (await cobros(titular.id)).filter((c) => c.plan === "Kids" && c.hasta).sort((a, b) => a.creado.localeCompare(b.creado)), mio = todos.find((c) => c.id === f.campos.cobro), libre = (l) => l.filter((c) => c !== mio && c.estado !== "terminado");
    if (mio && mio.estado !== "terminado" || !libre(todos).length) return mio ? [mio] : [];
    const familia = familiaDe(titular.campos.familia), otros = await Promise.all(familia.filter((x) => x.id !== f.id).map(async (x) => ({ id: x.id, cobro: (await ficha(x.id))?.campos.cobro ?? null, paga: await almacen.lee("paga:" + x.id) })));
    const sueltos = libre(todos).filter((c) => !otros.some((o) => o.cobro === c.id)), abrio = Boolean(await almacen.lee("paga:" + f.id));
    const turno = familia.find((x) => x.id === f.id ? !mio : !otros.find((o) => o.id === x.id)?.cobro)?.id === f.id && !otros.some((o) => o.paga);
    const nuevo = abrio ? sueltos.at(-1) : turno || !otros.length ? sueltos[0] : void 0;
    return nuevo ? [nuevo] : mio ? [mio] : [];
  }
  async function arma(f, titular, eventos) {
    const { calendarios } = await comun(), kid = Boolean(f.campos.titular);
    const cs = !kid ? (await cobros(f.id)).filter((c) => c.plan !== "Kids") : titular ? await cobroKids(f, titular) : [];
    const x = pagadoDe(f, cs), citas = misCitas(eventos, calendarios);
    const desde = f.campos.desde ?? (x.pagado.hasta ? cs.filter((c) => c.hasta).map((c) => c.creado).sort()[0] ?? null : null);
    return { f, kid, titular, citas, cobros: cs, ...x, desde, estatus: estatusDe(x.pagado, hoy()) };
  }
  async function ficha(id) {
    const [k, { ids }] = await Promise.all([ghl.contacto(id), comun()]);
    return k ? fichaDe(k, ids) : null;
  }
  async function carga(q, datos) {
    if (!q.contacto) throw new Aviso("Entra otra vez.", "entra");
    const otro = typeof datos.persona === "string" && datos.persona !== q.contacto ? datos.persona : null;
    const yo = await ficha(q.contacto);
    if (!yo) {
      if (q.huella) await almacen.sesion.borra(q.huella);
      throw new Aviso("Entra otra vez.", "entra");
    }
    if (!otro) return arma(yo, null, await ghl.citasDe(yo.id));
    if (!familiaDe(yo.campos.familia).some((x) => x.id === otro)) throw new Aviso("Esa cuenta no est\xE1 en tu familia.", "dato");
    const f = await ficha(otro);
    if (!f || f.campos.titular !== yo.id) throw new Aviso("Esa cuenta no est\xE1 en tu familia.", "dato");
    return arma(f, yo, await ghl.citasDe(f.id));
  }
  function pruebaDe(p) {
    if (p.estatus.clave !== "prueba" || p.citas.some((c) => c.estado === "vino")) return "tomada";
    if (p.citas.some((c) => c.estado === "apartada" && c.inicia.getTime() + LLEGADA.despues * MIN > ahora().getTime())) return "apartada";
    return p.citas.length ? "no_llego" : "disponible";
  }
  function cuentas(p, cerrados) {
    const vino = p.citas.filter((c) => c.estado === "vino"), dias = vino.map((c) => c.fecha), tope2 = p.kid ? CORAZONES_KIDS : CORAZONES, h = hoy();
    const hits = Math.max(0, vino.length * HITS_POR_CLASE + numero(p.f.campos.extra)), inicio = [p.desde, dias[0], h].filter(Boolean).sort()[0];
    const n = Math.min(8, Math.round((Date.parse(lunesDe(h)) - Date.parse(lunesDe(inicio))) / 6048e5) + 1), sem = semanas(dias, h, n, tope2);
    const fijos = diasDe(p.f.campos.dias), arranque = [p.f.campos.diasDesde ?? p.desde ?? h, p.f.campos.pausa ?? ""].sort().at(-1);
    const seguidas = p.estatus.entra && fijos.length ? faltas({ fijos, desde: arranque, ultima: dias.at(-1) ?? null, ayer: masDias(h, -1), cerrados }) : 0;
    return { vino: vino.length, dias, hits, tope: tope2, semanas: sem, fijos, seguidas };
  }
  const cerradosDe = (c) => (c.valores.cerrados ?? "").match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  async function escribe(p) {
    const c = await comun(), x = cuentas(p, cerradosDe(c)), v2 = {
      hits: x.hits,
      clases: x.vino,
      corazones: x.semanas[0].corazones,
      faltas: x.seguidas,
      prueba: pruebaDe(p).replace("_", " "),
      ...x.dias.length ? { ultima: x.dias.at(-1) } : {},
      ...p.plan ? { plan: p.plan } : {},
      ...p.visto ? { pagado: p.visto } : {},
      ...p.desde ? { desde: p.desde } : {},
      ...p.kid && p.suyo ? { cobro: p.suyo.id } : {}
    };
    const cambio = Object.fromEntries(Object.entries(v2).filter(([k, y]) => (p.f.campos[k] ?? (typeof y === "number" ? "0" : "")) !== String(y)));
    if (Object.keys(cambio).length) await ghl.cambiaContacto(p.f.id, { customFields: paraCampos(c.ids, cambio) });
  }
  const anotando = (p) => escribe(p).catch((e) => anota("escribe", e));
  async function guarda(id, x) {
    await ghl.cambiaContacto(id, { customFields: paraCampos((await comun()).ids, x) });
  }
  async function avisa(id, etiqueta) {
    await ghl.quitaEtiquetas(id, [etiqueta]);
    await ghl.ponEtiquetas(id, [etiqueta]);
  }
  const tarea = (p, title, body) => ghl.tarea(p.f.id, { title, body, dueDate: new Date(ahora().getTime() + 6 * 36e5).toISOString() });
  const laGarantia = (p) => garantiaDe({ plan: p.plan, desde: p.desde, dias: p.citas.filter((c) => c.estado === "vino").map((c) => c.fecha), cancelo: p.pagado.cancelado ? p.f.campos.cancelo ?? masDias(hoy(), -1) : null, hoy: hoy() });
  async function devuelve(p) {
    const g = p.pagado.cancelado ? laGarantia(p) : null;
    if (!g?.lista || !await almacen.candado("garantia:" + p.f.id, 90 * 86400)) return;
    await tarea(p, `Devolver su primer mes a ${p.f.nombre}`, `Cancel\xF3 y cumpli\xF3 su garant\xEDa: vino ${g.van} veces en sus primeras cuatro semanas. Devu\xE9lvele ${pesos(p.monto ?? planDe(p.plan).monto)}.`);
  }
  const reserva = (m) => ({ cita: m.cita, clase: m.clase, inicia: m.inicia.toISOString(), fecha: m.fecha, hora: m.hora, nombre: m.cal.nombre, coach: m.cal.coach });
  const porVenir = (p) => p.citas.filter((c) => c.estado === "apartada" && c.inicia.getTime() + LLEGADA.despues * MIN > ahora().getTime());
  const permisosDe = (f) => ({ palabras: f.campos.palabras === SI, mandar: f.campos.mandar === SI, llamadas: f.campos.llamadas === SI, fotos: f.campos.fotos === SI });
  const coachDe = (f) => f.coachId ? copia("coach:" + f.coachId, 3600, async () => {
    const u = await ghl.persona(f.coachId).catch(() => null);
    return u ? primerNombre(u.firstName || u.name || "") || null : null;
  }) : null;
  async function panelDe(p) {
    const c = await comun(), x = cuentas(p, cerradosDe(c)), t = ahora().getTime(), f = p.f, entregados = sinAcentos(f.campos.entregados ?? ""), venir = porVenir(p), a = avance(x.hits), h = hoy();
    const [coach, cola] = await Promise.all([coachDe(f), almacen.espera.de(f.id)]);
    const plan = p.plan ? PLANES.find((y) => y.nombre === p.plan) : null, hayCarta = Boolean(f.campos.carta || f.archivos.length);
    const llegar = venir.find((m) => t >= m.inicia.getTime() - LLEGADA.antes * MIN);
    return {
      persona: { id: f.id, nombre: f.nombre, correo: f.correo, whatsapp: f.whatsapp, kid: p.kid, meta: f.campos.meta ?? null, freno: f.campos.freno ?? null, talla: f.campos.talla ?? null, dias: x.fijos, hora: horaDeTexto(f.campos.hora), coach, desde: p.desde },
      estatus: p.estatus,
      plan: p.plan ? { nombre: p.plan, precio: p.monto || plan ? `${pesos(p.monto ?? plan.monto)} ${plan?.meses === 12 ? "al a\xF1o" : "al mes"}` : null } : null,
      prueba: pruebaDe(p),
      reservas: venir.map(reserva),
      espera: cola.flatMap((e) => {
        const y = partesDe(e.clase), cal = y && c.calendarios.find((z) => z.id === y.cal);
        return y && cal ? [{ clase: e.clase, fecha: fechaDe(y.inicia), hora: horaDe(y.inicia), nombre: cal.nombre }] : [];
      }),
      llegar: llegar ? reserva(llegar) : null,
      hits: { ...a, clases: x.vino },
      semanas: x.semanas,
      tope: x.tope,
      vinoHoy: x.dias.includes(h),
      premios: PREMIOS.map((y) => ({ cosa: y.cosa, hits: y.hits, nombre: y.nombre, estado: x.hits < y.hits ? "falta" : entregados.includes(sinAcentos(y.nombre)) ? "entregado" : "recoger" })),
      carta: { hay: hayCarta, fecha: f.campos.cartaFecha ?? null, hojas: f.archivos.filter((y) => !esVoz(y.tipo, y.nombre)).length, voz: f.archivos.some((y) => esVoz(y.tipo, y.nombre)), abre: c.valores.abre?.slice(0, 10) ?? null, abierta: hayCarta && Boolean(c.valores.abre) && h >= c.valores.abre.slice(0, 10) && (f.campos.cartaFecha ?? h) < c.valores.abre.slice(0, 10) },
      permisos: permisosDe(f),
      garantia: laGarantia(p)
    };
  }
  const esVoz = (tipo, nombre) => /audio|mp4|mpeg/.test(tipo) || /\.(mp4|m4a|mpeg|mp3)$/i.test(nombre);
  function revisa(p) {
    const e = p.estatus, n = primerNombre(p.f.nombre);
    if (e.entra) return "socio";
    if (e.clave === "prueba") {
      const x = pruebaDe(p);
      if (x === "disponible") return "prueba";
      if (x === "apartada") throw new Aviso("Ya tienes tu clase de prueba apartada. Si quieres otro d\xEDa, primero cancela esa.");
      if (x === "no_llego") throw new Aviso("Tu clase de prueba ya pas\xF3. Escr\xEDbenos y te damos otro d\xEDa.");
      throw new Aviso(p.kid ? `${n} ya tom\xF3 su clase de prueba. Elige su plan para seguir.` : "Ya tomaste tu clase de prueba. Elige tu plan para seguir.", "pago");
    }
    if (e.clave === "pausa") throw new Aviso(e.pausa ? `Tu pausa termina el ${textoFecha(e.pausa)}. Si quieres regresar antes, escr\xEDbenos.` : "Tu plan est\xE1 en pausa. Escr\xEDbenos cuando quieras regresar.");
    if (e.clave === "baja") throw new Aviso(p.kid ? `Activa el plan de ${n} para apartar. Sus HITs siguen aqu\xED.` : "Activa tu plan para apartar. Tus HITs te esperan.", "pago");
    throw new Aviso(e.fallo ? `Tu pago del ${textoFecha(e.proximo)} no pas\xF3. Arr\xE9glalo y aparta tu lugar.` : `Tu plan termin\xF3 el ${textoFecha(e.proximo)}. P\xE1galo y aparta tu lugar.`, "pago");
  }
  function alcanza(p, inicia) {
    if (!cubre(p.estatus, fechaDe(inicia))) throw new Aviso(`Tu plan termina el ${textoFecha(p.estatus.termina)}. Esa clase es despu\xE9s.`, "dato");
  }
  async function busca(p, clase) {
    const y = typeof clase === "string" ? partesDe(clase) : null, c = await comun(), cal = y && c.calendarios.find((x) => x.id === y.cal && x.activo);
    if (!y || !cal || cal.kids !== p.kid) throw new Aviso("Esa clase ya no est\xE1. Actualiza la lista.", "dato");
    if (y.inicia.getTime() <= ahora().getTime()) throw new Aviso("Esa clase ya empez\xF3.", "dato");
    if (fechaDe(y.inicia) > masDias(hoy(), ANTICIPACION)) throw new Aviso("Todav\xEDa no se puede apartar esa clase.", "dato");
    return { cal, inicia: y.inicia, id: claseId(cal.id, y.inicia) };
  }
  const titulo = (p, prueba) => (prueba ? "Prueba: " : "") + (p.f.nombre || "Sin nombre");
  async function ponCita(p, x, prueba, ya = false) {
    const r = await ghl.creaCita({
      calendarId: x.cal.id,
      contactId: p.f.id,
      startTime: conZona(x.inicia),
      endTime: conZona(new Date(x.inicia.getTime() + x.cal.minutos * MIN)),
      title: titulo(p, prueba),
      appointmentStatus: ya ? "showed" : "confirmed",
      ...ya ? { ignoreDateRange: true, ignoreFreeSlotValidation: true } : {}
    });
    await almacen.borra("clases");
    const m = { cita: r.id, clase: claseId(x.cal.id, x.inicia), cal: x.cal, inicia: x.inicia, fecha: fechaDe(x.inicia), hora: horaDe(x.inicia), estado: ya ? "vino" : "apartada" };
    p.citas = [...p.citas.filter((c) => c.clase !== m.clase), m].sort((a, b) => a.inicia.getTime() - b.inicia.getTime());
    return m;
  }
  const seAcabo = (e) => e instanceof FalloGhl && [400, 409, 422].includes(e.estado);
  async function solo(q, d, f) {
    const k = "uno:" + (typeof d.persona === "string" ? d.persona.slice(0, 40) : q.contacto);
    for (let i = 0; !await almacen.candado(k, 25); i++) {
      if (i > 20) throw new Aviso("Espera un momento y vuelve a intentar.", "espera");
      await new Promise((s) => setTimeout(s, 150));
    }
    try {
      return await f();
    } finally {
      await almacen.borra(k);
    }
  }
  async function apartaUna(p, clase) {
    const tipo = revisa(p), x = await busca(p, clase);
    if (p.citas.some((c) => c.clase === x.id && c.estado === "apartada")) throw new Aviso("Ya tienes lugar en esa clase.");
    if (tipo === "prueba" && x.cal.corre) throw new Aviso("Tu clase de prueba es de UBKN 12. Elige otra.", "dato");
    alcanza(p, x.inicia);
    const y = (await crudas()).find((c) => c.id === x.id);
    if (!y?.abierta || libresDe(y, x.cal.cupo, tipo === "prueba") < 1) throw new Aviso("Esa clase se acaba de llenar.", "llena");
    try {
      return await ponCita(p, x, tipo === "prueba");
    } catch (e) {
      if (!seAcabo(e)) throw e;
      anota("aparta", e);
      await almacen.borra("clases");
      throw new Aviso("Esa clase se acaba de llenar.", "llena");
    }
  }
  async function reparte(clase) {
    const y = partesDe(clase);
    if (!y || y.inicia.getTime() - ahora().getTime() < ESPERA_MINIMA * MIN || !await almacen.candado("reparte:" + clase, 60)) return;
    try {
      const cola = await almacen.espera.enClase(clase);
      if (!cola.length) return;
      await almacen.borra("clases");
      const c = await comun(), cal = c.calendarios.find((x2) => x2.id === y.cal), x = (await crudas()).find((z) => z.id === clase);
      let libres = cal && x?.abierta ? libresDe(x, cal.cupo, false) : 0;
      for (const e of cola) {
        if (libres < 1) return;
        const f = await ficha(e.contacto), t = f?.campos.titular ? await ficha(f.campos.titular) : null, p = f && await arma(f, t, await ghl.citasDe(f.id));
        if (!p?.estatus.entra || !cubre(p.estatus, fechaDe(y.inicia)) || p.citas.some((z) => z.clase === clase)) {
          await almacen.espera.quita(e.contacto, clase);
          continue;
        }
        try {
          await ponCita(p, { cal, inicia: y.inicia }, false);
        } catch (err) {
          if (seAcabo(err)) return;
          throw err;
        }
        await almacen.espera.quita(e.contacto, clase);
        libres--;
        await avisa((t ?? f).id, ETIQUETAS.libre);
      }
    } finally {
      await almacen.borra("reparte:" + clase);
    }
  }
  const reparteLuego = (clase) => reparte(clase).catch((e) => anota("reparte", e));
  async function suelta(p) {
    const fuera = p.citas.filter((m) => m.estado === "apartada" && m.inicia.getTime() > ahora().getTime() && !cubre(p.estatus, m.fecha));
    for (const e of await almacen.espera.de(p.f.id)) {
      const y = partesDe(e.clase);
      if (y && !cubre(p.estatus, fechaDe(y.inicia))) await almacen.espera.quita(p.f.id, e.clase);
    }
    for (const m of fuera) await ghl.estadoCita(m.cita, "cancelled");
    if (!fuera.length) return;
    p.citas = p.citas.filter((m) => !fuera.includes(m));
    await almacen.borra("clases");
    for (const m of fuera) await reparteLuego(m.clase);
  }
  async function revisaCobros(p) {
    const c = p.f.campos.cancelo, vivos = p.cobros.filter((x) => x.estado !== "terminado" && !x.termina), n = p.f.nombre;
    const sigue = c && c < hoy() ? vivos.filter((x) => x.solo && x.creado <= c && (x !== p.suyo || p.pagado.cancelado)) : [];
    if (sigue.length) {
      if (await almacen.candado("sigue:" + p.f.id, 20 * 3600)) await tarea(p, `Sigue activo el cobro de ${n}`, `Cancel\xF3 el ${textoLargo(c)} y su cobro de ${pesos(sigue[0].monto)} sigue activo. Qu\xEDtalo hoy para que no se le vuelva a cobrar.`);
    } else if (!p.kid && vivos.length > 1 && vivos.some((x) => x.solo) && await almacen.candado("dos:" + vivos.map((x) => x.id).sort().join(), 90 * 86400)) await tarea(p, `${n} tiene dos cobros activos`, `${vivos.map((x) => `${x.plan ?? "Plan"}, ${pesos(x.monto)}`).join("\n")}
Preg\xFAntale si uno sobra. Si cambi\xF3 de plan, quita el anterior.`);
  }
  const limpio = (x) => {
    const c = texto(x, 200).toLowerCase();
    if (!correoBien(c)) throw new Aviso("Revisa tu correo.", "dato");
    return c;
  };
  const esRevision = (c) => Boolean(config.revision && c === config.revision.correo.toLowerCase());
  async function contactoDe(correo) {
    const hay = await ghl.repetido({ email: correo });
    if (hay) return hay;
    try {
      return await ghl.creaContacto({ email: correo, source: "App", tags: [ETIQUETAS.nueva] });
    } catch (e) {
      if (e instanceof FalloGhl && [400, 422].includes(e.estado)) {
        anota("crea", e);
        throw new Aviso("Revisa tu correo.", "dato");
      }
      throw e;
    }
  }
  function seis() {
    const x = new Uint32Array(1);
    do
      crypto.getRandomValues(x);
    while (x[0] >= 4294e6);
    return String(x[0] % 1e6).padStart(6, "0");
  }
  function llave() {
    return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  }
  const acciones = {
    async pideCodigo(q, d) {
      const correo = limpio(d.correo), h = await huella(correo);
      await tope("ip:" + q.ip, 30, 3600);
      if (esRevision(correo)) return { listo: true };
      if (!await almacen.candado("pausa:" + h, 30)) throw new Aviso("Espera medio minuto antes de pedir otro c\xF3digo.", "espera");
      await tope("codigos:" + h, 6, 3600, "Ya te mandamos varios c\xF3digos. Revisa tu correo o espera una hora.");
      const k = await contactoDe(correo), codigo = seis();
      await almacen.pon("codigo:" + h, { contacto: k.id, codigo: await huella(codigo + correo) }, 900);
      await almacen.borra("intentos:" + h);
      try {
        await ghl.correo(k.id, correo, `Tu c\xF3digo es ${codigo}`, correoCodigo(codigo));
      } catch (e) {
        if (e instanceof FalloGhl && [400, 403, 422].includes(e.estado)) {
          anota("correo", e);
          throw new Aviso("No pudimos mandarte el c\xF3digo a ese correo. Prueba con otro.", "dato");
        }
        throw e;
      }
      return { listo: true };
    },
    async entra(q, d) {
      const correo = limpio(d.correo), codigo = texto(d.codigo, 12).replace(/\D/g, ""), h = await huella(correo);
      await tope("entra:" + q.ip, 60, 3600);
      await tope("prueba:" + h, 20, 3600);
      let contacto;
      if (esRevision(correo)) {
        if (await huella(codigo) !== await huella(config.revision.codigo)) throw new Aviso("Ese c\xF3digo no es. Rev\xEDsalo.", "dato");
        contacto = (await contactoDe(correo)).id;
      } else {
        const x = await almacen.lee("codigo:" + h);
        if (!x) throw new Aviso("Ese c\xF3digo ya no sirve. Pide otro.", "dato");
        if (await almacen.suma("intentos:" + h, 900) > 5) {
          await almacen.borra("codigo:" + h);
          throw new Aviso("Fueron muchos intentos. Pide otro c\xF3digo.", "dato");
        }
        if (x.codigo !== await huella(codigo + correo)) throw new Aviso("Ese c\xF3digo no es. Rev\xEDsalo.", "dato");
        await almacen.borra("codigo:" + h);
        contacto = x.contacto;
      }
      const token = llave();
      await almacen.sesion.crea(await huella(token), contacto);
      return { token };
    },
    async sal(q) {
      if (q.huella) await almacen.sesion.borra(q.huella);
      return null;
    },
    async cuenta(q) {
      if (!q.contacto) throw new Aviso("Entra otra vez.", "entra");
      const [f, { valores: v2 }] = await Promise.all([ficha(q.contacto), comun()]);
      if (!f) {
        if (q.huella) await almacen.sesion.borra(q.huella);
        throw new Aviso("Entra otra vez.", "entra");
      }
      return {
        id: f.id,
        correo: f.correo ?? "",
        completa: Boolean(f.nombre && f.whatsapp && f.campos.privacidad),
        personas: [{ id: f.id, nombre: f.nombre, kid: false }, ...familiaDe(f.campos.familia).map((x) => ({ ...x, kid: true }))],
        ajustes: { whatsapp: v2.whatsapp && telefono(v2.whatsapp) || null, tienda: liga(v2.tienda), sitio: liga(v2.sitio) }
      };
    },
    /** Termina la cuenta. Si esa persona ya había escrito por WhatsApp, se queda con la ficha que ya tenía. */
    async perfil(q, d) {
      if (!q.contacto) throw new Aviso("Entra otra vez.", "entra");
      const f = await ficha(q.contacto), { ids } = await comun(), nombre = texto(d.nombre, 80).replace(/\s+/g, " "), tel = telefono(texto(d.whatsapp, 30));
      if (!f) throw new Aviso("Entra otra vez.", "entra");
      if (nombre.length < 2) throw new Aviso("Escribe tu nombre.", "dato");
      if (!tel) throw new Aviso("Revisa tu WhatsApp. Son diez n\xFAmeros.", "dato");
      if (d.privacidad !== true) throw new Aviso("Falta aceptar el aviso de privacidad.", "dato");
      await tope("perfil:" + f.id, 20, 3600);
      let id = f.id;
      if (tel !== f.whatsapp) {
        const otro = await ghl.repetido({ number: tel });
        if (otro && otro.id !== f.id) {
          const g = fichaDe(otro, ids), recien = f.etiquetas.includes(ETIQUETAS.nueva) && !f.whatsapp && !f.nombre;
          if (!recien || g.correo || g.campos.desde || g.campos.pagado || g.campos.carta || g.campos.familia) throw new Aviso("Ese WhatsApp ya tiene cuenta. Entra con el correo que diste o escr\xEDbenos.", "dato");
          await ghl.borraContacto(f.id);
          await ghl.cambiaContacto(g.id, { email: f.correo });
          await almacen.sesion.mueve(f.id, g.id);
          id = g.id;
        }
      }
      const n = primerNombre(nombre);
      await ghl.cambiaContacto(id, { firstName: n, lastName: nombre.slice(n.length).trim() || null, phone: tel, customFields: paraCampos(ids, { privacidad: hoy(), ...texto(d.meta, 80) ? { meta: texto(d.meta, 80) } : {}, ...texto(d.freno, 80) ? { freno: texto(d.freno, 80) } : {} }) });
      await ghl.quitaEtiquetas(id, [ETIQUETAS.nueva]);
      await ghl.ponEtiquetas(id, [ETIQUETAS.cuenta]);
      return null;
    },
    async panel(q, d) {
      const p = await carga(q, d);
      const r = await panelDe(p);
      await anotando(p);
      return r;
    },
    async clases(q, d) {
      const p = await carga(q, d), c = await comun(), prueba = p.estatus.clave === "prueba", t = ahora().getTime(), cola = new Set((await almacen.espera.de(p.f.id)).map((x) => x.clase)), por = new Map(c.calendarios.map((x) => [x.id, x]));
      const mias = new Map(p.citas.filter((x) => x.estado === "apartada").map((x) => [x.clase, x.cita]));
      return (await crudas()).flatMap((x) => {
        const cal = por.get(x.cal), cita = mias.get(x.id) ?? null;
        if (!cal || Date.parse(x.inicia) <= t || cal.kids !== p.kid && !cita || prueba && cal.corre && !cita) return [];
        if (!cita && p.estatus.entra && !cubre(p.estatus, x.fecha)) return [];
        const n = libresDe(x, cal.cupo, prueba), llena = x.socios + x.pruebas >= cal.cupo;
        if (!x.abierta && !llena && !cita) return [];
        return [{ id: x.id, inicia: x.inicia, fecha: x.fecha, hora: x.hora, nombre: cal.nombre, coach: cal.coach, corre: cal.corre, libres: cal.cupo >= 100 ? null : n, estado: n > 0 && x.abierta ? "abierta" : "llena", mia: cita ? "apartada" : cola.has(x.id) ? "espera" : null, cita }];
      });
    },
    async aparta(q, d) {
      await tope("aparta:" + q.contacto, 60, 3600);
      return solo(q, d, async () => {
        const p = await carga(q, d), m = await apartaUna(p, d.clase);
        await almacen.espera.quita(p.f.id, m.clase);
        await anotando(p);
        return reserva(m);
      });
    },
    async cancela(q, d) {
      const p = await carga(q, d), m = p.citas.find((c) => c.cita === d.cita && c.estado === "apartada");
      if (!m) return null;
      if (m.inicia.getTime() <= ahora().getTime()) throw new Aviso("Esa clase ya empez\xF3.", "dato");
      await ghl.estadoCita(m.cita, "cancelled");
      p.citas = p.citas.filter((c) => c !== m);
      await almacen.borra("clases");
      await anotando(p);
      await reparteLuego(m.clase);
      return null;
    },
    async espera(q, d) {
      const p = await carga(q, d);
      if (revisa(p) === "prueba") throw new Aviso("Para tu clase de prueba, elige una clase con lugar.", "dato");
      const x = await busca(p, d.clase);
      if (p.citas.some((c) => c.clase === x.id && c.estado === "apartada")) throw new Aviso("Ya tienes lugar en esa clase.");
      alcanza(p, x.inicia);
      if (x.inicia.getTime() - ahora().getTime() < ESPERA_MINIMA * MIN) throw new Aviso("Falta muy poco para esa clase. Escr\xEDbenos y vemos si hay lugar.");
      if ((await almacen.espera.de(p.f.id)).length >= 10) throw new Aviso("Ya est\xE1s en diez listas de espera.");
      await almacen.espera.pon({ contacto: p.f.id, clase: x.id, inicia: x.inicia.toISOString() });
      await reparteLuego(x.id);
      return null;
    },
    async dejaEspera(q, d) {
      const p = await carga(q, d);
      await almacen.espera.quita(p.f.id, texto(d.clase, 80) || void 0);
      return null;
    },
    /** Sus días fijos. Con «aparta», también aparta esos días de la semana que viene. */
    async dias(q, d) {
      const p = await carga(q, d), dias = [...new Set(Array.isArray(d.dias) ? d.dias.map(Number) : [])].filter((n) => Number.isInteger(n) && n >= 1 && n <= 6).sort(), hora = typeof d.hora === "string" && /^\d{2}:\d{2}$/.test(d.hora) ? d.hora : null;
      if (d.dias !== void 0) {
        if (dias.length < 2) throw new Aviso("Elige por lo menos dos d\xEDas.", "dato");
        if (!hora) throw new Aviso("Elige tu hora.", "dato");
        if (dias.join() !== diasDe(p.f.campos.dias).join() || hora !== horaDeTexto(p.f.campos.hora)) {
          const x = { dias: dias.map((n) => DIAS[n - 1]).join(", "), hora: textoHora(hora), diasDesde: hoy() };
          await guarda(p.f.id, x);
          Object.assign(p.f.campos, x);
        }
      }
      const r = { apartadas: [], llenas: [] }, fijos = diasDe(p.f.campos.dias), h = horaDeTexto(p.f.campos.hora);
      if (d.aparta !== true || !fijos.length || !h) return r;
      if (revisa(p) === "prueba") throw new Aviso("Primero toma tu clase de prueba.");
      return solo(q, d, async () => {
        p.citas = misCitas(await ghl.citasDe(p.f.id), (await comun()).calendarios);
        const c = await comun(), por = new Map(c.calendarios.map((x) => [x.id, x]));
        const suyas = (await crudas()).filter((x) => {
          const cal = por.get(x.cal);
          return fijos.includes(diaSemana(x.fecha)) && cal.kids === p.kid && !cal.corre && cubre(p.estatus, x.fecha);
        });
        for (const x of suyas) {
          const cal = por.get(x.cal), suya = x.hora === h || new Set(suyas.filter((y) => y.fecha === x.fecha).map((y) => y.hora)).size === 1 && diaSemana(x.fecha) === 6;
          if (!suya || Date.parse(x.inicia) <= ahora().getTime() || p.citas.some((y) => y.fecha === x.fecha && y.hora === x.hora)) continue;
          try {
            r.apartadas.push(reserva(await apartaUna(p, x.id)));
          } catch (e) {
            if (e instanceof Aviso && e.codigo === "llena") r.llenas.push({ id: x.id, inicia: x.inicia, fecha: x.fecha, hora: x.hora, nombre: cal.nombre, coach: cal.coach, corre: cal.corre, libres: 0, estado: "llena", mia: null, cita: null });
            else throw e;
          }
        }
        await anotando(p);
        return r;
      });
    },
    /** Escaneó el código de la entrada: se marca que vino y se cuentan sus HITs. */
    async llegue(q, d) {
      const c = await comun(), dado = texto(d.codigo, 300).replace(/^.*[=:/]/, ""), codigo = c.valores.codigo;
      await tope("llegue:" + q.contacto, 40, 3600);
      if (!codigo) throw new Aviso("Falta poner el c\xF3digo de la entrada. Avisa en recepci\xF3n.");
      if (sinAcentos(dado).replace(/\s/g, "") !== sinAcentos(codigo).replace(/\s/g, "")) throw new Aviso("Ese no es el c\xF3digo de la entrada. Est\xE1 en la recepci\xF3n.", "dato");
      return solo(q, d, async () => {
        const p = await carga(q, d), t = ahora().getTime(), cabe = (i) => t >= i.getTime() - LLEGADA.antes * MIN && t <= i.getTime() + LLEGADA.despues * MIN, antes = cuentas(p, []);
        const mia = p.citas.filter((m2) => cabe(m2.inicia)), ya = mia.find((m2) => m2.estado === "vino");
        let m = ya ?? mia[0];
        if (!ya && m) {
          await ghl.estadoCita(m.cita, "showed");
          m.estado = "vino";
        }
        if (!m) {
          const tipo = revisa(p), por = new Map(c.calendarios.map((x3) => [x3.id, x3]));
          const x2 = (await crudas()).filter((y2) => {
            const k = por.get(y2.cal);
            return cabe(new Date(y2.inicia)) && k.kids === p.kid && !(tipo === "prueba" && k.corre);
          }).sort((a, b) => Math.abs(Date.parse(a.inicia) - t) - Math.abs(Date.parse(b.inicia) - t));
          if (!x2.length) throw new Aviso(p.citas.some((y2) => y2.estado === "apartada") ? "Puedes registrar tu llegada desde cuarenta minutos antes de tu clase." : "A esta hora no hay clase. Aparta tu lugar para la siguiente.");
          const y = x2.find((z) => z.socios + z.pruebas < por.get(z.cal).cupo);
          if (!y) throw new Aviso("Esta clase est\xE1 llena. Aparta tu lugar para la siguiente.", "llena");
          m = await ponCita(p, { cal: por.get(y.cal), inicia: new Date(y.inicia) }, tipo === "prueba", true);
        }
        const x = cuentas(p, []), premio = metasCruzadas(antes.hits, x.hits)[0] ?? null;
        if (premio) await Promise.all([
          tarea(p, `Entregar: ${premio.nombre}`, `${p.f.nombre} lleg\xF3 a ${x.hits} HITs.${p.f.campos.talla ? ` Talla ${p.f.campos.talla}.` : ""} Cuando se entregue, escr\xEDbelo en su ficha, en \xABApp Premios entregados\xBB.`),
          avisa((p.titular ?? p.f).id, ETIQUETAS.premio)
        ]).catch((e) => anota("premio", e));
        await anotando(p);
        return { ya: Boolean(ya), antes: ya ? x.hits : antes.hits, despues: x.hits, corazones: x.semanas[0].corazones, tope: x.tope, premio: premio ? { cosa: premio.cosa, nombre: premio.nombre } : null, clase: `${m.cal.nombre}, ${textoHora(m.hora)}` };
      });
    },
    // ---------- La carta ----------
    async carta(q, d) {
      const { f } = await carga(q, d);
      return { texto: f.campos.carta ?? "", respuesta: f.campos.respuesta ?? "", fecha: f.campos.cartaFecha ?? null, archivos: f.archivos.map((x, n) => ({ n, tipo: esVoz(x.tipo, x.nombre) ? "voz" : "foto" })), permisos: permisosDe(f) };
    },
    async guardaCarta(q, d) {
      const { f, titular } = await carga(q, d), carta = texto(d.texto, 8e3), respuesta = texto(d.respuesta, 8e3);
      if (!carta && !f.archivos.length) throw new Aviso("Tu carta est\xE1 vac\xEDa.", "dato");
      await tope("carta:" + f.id, 60, 3600);
      const nueva = !f.campos.carta && !f.campos.cartaFecha;
      await guarda(f.id, { carta, respuesta, cartaFecha: nueva ? hoy() : f.campos.cartaFecha ?? hoy(), palabras: d.palabras === true ? SI : NO, mandar: d.mandar === true ? SI : NO });
      if (nueva) await avisa((titular ?? f).id, ETIQUETAS.carta);
      return null;
    },
    /** Antes de escribir la siguiente, la carta anterior se queda como nota en su ficha. Así ninguna se pierde. */
    async otraCarta(q, d) {
      const { f } = await carga(q, d), x = f.campos;
      if (!x.carta && !f.archivos.length) return null;
      await ghl.nota(f.id, [`Carta del ${x.cartaFecha ? textoFechaAnio(x.cartaFecha) : "a\xF1o pasado"}`, x.carta, x.respuesta && `Lo que me contesta:
${x.respuesta}`, f.archivos.length && `Hojas y voz:
${f.archivos.map((y) => y.url).join("\n")}`].filter(Boolean).join("\n\n"));
      await guarda(f.id, { carta: null, respuesta: null, archivo: null, frase: null, cartaFecha: null });
      return null;
    },
    async quitaArchivos(q, d) {
      const { f } = await carga(q, d);
      await guarda(f.id, { archivo: null });
      return null;
    },
    async permisos(q, d) {
      const { f } = await carga(q, d), x = {};
      for (const k of ["palabras", "mandar", "llamadas", "fotos"]) if (typeof d[k] === "boolean") x[k] = d[k] ? SI : NO;
      if (Object.keys(x).length) await guarda(f.id, x);
      return null;
    },
    // ---------- Pagos ----------
    async pagos(q, d) {
      if (d.fresco === true && q.contacto && await almacen.candado("fresco:" + q.contacto, 8)) await almacen.borra("cobros:" + q.contacto);
      const p = await carga(q, d), c = await comun(), v2 = c.valores, paga = p.titular ?? p.f, h = hoy();
      if (typeof d.abre === "string") await almacen.pon("paga:" + p.f.id, true, 3 * 86400);
      const tx = await ghl.transacciones(paga.id).catch((e) => {
        anota("transacciones", e);
        return [];
      });
      const hechos = tx.map((x) => {
        const t = x.paymentMethod?.card, monto = Number(x.amount ?? 0);
        return { fecha: fechaDe(x.fulfilledAt || x.createdAt), monto, concepto: x.entitySourceName ?? planDe(null, monto)?.nombre ?? "Pago", estado: estadoPago(x), forma: t?.last4 ? `${(t.brand ?? "Tarjeta").replace(/^./, (y) => y.toUpperCase())} ${t.last4}` : null };
      }).filter((x) => x.estado !== "pendiente" || x.fecha > masDias(h, -7)).sort((a, b) => b.fecha.localeCompare(a.fecha));
      const fin = (v2.fundadorHasta ?? "2027-01-31").slice(0, 10), total = numero(v2.fundadorLugares);
      const quedan = !p.kid && h <= fin && total ? Math.max(0, total - await copia("fundadores", 600, async () => (await ghl.busca([{ field: `customFields.${c.ids.plan}`, operator: "eq", value: "Fundador" }], 1)).total ?? 0).catch((e) => {
        anota("fundadores", e);
        return 0;
      })) : null;
      const fundador = h <= fin && quedan !== 0;
      return {
        planes: PLANES.filter((x) => !x.invitacion && x.kids === p.kid && !(x.clave === "fundador" && !fundador) && !(x.clave === "comercial" && fundador)).map((x) => ({ ...x, precio: v2[`precio_${x.clave}`] ?? x.precio, liga: conDatos(liga(v2[`liga_${x.clave}`]), paga), quedan: x.clave === "fundador" ? quedan : null })),
        hechos,
        tarjeta: hechos.find((x) => x.estado === "pagado" && x.forma)?.forma ?? null,
        cambiar: liga(v2.tarjeta)
      };
    },
    /** Lo que resuelve una persona del equipo: otro horario, una pausa, platicar o cancelar. */
    async pide(q, d) {
      const p = await carga(q, d), que = texto(d.que, 20), detalle = texto(d.detalle, 600), n = p.f.nombre, a = (p.titular ?? p.f).id, h = hoy();
      const activo = !pagadoDe({ ...p.f, campos: { ...p.f.campos, cancelo: void 0 } }, p.cobros).pagado.cancelado;
      await tope("pide:" + p.f.id, 12, 3600);
      const pasos = {
        horario: [ETIQUETAS.horario, `${n} pide otro horario`, detalle],
        pausa: [ETIQUETAS.pausa, `${n} pide una pausa de un mes`, `${detalle}
${p.pagado.automatico ? "Para darla, pausa su cobro y pon" : `Para darla, recorre un mes \xABApp Pagado hasta\xBB y pon`} la fecha en que regresa en \xABApp Pausa hasta\xBB.`],
        platicar: [ETIQUETAS.platicar, `${n} quiere platicar`, detalle],
        sigue: [ETIQUETAS.platicar, `${n} ya no cancela`, `${activo ? "Revisa que su cobro siga activo." : "Su cobro ya se hab\xEDa quitado. M\xE1ndale su liga, sin inscripci\xF3n."}${p.pagado.cancelado && laGarantia(p)?.lista ? " Ya no le devuelvas su primer mes." : ""}`],
        cancelar: [ETIQUETAS.cancelar, `Cancelar hoy el cobro de ${n}`, `${detalle}
Cancel\xF3 desde la app el ${textoLargo(h)}. ${p.pagado.hasta && p.pagado.hasta >= h ? `Entrena hasta el ${textoFecha(p.pagado.hasta)}.` : "Su plan termina hoy."}`]
      };
      const x = Object.hasOwn(pasos, que) ? pasos[que] : null;
      if (!x) throw new Aviso("Eso no existe.", "dato");
      if (que === "cancelar") {
        if (!p.pagado.hasta) throw new Aviso("No tienes un plan activo.");
        await anotando(p);
        if (!p.pagado.cancelado) {
          await guarda(p.f.id, { cancelo: h });
          p.f.campos.cancelo = h;
          Object.assign(p, pagadoDe(p.f, p.cobros));
          p.estatus = estatusDe(p.pagado, h);
        }
        await suelta(p);
      }
      if (que === "sigue") {
        await guarda(p.f.id, { cancelo: null });
        await almacen.borra("garantia:" + p.f.id);
      }
      await tarea(p, x[1], x[2].trim() || "Lo pidi\xF3 desde la app.");
      if (que === "cancelar") await devuelve(p);
      await avisa(a, x[0]);
      return { hasta: p.pagado.hasta, activo };
    },
    // ---------- La cuenta ----------
    async cambia(q, d) {
      const { f, kid } = await carga(q, d), { ids } = await comun(), x = {}, campos = {};
      if (d.nombre !== void 0) {
        const n = texto(d.nombre, 80).replace(/\s+/g, " ");
        if (n.length < 2) throw new Aviso("Escribe tu nombre.", "dato");
        x.firstName = primerNombre(n);
        x.lastName = n.slice(primerNombre(n).length).trim() || null;
      }
      if (d.whatsapp !== void 0 && !kid) {
        const t = telefono(texto(d.whatsapp, 30));
        if (!t) throw new Aviso("Revisa tu WhatsApp. Son diez n\xFAmeros.", "dato");
        if (t !== f.whatsapp) {
          const otro = await ghl.repetido({ number: t });
          if (otro && otro.id !== f.id) throw new Aviso("Ese WhatsApp ya es de otra cuenta. Escr\xEDbenos y lo arreglamos.", "dato");
          x.phone = t;
        }
      }
      for (const k of ["meta", "freno", "talla"]) if (d[k] !== void 0 && texto(d[k], 80)) campos[k] = texto(d[k], 80);
      if (Object.keys(campos).length) x.customFields = paraCampos(ids, campos);
      if (Object.keys(x).length) await ghl.cambiaContacto(f.id, x);
      return null;
    },
    async hijo(q, d) {
      const { f } = await carga(q, {}), { ids } = await comun(), nombre = texto(d.nombre, 60).replace(/[(),]/g, " ").replace(/\s+/g, " ").trim(), nace = texto(d.nacimiento, 10), hay = familiaDe(f.campos.familia);
      if (nombre.length < 2) throw new Aviso("Escribe su nombre.", "dato");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(nace) || Number.isNaN(Date.parse(nace)) || nace > hoy() || nace < masMeses(hoy(), -18 * 12)) throw new Aviso("Revisa su fecha de nacimiento. Kids es para menores de edad.", "dato");
      if (hay.length >= 6) throw new Aviso("Escr\xEDbenos para agregar a alguien m\xE1s.");
      const repetido = hay.find((x) => sinAcentos(x.nombre) === sinAcentos(nombre));
      if (repetido) return { id: repetido.id };
      const n = primerNombre(nombre), resto = nombre.slice(n.length).trim();
      const k = await ghl.creaContacto({ firstName: n, ...resto ? { lastName: resto } : {}, source: "App", tags: [ETIQUETAS.kids], customFields: paraCampos(ids, { titular: f.id, nacimiento: nace, privacidad: hoy(), ...texto(d.talla, 10) ? { talla: texto(d.talla, 10) } : {} }) });
      await guarda(f.id, { familia: [...hay, { nombre, id: k.id }].map((x) => `${x.nombre} (${x.id})`).join(", ") });
      return { id: k.id };
    },
    /** Borra todo lo que la app guarda. Con un plan activo, el equipo cancela el cobro primero y borra la ficha después. */
    async borraCuenta(q) {
      const yo = await carga(q, {}), hijos = await Promise.all(familiaDe(yo.f.campos.familia).map((x) => carga(q, { persona: x.id }).catch(() => null))), todos = [...hijos.filter((x) => x !== null), yo];
      const pendiente = todos.some((p) => p.pagado.hasta && p.pagado.hasta >= hoy()) || (await cobros(yo.f.id)).some((c) => c.estado !== "terminado");
      for (const p of todos) {
        for (const m of p.citas.filter((c) => c.estado === "apartada" && c.inicia.getTime() > ahora().getTime())) await ghl.estadoCita(m.cita, "cancelled");
        await almacen.espera.quita(p.f.id);
        await guarda(p.f.id, { carta: null, respuesta: null, archivo: null, frase: null, freno: null, meta: null, palabras: NO, mandar: NO, llamadas: NO, fotos: NO });
      }
      if (pendiente) {
        for (const p of todos) if (p.pagado.hasta) await guarda(p.f.id, { cancelo: hoy() });
        await tarea(yo, `Borrar la cuenta de ${yo.f.nombre}`, "La persona pidi\xF3 borrar su cuenta desde la app. Cancela hoy su cobro y borra su ficha en m\xE1ximo 30 d\xEDas. Conserva solo los comprobantes de pago que pide la ley.");
        await avisa(yo.f.id, ETIQUETAS.borrar);
      } else for (const p of todos) await ghl.borraContacto(p.f.id);
      await almacen.borra("clases");
      await almacen.sesion.borraTodas(yo.f.id);
      return { pendiente };
    }
  };
  const liga = (x) => x && URL.canParse(x) && /^https:\/\/[^\s]+$/.test(x) ? x : null;
  function conDatos(x, f) {
    if (!x) return null;
    const u = new URL(x), n = primerNombre(f.nombre);
    if (!/(^|\.)(mercadopago|mpago)\./.test(u.hostname)) {
      for (const [k, v2] of Object.entries({ firstName: n, lastName: f.nombre.trim().slice(n.length).trim(), email: f.correo, phone: f.whatsapp })) if (v2 && !u.searchParams.has(k)) u.searchParams.set(k, v2);
    }
    return u.href;
  }
  return {
    acciones,
    huella,
    /** Guarda una hoja o la voz de la carta. */
    async sube(q, d, archivo) {
      const { f } = await carga(q, d), { ids } = await comun(), tipo = archivo.type.split(";")[0], fin = { "image/jpeg": "jpg", "image/png": "png", "audio/mp4": "mp4", "video/mp4": "mp4" }[tipo];
      if (!fin) throw new Aviso("Ese archivo no se puede subir.", "dato");
      if (archivo.size < 100 || archivo.size > 12e6) throw new Aviso("Ese archivo es demasiado grande.", "dato");
      if (f.archivos.length >= 8) throw new Aviso("Tu carta ya tiene ocho archivos.");
      await tope("sube:" + f.id, 30, 3600);
      await ghl.subeArchivo(f.id, ids.archivo, crypto.randomUUID(), archivo, `carta-${f.archivos.length + 1}.${fin}`);
      return null;
    },
    async baja(q, d) {
      const { f } = await carga(q, d), x = f.archivos[Number(d.n)];
      if (!x) throw new Aviso("Ese archivo ya no est\xE1.", "dato");
      const r = await ghl.bajaArchivo(x.url), tipo = /^(image\/(jpeg|png)|audio\/mp4|video\/mp4)$/.test(x.tipo) ? x.tipo : esVoz(x.tipo, x.nombre) ? "audio/mp4" : "image/jpeg";
      return { cuerpo: r.body, tipo };
    },
    /** Lo que corre solo: reparte los lugares libres y, de madrugada, pone al día las cuentas de cada persona. */
    async reloj(cuantos = 40, ritmo = 1200) {
      await almacen.limpia();
      const clases = await almacen.espera.clases();
      for (const c of clases) await reparteLuego(c);
      const h = hoy(), r = await almacen.lee("revision"), sigue = r?.fecha === h ? r.sigue : [];
      if (horaDe(ahora()) < "04:00" || sigue === null || !await almacen.candado("revisando", 240)) return { esperas: clases.length, revisadas: 0, termino: sigue === null };
      try {
        const { ids } = await comun(), filtro = [{ group: "OR", filters: [ETIQUETAS.cuenta, ETIQUETAS.kids].map((value) => ({ field: "tags", operator: "eq", value })) }];
        const { contacts = [] } = await ghl.busca(filtro, cuantos, sigue.length ? sigue : void 0);
        for (let i = 0; i < contacts.length; i += 4) {
          const t = Date.now();
          await Promise.all(contacts.slice(i, i + 4).map(async (k) => {
            try {
              const f = fichaDe(k, ids), titular = f.campos.titular ? await ficha(f.campos.titular) : null, p = await arma(f, titular, await ghl.citasDe(f.id));
              if (!dudosos.has((titular ?? f).id)) {
                await suelta(p);
                await revisaCobros(p);
                await devuelve(p);
              }
              await escribe(p);
            } catch (e) {
              anota("revision", e);
            }
          }));
          const falta = ritmo - (Date.now() - t);
          if (falta > 0 && i + 4 < contacts.length) await new Promise((s) => setTimeout(s, falta));
        }
        const ultimo = contacts.length === cuantos ? contacts.at(-1)?.searchAfter ?? null : null;
        await almacen.pon("revision", { fecha: h, sigue: ultimo }, 2 * 86400);
        return { esperas: clases.length, revisadas: contacts.length, termino: !ultimo };
      } finally {
        await almacen.borra("revisando");
      }
    },
    async salud() {
      const lee = async (f) => {
        try {
          await f();
          return true;
        } catch (e) {
          anota("salud", e);
          return e instanceof FalloGhl ? `${e.estado}` : e instanceof Error && e.message.startsWith("Faltan campos") ? e.message : "falla";
        }
      };
      const datos = await lee(() => almacen.lee("x")), gohighlevel = datos === true ? await lee(comun) : "sin revisar", c = gohighlevel === true ? await comun() : null;
      return { datos, gohighlevel, clases: c ? c.calendarios.filter((x) => x.activo).length : null, codigo_de_entrada: c ? Boolean(c.valores.codigo) : null, ligas_de_pago: c ? PLANES.filter((x) => liga(c.valores[`liga_${x.clave}`])).map((x) => x.nombre) : null };
    }
  };
}
var correoCodigo = (codigo) => `<div style="font-family:Arial,Helvetica,sans-serif;color:#161616;max-width:440px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 8px;font-size:16px">Este es tu c\xF3digo para entrar a la app de Unbroken Studio:</p>
<p style="margin:0 0 16px;font-size:36px;font-weight:bold;letter-spacing:6px">${codigo}</p>
<p style="margin:0;font-size:16px;line-height:24px">Sirve quince minutos. Si no lo pediste, ignora este correo.</p></div>`;

// servidor/entrada.ts
var ESTADOS = { aviso: 422, dato: 422, llena: 409, pago: 402, entra: 401, espera: 429, red: 503, falla: 500 };
var DE_LA_APP = ["capacitor://localhost", "https://localhost"];
function crearEntrada(v2, x = {}) {
  if (!v2.GHL_TOKEN || !v2.GHL_LOCATION_ID) throw new Error("Faltan GHL_TOKEN y GHL_LOCATION_ID");
  if (!v2.SECRETO || v2.SECRETO.length < 32) throw new Error("SECRETO debe tener 32 caracteres o m\xE1s");
  const ahora = x.ahora ?? (() => /* @__PURE__ */ new Date()), almacen = x.almacen ?? enMemoria(ahora), origenes = /* @__PURE__ */ new Set([...DE_LA_APP, ...(v2.ORIGENES ?? "").split(",").map((o) => o.trim()).filter(Boolean)]);
  const anota = (donde, e) => console.error(JSON.stringify({ donde, error: e instanceof Error ? e.message : String(e) }));
  const ghl = crearGhl({ token: v2.GHL_TOKEN, lugar: v2.GHL_LOCATION_ID, remitente: v2.CORREO_REMITENTE, ...x.pide ? { pide: x.pide } : {}, ...x.raiz ? { raiz: x.raiz } : {}, ...x.duerme ? { duerme: x.duerme } : {} });
  const s = crearServicio({ ghl, almacen, ahora, anota, config: { sal: v2.SECRETO, revision: v2.REVISION_CORREO && /^\d{6}$/.test(v2.REVISION_CODIGO ?? "") ? { correo: v2.REVISION_CORREO, codigo: v2.REVISION_CODIGO } : void 0 } });
  return async function atiende2(r) {
    const origen = r.headers.get("origin"), u = new URL(r.url), ruta = u.pathname.split("/").filter(Boolean).at(-1) ?? "";
    const cors = origen && origenes.has(origen) ? { "access-control-allow-origin": origen, vary: "Origin", "access-control-allow-headers": "authorization, content-type, apikey", "access-control-allow-methods": "GET, POST", "access-control-max-age": "86400" } : { vary: "Origin" };
    const json = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo ?? null), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...cors } });
    if (r.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (origen && !origenes.has(origen)) return json({ mensaje: "Origen no permitido.", codigo: "dato" }, 403);
    try {
      if (ruta === "salud" && r.method === "GET") return json(await s.salud());
      if (ruta === "reloj" && r.method === "POST") {
        if (!v2.RELOJ_SECRETO || await s.huella(r.headers.get("authorization") ?? "") !== await s.huella("Bearer " + v2.RELOJ_SECRETO)) return json({ mensaje: "Sin permiso." }, 401);
        return json(await s.reloj());
      }
      const token = /^Bearer ([\w-]{40,60})$/.exec(r.headers.get("authorization") ?? "")?.[1], huella = token ? await s.huella(token) : null;
      const q = { huella, contacto: huella ? await almacen.sesion.lee(huella) : null, ip: (r.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip" };
      const datos = Object.fromEntries(u.searchParams);
      if (ruta === "archivo") {
        if (!q.contacto) throw new Aviso("Entra otra vez.", "entra");
        if (r.method === "GET") {
          const a = await s.baja(q, datos);
          return new Response(a.cuerpo, { headers: { "content-type": a.tipo, "cache-control": "private, max-age=600", "x-content-type-options": "nosniff", ...cors } });
        }
        if (Number(r.headers.get("content-length") ?? 0) > 12e6) throw new Aviso("Ese archivo es demasiado grande.", "dato");
        return json(await s.sube(q, datos, new Blob([await r.arrayBuffer()], { type: r.headers.get("content-type") ?? "" })));
      }
      const f = r.method === "POST" && Object.hasOwn(s.acciones, ruta) ? s.acciones[ruta] : null;
      if (!f) return json({ mensaje: "Eso no existe. Actualiza la app.", codigo: "dato" }, 404);
      if (!q.contacto && !["pideCodigo", "entra", "sal"].includes(ruta)) throw new Aviso("Entra otra vez.", "entra");
      const crudo = await r.text();
      if (crudo.length > 6e4) throw new Aviso("Eso es demasiado grande.", "dato");
      let d = {};
      try {
        d = crudo ? JSON.parse(crudo) : {};
      } catch {
        throw new Aviso("No se entendi\xF3 la petici\xF3n.", "dato");
      }
      return json(await f(q, d && typeof d === "object" && !Array.isArray(d) ? d : {}));
    } catch (e) {
      if (e instanceof Aviso) return json({ mensaje: e.message, codigo: e.codigo }, ESTADOS[e.codigo]);
      anota(ruta, e);
      return e instanceof FalloGhl && (e.estado === 429 || e.estado === 0 || e.estado >= 500) ? json({ mensaje: "Hay mucha gente conectada. Intenta en un momento.", codigo: "red" }, 503) : json({ mensaje: "Algo fall\xF3 de nuestro lado. Intenta otra vez.", codigo: "falla" }, 500);
    }
  };
}

// servidor/postgres.ts
import postgres from "npm:postgres@3.4.11";
function enPostgres(url, ahora = () => /* @__PURE__ */ new Date()) {
  const u = new URL(url), enCasa = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  u.search = "";
  const sql = postgres(u.href, { max: 2, ssl: enCasa ? false : "require", prepare: false, idle_timeout: 20, connect_timeout: 10 });
  const vence = (s) => new Date(ahora().getTime() + s * 1e3), hoy = () => ahora();
  const fila = (x) => ({ contacto: x.contacto, clase: x.clase, inicia: new Date(x.inicia).toISOString() });
  return {
    async lee(k) {
      const [x] = await sql`select valor from app.datos where llave = ${k} and vence > ${hoy()}`;
      return x ? x.valor : null;
    },
    async pon(k, v2, s) {
      await sql`insert into app.datos (llave, valor, vence) values (${k}, ${sql.json(v2)}, ${vence(s)}) on conflict (llave) do update set valor = excluded.valor, vence = excluded.vence`;
    },
    async borra(k) {
      await sql`delete from app.datos where llave = ${k}`;
    },
    async suma(k, s) {
      const [x] = await sql`insert into app.datos (llave, valor, vence) values (${k}, '1'::jsonb, ${vence(s)})
        on conflict (llave) do update set valor = case when app.datos.vence > ${hoy()} then to_jsonb((app.datos.valor)::int + 1) else '1'::jsonb end,
        vence = case when app.datos.vence > ${hoy()} then app.datos.vence else excluded.vence end returning valor`;
      return Number(x.valor);
    },
    async candado(k, s) {
      const r = await sql`insert into app.datos (llave, valor, vence) values (${k}, '1'::jsonb, ${vence(s)}) on conflict (llave) do update set vence = excluded.vence where app.datos.vence <= ${hoy()} returning llave`;
      return r.length === 1;
    },
    sesion: {
      async crea(h, contacto) {
        await sql`insert into app.sesiones (huella, contacto, usada) values (${h}, ${contacto}, ${hoy()})`;
      },
      async lee(h) {
        const [x] = await sql`select contacto, usada from app.sesiones where huella = ${h} and usada > ${new Date(hoy().getTime() - MESES_SESION)}`;
        if (x && hoy().getTime() - new Date(x.usada).getTime() > 864e5) await sql`update app.sesiones set usada = ${hoy()} where huella = ${h}`;
        return x ? x.contacto : null;
      },
      async borra(h) {
        await sql`delete from app.sesiones where huella = ${h}`;
      },
      async borraTodas(c) {
        await sql`delete from app.sesiones where contacto = ${c}`;
      },
      async mueve(de, a) {
        await sql`update app.sesiones set contacto = ${a} where contacto = ${de}`;
      }
    },
    espera: {
      async pon(x) {
        await sql`insert into app.espera (contacto, clase, inicia) values (${x.contacto}, ${x.clase}, ${x.inicia}) on conflict do nothing`;
      },
      async quita(c, clase) {
        await (clase ? sql`delete from app.espera where contacto = ${c} and clase = ${clase}` : sql`delete from app.espera where contacto = ${c}`);
      },
      async de(c) {
        return (await sql`select * from app.espera where contacto = ${c} and inicia > ${hoy()} order by inicia`).map(fila);
      },
      async enClase(clase) {
        return (await sql`select * from app.espera where clase = ${clase} order by id`).map(fila);
      },
      async clases() {
        return (await sql`select distinct clase from app.espera where inicia > ${hoy()}`).map((x) => x.clase);
      }
    },
    async limpia() {
      await sql`delete from app.datos where vence <= ${hoy()}`;
      await sql`delete from app.espera where inicia <= ${hoy()}`;
      await sql`delete from app.sesiones where usada <= ${new Date(hoy().getTime() - MESES_SESION)}`;
    },
    fin: () => sql.end()
  };
}

// <stdin>
var v = (n) => Deno.env.get(n);
var atiende = crearEntrada({
  GHL_TOKEN: v("GHL_TOKEN"),
  GHL_LOCATION_ID: v("GHL_LOCATION_ID"),
  SECRETO: v("SECRETO"),
  RELOJ_SECRETO: v("RELOJ_SECRETO"),
  ORIGENES: v("ORIGENES"),
  CORREO_REMITENTE: v("CORREO_REMITENTE"),
  REVISION_CORREO: v("REVISION_CORREO"),
  REVISION_CODIGO: v("REVISION_CODIGO")
}, { almacen: enPostgres(v("SUPABASE_DB_URL")) });
Deno.serve({ port: Number(v("PORT") ?? 8e3) }, atiende);
