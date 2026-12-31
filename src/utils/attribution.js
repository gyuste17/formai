// Origen de los leads: de dónde llega cada contacto (campaña, página, canal).
// Solo sessionStorage (la pestaña actual), sin cookies ni identificadores persistentes.
// Se guarda la primera visita de la sesión (first-touch) y la última página interna vista.
const KEY = 'formai_attribution';
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

const safeGet = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { return null; }
};
const safeSet = (v) => {
  try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage bloqueado */ }
};

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const current = safeGet() || {};

  // Referrer: de otro sitio, solo el dominio; de formai.es, la ruta (página que llevó al contacto).
  let ref = '';
  let internalFrom = '';
  try {
    if (document.referrer) {
      const u = new URL(document.referrer);
      if (u.host === window.location.host) internalFrom = u.pathname;
      else ref = u.host;
    }
  } catch { /* referrer inválido */ }

  const next = { ...current };
  if (!next.landing) {
    next.landing = window.location.pathname + (window.location.hash || '');
    next.referrer = ref || 'directo';
  }
  UTM.forEach((k) => { if (params.get(k) && !next[k]) next[k] = params.get(k).slice(0, 100); });
  if (params.get('gclid') && !next.gclid) next.gclid = '1'; // solo marca "vino de Google Ads"
  const from = params.get('origen');
  if (from) next.lastPage = from.slice(0, 100);
  else if (internalFrom) next.lastPage = internalFrom;
  safeSet(next);
}

export function getAttribution(entryPoint) {
  const a = safeGet() || {};
  const out = { entry_point: entryPoint || 'formulario-contacto' };
  if (a.referrer) out.referrer = a.referrer;
  if (a.landing) out.landing = a.landing;
  if (a.lastPage) out.previous_page = a.lastPage;
  UTM.forEach((k) => { if (a[k]) out[k] = a[k]; });
  if (a.gclid) out.google_ads = 'si';
  return out;
}

// Línea de texto legible, para que el origen se vea en el CRM aunque el backend aún no tenga columnas nuevas.
export function attributionNote(entryPoint) {
  const a = getAttribution(entryPoint);
  const parts = [`punto de entrada: ${a.entry_point}`];
  if (a.previous_page) parts.push(`página previa: ${a.previous_page}`);
  if (a.landing) parts.push(`aterrizó en: ${a.landing}`);
  if (a.referrer) parts.push(`procedencia: ${a.referrer}`);
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => { if (a[k]) parts.push(`${k}: ${a[k]}`); });
  if (a.google_ads) parts.push('Google Ads: sí');
  return `\n\n— Origen del lead — ${parts.join(' | ')}`;
}
