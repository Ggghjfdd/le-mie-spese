'use strict';
/* =====================================================================
   LE MIE SPESE · app web (Supabase + GitHub Pages)
   ===================================================================== */
const SB_URL = 'https://rzzebytiyyyrphxgeyrv.supabase.co';
const SB_KEY = 'sb_publishable_bw64czLD5Ge2oSRLCQ9A7A_J_4AZPmD';
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
const SITE = location.origin + location.pathname.replace(/index\.html$/, '');

/* ---------- utilità ---------- */
const $ = (id) => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const EUR = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const EUR0 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const MS = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const ML = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const pad = (n) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const thisMonth = () => today().slice(0, 7);
const fDay = (d) => { const [y, m, g] = d.split('-'); return `${+g} ${MS[+m - 1]} ${y}`; };
const fMonS = (k) => { const [y, m] = k.split('-'); return `${MS[+m - 1]} ${y.slice(2)}`; };
const fMonL = (k) => { const [y, m] = k.split('-'); return `${ML[+m - 1]} ${y}`; };
const addMonths = (k, n) => { let [y, m] = k.split('-').map(Number); m += n; while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; } return `${y}-${pad(m)}`; };
const monthsBetween = (a, b) => { const out = []; for (let k = a; k <= b; k = addMonths(k, 1)) out.push(k); return out; };
const daysInMonth = (k) => { const [y, m] = k.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const tint = (c, p) => `color-mix(in srgb, ${c} ${p}%, transparent)`;
const round2 = (n) => Math.round(n * 100) / 100;

/* ---------- icone (SVG a linea) ---------- */
const ICONS = {
  dashboard: '<rect x="3" y="3" width="7.5" height="9" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="5" rx="1.5"/><rect x="13.5" y="11" width="7.5" height="10" rx="1.5"/><rect x="3" y="15" width="7.5" height="6" rx="1.5"/>',
  receipt: '<path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5-2 1.5-2.5-1.5L5 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/>',
  alert: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  rules: '<path d="M11 6h10M11 12h10M11 18h10"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M17 6l3 3M14.5 8.5l2 2"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 3v3M16 3v3"/>',
  wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M3 7h16a2 2 0 0 1 2 2v2h-4a2.5 2.5 0 0 0 0 5h4"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  repeat: '<path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5M7 21.5 3.5 18 7 14.5"/><path d="M20.5 13v1.5A3.5 3.5 0 0 1 17 18H3.5"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  bank: '<path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18M12 3 3 8h18z"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
  // categorie
  house: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  droplet: '<path d="M12 2.5S5.5 9.5 5.5 14a6.5 6.5 0 0 0 13 0C18.5 9.5 12 2.5 12 2.5z"/>',
  wifi: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
  building: '<path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M15 9h4a1 1 0 0 1 1 1v11M2 21h20M8 7h3M8 11h3M8 15h3"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  wrench: '<path d="M15 4a5 5 0 0 0-4.6 6.9l-6.7 6.7a1.9 1.9 0 0 0 2.7 2.7l6.7-6.7A5 5 0 0 0 20 9l-3 1-2-2 1-3z"/>',
  car: '<path d="M5 17H3v-4l2-5.5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5L21 13v4h-2M3 13h18M9.5 17h5"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
  fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M4 10h11"/><path d="M15 8h2a2 2 0 0 1 2 2v7a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
  vending: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 17h3"/>',
  store: '<path d="M3 9l1.5-5h15L21 9M3 9h18M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v9h14v-9M10 21v-5h4v5"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.2a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6"/>',
  utensils: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.2 0-4 2.5-4 6v4h4"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  ticket: '<path d="M3 7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4z"/><path d="M15 6v2M15 11v2M15 16v2"/>',
  health: '<path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 9 2.3C21 15 12 20.5 12 20.5z"/><path d="M7 12h2.5l1.5-2.5 2 5 1.5-2.5H17"/>',
  parking: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5"/>',
  plane: '<path d="M2.5 14.5 10 11V5a2 2 0 0 1 4 0v6l7.5 3.5V16L14 14v4l2 1.5V21l-4-1-4 1v-1.5l2-1.5v-4l-7.5 2z"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  hammer: '<path d="m14 12-8.5 8.5a2.1 2.1 0 0 1-3-3L11 9"/><path d="m15 13 6-6-4-4-2 2-2-1-3 3 1 2-1 1"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  transfer: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  vault: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5V7M15.5 12H17M7 20v1.5M17 20v1.5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  plusc: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
};
const CAT_ICON = {
  'Affitto o mutuo': 'house', 'Luce e gas': 'bolt', 'Acqua': 'droplet', 'Internet e telefono casa': 'wifi', 'Condominio e tasse casa': 'building', 'Manutenzione casa': 'hammer',
  'Assicurazione e bollo': 'shield', 'Manutenzione auto': 'wrench', 'Carburante': 'fuel', 'Pedaggi e parcheggi': 'parking', 'Trasporti pubblici e viaggi': 'plane',
  'Spesa alimentare': 'cart', 'Ristoranti e cibo': 'utensils', 'Bar e colazioni': 'coffee', 'Distributori automatici': 'vending', 'Tabacchi': 'store',
  'Salute e farmacia': 'health', 'Sport': 'dumbbell', 'Svago ed eventi': 'ticket', 'Shopping': 'bag', 'Servizi alla persona': 'scissors', 'Abbonamenti e telefonia': 'repeat',
  'Addebito carta su c/c': 'card', 'Giroconti': 'transfer', 'Risparmio': 'vault', 'Stipendio': 'briefcase', 'Altre entrate': 'plusc', 'Rimborsi': 'undo', 'Altro': 'dots',
};
const MACRO_ICON = { 'Casa': 'house', 'Auto e trasporti': 'car', 'Cibo': 'cart', 'Salute': 'health', 'Persona e svago': 'ticket', 'Abbonamenti': 'repeat', 'Finanza': 'card', 'Entrate': 'briefcase', 'Altro': 'dots' };
const iconOf = (c) => CAT_ICON[c.nome] || MACRO_ICON[c.macro] || 'tag';
function ic(name, size = 20, sw = 1.75) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
  s.innerHTML = ICONS[name] || ICONS.tag; return s;
}
const h2 = (icon, t) => { const d = el('div', 'h2'); d.append(ic(icon, 18), el('span', '', t)); return d; };
const btnI = (icon, label, cls = '') => { const b = el('button', 'btn ' + cls); b.append(ic(icon, 17), el('span', '', label)); return b; };
function toast(t, ms = 2600, kind = '') { const d = el('div', 'toast ' + kind); d.append(ic(kind === 'err' ? 'alert' : 'check', 18, 2), el('span', '', t)); document.body.append(d); setTimeout(() => d.remove(), ms); }
function err(e) { console.error(e); toast(e && (e.message || e.error_description) || String(e), 4500, 'err'); }
/* finestra di conferma: restituisce true/false */
function ask(title, text, ok = 'Conferma', danger = true, solo = false) {
  return new Promise((res) => {
    const bg = el('div', 'dlg-bg'); const d = el('div', 'dlg'); d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
    const i = el('div', 'dlg-ic' + (danger ? ' bad' : '')); i.append(ic(danger ? 'alert' : 'check', 22));
    const no = el('button', 'btn', 'Annulla'), yes = el('button', 'btn ' + (danger ? 'danger' : 'pri'), ok);
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } };
    const done = (v) => { bg.remove(); window.removeEventListener('keydown', key, true); res(v); };
    no.onclick = () => done(false); yes.onclick = () => done(true); bg.onclick = (e) => { if (e.target === bg) done(false); };
    window.addEventListener('keydown', key, true);
    const act = el('div', 'dlg-act'); if (solo) act.append(yes); else act.append(no, yes);
    d.append(i, el('div', 'dlg-t', title), el('p', 'dlg-p', text), act); bg.append(d); document.body.append(bg); yes.focus();
  });
}

/* ---------- stato ---------- */
const S = {
  user: null, profilo: null, conti: [], conto: null, membri: [], inviti: [], mieiInviti: [],
  cats: [], catById: new Map(), movs: [], regole: [], budget: [], ricorrenti: [], piani: [], verifiche: [], imports: [],
  view: 'home', mese: thisMonth(), q: '', fCat: '', fMese: '', shown: 150, trendCat: null,
};

/* ---------- categorie automatiche ---------- */
const KEYWORDS = [
  ['Addebito carta su c/c', /PAGAMENTO CON ADDEBITO|SALDO CARTA|ADDEBITO ESTRATTO CONTO CARTA/],
  ['Stipendio', /STIPENDIO|EMOLUMENT|ACCREDITO COMPETENZE|PAGAMENTO STIPEND/],
  ['Affitto o mutuo', /AFFITTO|CANONE LOCAZ|RATA MUTUO|MUTUO/],
  ['Luce e gas', /ENEL|PLENITUDE|EDISON|HERA COMM|A2A|IREN|SORGENIA|ACEA ENERGIA|ILLUMIA|OCTOPUS|SERVIZIO ELETTRICO|ENERGIA|GAS NATURALE/],
  ['Acqua', /ACQUEDOTTO|SERVIZIO IDRICO|GRAN SASSO ACQUA|ACQUA PUBBLICA|ABBANOA|ACEA ATO/],
  ['Internet e telefono casa', /FASTWEB|TIM SPA|TELECOM|VODAFONE ITALIA|WINDTRE|WIND TRE|ILIAD|SKY WIFI|EOLO|TISCALI/],
  ['Condominio e tasse casa', /CONDOMINI|TARI|\bIMU\b|F24|COMUNE DI/],
  ['Assicurazione e bollo', /ASSICURAZ|UNIPOL|GENERALI|ALLIANZ|PRIMA ASSICUR|PRIMA\.IT|CONTE\.IT|GENERTEL|LINEAR|VERTI|BOLLO AUTO|\bACI\b|PAGOPA BOLLO/],
  ['Manutenzione auto', /AUTOFFICINA|OFFICINA|GOMMIST|PNEUMATIC|CARROZZ|REVISIONE|NORAUTO|MIDAS|AUTORICAMBI/],
  ['Carburante', /\bENI\b|SODIFA|\bQ8\b|REFUEL|ITALIANA PETROLI|\bIP\b|DI\.VA\.|TAMOIL|ESSO|AGIP|DISTRIBUTORE|CARBURANT|PETROL|\bAPI\b|TOTALERG|ENILIVE/],
  ['Distributori automatici', /LAQUILA CANADA|FATER PLANT|SOGEDAI|COGES|VENDING|SELECTA|IVS ITALIA/],
  ['Tabacchi', /TABACCHERIA|TABACCHI|^RIV\./],
  ['Spesa alimentare', /CONAD|LIDL|CARREFOUR|COOP|IPERFUTURA|SUPERMERCATO|^MD |IPERCINA|EUROSPIN|\bPAM\b|TIGRE|ALDI|PENNY|DESPAR|SIGMA|CRAI|MAGAZZINI GABRIELLI|TODIS|MACELLERIA|ORTOFRUTTA|SOCIETA' AGRICOLA|VINI E SAPORI|QUICKPIK|ESSELUNGA|IPERMERCATO|EUROSPAR/],
  ['Ristoranti e cibo', /RISTORANT|PIZZ|SUSHI|KEBAB|MC ?DONALD|TRATTORIA|OSTERIA|HAMBURGER|ROADHOUSE|BIRRERIA|PUB|ARROSTICIN|BBQ|MARIO'S|TEGLIA|YUKI|JAPANESE|CINESE|MERCATO CENTRALE|AREA RISTO|RISTOGEST|NONNA|BOTTAROLO|TANDEM|CANTINA|EUROFOCACCIA|PAPRIKA|BURGER|POKE|GIORGIONE|PEPE NERO|DUE LEONI|DELICIOUS|LE PETIT CLOS|VINAMORE|AMICI STRADA|KANGAROO|ISOLA DEL TESORO|LO ZIO|ATTANASIO|ROSTICCERIA|GELAT|AUTOGRILL|JUST ?EAT|DELIVEROO|GLOVO/],
  ['Bar e colazioni', /\bBAR\b|PASTICCERIA|CAFF|CAFE|ZENIT|BRUNDISIUM|MILLEMOLLICHE|PANIFICIO|TOM & JERRY|ILLEVON|MARIANGELA|BAIOCCHI|LA BUSSOLA|DADANI|AQUERELLO|DOLCE|CORNETT/],
  ['Sport', /PADEL|MATCH POINT|PLAYTOMIC|OPEN SPORT|CENTRO SPORTIVO|APEIRON|A S D|\bASD\b|PALESTRA|PISCINA|DECATHLON/],
  ['Svago ed eventi', /TICKET|MOVIEPLEX|CINEMA|ARD EVENTS|DISORDER|BEACH|VILLA BEBE|LIDO|DISCO|EVENT/],
  ['Abbonamenti e telefonia', /GOOGLE|ANTHROPIC|DAZN|NETFLIX|SPOTIFY|APPLE|KENA|PRIME VIDEO|DISNEY|ICLOUD|OPENAI|HO\. MOBILE|NOW TV|SKY /],
  ['Salute e farmacia', /FARMACI|\bASL\b|OSPEDAL|DOTT\.|LAB ANALIS|SANITAR|MEDIC|OTTIC|DENTIST/],
  ['Pedaggi e parcheggi', /CASELLO|AUTOSTRAD|^SDP|INTERPARKING|PARCHEGG|TELEPASS|EASYPARK/],
  ['Trasporti pubblici e viaggi', /TRENITALIA|ITALO|TAXI|\bBUS\b|FLIXBUS|RYANAIR|EASYJET|ITA AIRWAYS|UBER|FREE ?NOW|BOOKING|AIRBNB/],
  ['Shopping', /MEDIAWORLD|DOUGLAS|TALENTO|^HM |H&M|PULL & BEAR|PRMARK|PRIMARK|NEWYORKER|JYSK|NOTINO|BOTTEGA VERDE|VINTED|SCARPEDIEM|RUST STORE|ORO E ARGENTO|TORII|HOME DI ZHU|COSMO|RETAIL BOOSTER|ZARA|AMAZON|AMZN|\bOVS\b|TIGOTA|ACQUA E SAPONE|GLOBO|AQUILONE|BERSHKA|STRADIVARIUS|SEPHORA|KIKO|IKEA|EURONICS|UNIEURO|LIBRERIA|FELTRINELLI|MONDADORI|PIAZZA ITALIA|CALZEDONIA|INTIMISSIMI|FOOT LOCKER|PEPCO|SHEIN|TEMU|ZALANDO|GIUNTI/],
  ['Manutenzione casa', /BRICO|LEROY MERLIN|OBI |FERRAMENTA|IDRAULIC|ELETTRICIST/],
  ['Servizi alla persona', /LAVANDERIA|BARBER|PARRUCCH|COPY SYSTEM|EASY SERVICE|MDR SOLUTIONS|ESTETIC|POSTE/],
];
function merchant(desc) {
  const d = String(desc).replace(/\s+/g, ' ').trim();
  let m = d.length >= 30 ? d.slice(0, 22).trim() : d.replace(/\s+[A-Z]{2}$/, '');
  m = m.replace(/^(SumUp \*|Sum\*|BF \*|MGP\*|PAYPAL \*|PP\*|SQ \*|ZTL\*)/i, '').trim();
  return m || d;
}
const keyOf = (m) => String(m).toUpperCase().replace(/[^A-Z0-9À-Ü&' ]/g, ' ').replace(/\s+/g, ' ').trim();
const catByName = (n) => S.cats.find((c) => c.nome === n && c.conto_id == null) || S.cats.find((c) => c.nome === n);
function ruleCat(key) {
  let best = null;
  for (const r of S.regole) {
    if (r.chiave === key) return r.categoria_id;
    if (r.chiave.length >= 5 && key.length >= 5 && (key.startsWith(r.chiave) || r.chiave.startsWith(key)) && (!best || r.chiave.length > best.chiave.length)) best = r;
  }
  return best ? best.categoria_id : null;
}
function autoCatId(desc, amt) {
  const r = ruleCat(keyOf(merchant(desc)));
  if (r && S.catById.has(r)) return r;
  const u = String(desc).toUpperCase();
  for (const [n, re] of KEYWORDS) if (re.test(u)) { const c = catByName(n); if (c && (amt < 0 || c.tipo !== 'spesa')) return c.id; }
  const fb = catByName(amt > 0 ? 'Altre entrate' : 'Altro');
  return fb ? fb.id : null;
}
const cat = (id) => S.catById.get(id) || { nome: 'Senza categoria', emoji: '', colore: '#94a3b8', tipo: 'spesa', conta: true, macro: 'Altro' };
const isUscita = (m) => { const c = cat(m.categoria_id); return c.conta && c.tipo === 'spesa'; };
const isEntrata = (m) => { const c = cat(m.categoria_id); return c.conta && c.tipo === 'entrata'; };
function emo(c, size) { const b = el('span', 'emo'); const col = c.colore || '#94a3b8'; b.style.background = tint(col, 13); b.style.color = col; b.append(ic(iconOf(c), size ? Math.round(size * .5) : 18)); if (size) b.style.width = b.style.height = size + 'px'; return b; }

/* ---------- colore dell'andamento: verde → arancio → rosso ---------- */
function hueFor(pct) {
  const v = S.conto ? Number(S.conto.soglia_verde) : 70, r = S.conto ? Number(S.conto.soglia_rossa) : 90;
  if (pct == null) return 230;
  if (pct <= v) return 150 - (pct / v) * 45;
  if (pct <= r) return 62 - ((pct - v) / (r - v)) * 34;
  return Math.max(0, 26 - (pct - r) * 1.2);
}
const heroBg = (pct) => { const h = hueFor(pct); return pct == null ? 'linear-gradient(140deg,#121c30,#263553)' : `linear-gradient(140deg, hsl(${h} 55% 22%), hsl(${Math.max(0, h - 10)} 60% 34%))`; };
const barColor = (pct) => `hsl(${hueFor(pct)} 62% 42%)`;

/* =====================================================================
   ACCESSO
   ===================================================================== */
function showAuth(msg) {
  $('app').hidden = true; const a = $('auth'); a.hidden = false; a.className = 'auth'; a.replaceChildren();
  const c = el('div', 'card');
  const logo = el('img', 'logo'); logo.src = './icons/icon-192.png'; logo.style.width = logo.style.height = '48px'; logo.style.borderRadius = '13px';
  c.append(logo, el('h1', '', 'Le mie spese'), el('p', 'hint', 'Spese, entrate e obiettivi: tuoi e di famiglia.'));
  const gb = el('button', 'btn gbtn'); gb.append(el('span', '', 'G'), el('span', '', 'Continua con Google'));
  gb.firstChild.style.cssText = 'font-weight:700;color:#4285f4;font-size:17px';
  gb.onclick = async () => { const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: SITE } }); if (error) err(error); };
  const form = el('form', 'form'); form.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  const em = el('input', 'inp'); em.type = 'email'; em.placeholder = 'Email'; em.autocomplete = 'email'; em.required = true;
  const pw = el('input', 'inp'); pw.type = 'password'; pw.placeholder = 'Password'; pw.autocomplete = 'current-password';
  const b1 = el('button', 'btn pri', 'Accedi'); b1.type = 'submit';
  const row = el('div', 'row'); const b2 = el('button', 'btn', 'Crea account'); b2.type = 'button'; const b3 = el('button', 'btn', 'Link via email'); b3.type = 'button';
  b2.style.flex = b3.style.flex = '1'; row.append(b2, b3);
  const forgot = el('button', 'btn sm ghost', 'Password dimenticata?'); forgot.type = 'button';
  const out = el('div'); const mkMsg = (t, ok) => { const d = el('div', 'msg ' + (ok ? 'ok' : 'err')); d.append(ic(ok ? 'check' : 'alert', 18), el('span', '', t)); return d; }; if (msg) out.append(mkMsg(msg, true));
  form.append(em, pw, b1, row, forgot);
  const say = (t, ok = true) => out.replaceChildren(mkMsg(t, ok));
  form.onsubmit = async (e) => {
    e.preventDefault(); b1.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value });
    b1.disabled = false; if (error) say(error.message === 'Invalid login credentials' ? 'Email o password sbagliate.' : error.message, false);
  };
  b2.onclick = async () => {
    if (!em.value || pw.value.length < 8) return say('Scrivi la tua email e una password di almeno 8 caratteri.', false);
    const { data, error } = await sb.auth.signUp({ email: em.value.trim(), password: pw.value, options: { emailRedirectTo: SITE } });
    if (error) return say(error.message, false);
    say(data.session ? 'Account creato!' : 'Account creato: apri l’email che ti abbiamo mandato e tocca il link per confermarlo.');
  };
  b3.onclick = async () => {
    if (!em.value) return say('Scrivi prima la tua email.', false);
    const { error } = await sb.auth.signInWithOtp({ email: em.value.trim(), options: { emailRedirectTo: SITE } });
    say(error ? error.message : 'Ti abbiamo mandato un link: aprilo da questo dispositivo per entrare.', !error);
  };
  forgot.onclick = async () => {
    if (!em.value) return say('Scrivi prima la tua email.', false);
    const { error } = await sb.auth.resetPasswordForEmail(em.value.trim(), { redirectTo: SITE });
    say(error ? error.message : 'Ti abbiamo mandato un’email per scegliere una nuova password.', !error);
  };
  c.append(gb, el('div', 'or', 'oppure'), form, out);
  a.append(c);
}
function askNewPassword() {
  sheet('Scegli una nuova password', (f, close) => {
    const pw = el('input', 'inp'); pw.type = 'password'; pw.placeholder = 'Nuova password (almeno 8 caratteri)';
    const b = el('button', 'btn pri', 'Salva password');
    b.onclick = async () => { if (pw.value.length < 8) return toast('Almeno 8 caratteri'); const { error } = await sb.auth.updateUser({ password: pw.value }); if (error) return err(error); toast('Password aggiornata'); close(); };
    f.append(pw, b);
  });
}

/* =====================================================================
   CARICAMENTO DATI
   ===================================================================== */
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
async function all(table, build) {
  const out = []; for (let from = 0; ; from += 1000) { const d = await q(build(sb.from(table).select('*')).range(from, from + 999)); out.push(...d); if (d.length < 1000) break; } return out;
}
async function boot() {
  $('auth').hidden = true; $('app').hidden = false;
  try {
    const { data: { user } } = await sb.auth.getUser(); S.user = user;
    S.profilo = (await q(sb.from('profili').select('*').eq('id', user.id))).at(0) || null;
    S.mieiInviti = (await q(sb.from('inviti').select('*').eq('stato', 'attesa'))).filter((i) => (i.email || '').toLowerCase() === (user.email || '').toLowerCase());
    await loadConti();
    const saved = (() => { try { return localStorage.getItem('lms_conto'); } catch (e) { return null; } })();
    await selectConto((S.conti.find((c) => c.id === saved) || S.conti.find((c) => c.tipo === 'personale') || S.conti[0] || {}).id);
  } catch (e) { err(e); }
}
async function loadConti() {
  S.conti = await q(sb.from('conti').select('*').order('creato_il'));
  const sel = $('conto');
  sel.replaceChildren(...S.conti.map((c) => new Option(c.nome + (c.tipo === 'condiviso' ? ' · condiviso' : ''), c.id)));
  sel.onchange = () => selectConto(sel.value);
}
async function selectConto(id) {
  if (!id) { $('main').replaceChildren(el('div', 'empty', 'Nessun conto trovato.')); return; }
  S.conto = S.conti.find((c) => c.id === id); $('conto').value = id;
  try { localStorage.setItem('lms_conto', id); } catch (e) {}
  $('main').replaceChildren(el('div', 'loading', 'Carico i movimenti…'));
  try {
    const [cats, movs, regole, budget, ric, piani, membri, imports] = await Promise.all([
      q(sb.from('categorie').select('*').or(`conto_id.is.null,conto_id.eq.${id}`).order('ordine')),
      all('movimenti', (b) => b.eq('conto_id', id).order('data', { ascending: false }).order('creato_il', { ascending: false })),
      q(sb.from('regole').select('*').eq('conto_id', id)),
      q(sb.from('budget').select('*').eq('conto_id', id)),
      q(sb.from('ricorrenti').select('*').eq('conto_id', id).order('prossima')),
      q(sb.from('piani_azione').select('*').eq('conto_id', id).order('creato_il', { ascending: false })),
      q(sb.from('membri_conto').select('*').eq('conto_id', id)),
      q(sb.from('importazioni').select('*').eq('conto_id', id).order('creato_il', { ascending: false }).limit(20)),
    ]);
    Object.assign(S, { cats, movs, regole, budget, ricorrenti: ric, piani, membri, imports });
    S.catById = new Map(cats.map((c) => [c.id, c]));
    S.verifiche = piani.length ? await q(sb.from('verifiche_piano').select('*').in('piano_id', piani.map((p) => p.id))) : [];
    S.inviti = S.conto.tipo === 'condiviso' ? await q(sb.from('inviti').select('*').eq('conto_id', id).eq('stato', 'attesa')) : [];
    await loadBanca();
    await processRicorrenti();
    render();
    if (!(await bancaRitorno())) autoAvvisi();
    syncBanca();
  } catch (e) { err(e); }
}
async function reloadMovs() { S.movs = await all('movimenti', (b) => b.eq('conto_id', S.conto.id).order('data', { ascending: false }).order('creato_il', { ascending: false })); }

/* spese fisse: registra quelle scadute e sposta la prossima data */
function nextDate(d, f) {
  const [y, m, g] = d.split('-').map(Number); const step = { settimanale: 0, mensile: 1, bimestrale: 2, trimestrale: 3, semestrale: 6, annuale: 12 }[f];
  if (f === 'settimanale') { const x = new Date(y, m - 1, g + 7); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; }
  const k = addMonths(`${y}-${pad(m)}`, step); return `${k}-${pad(Math.min(g, daysInMonth(k)))}`;
}
async function processRicorrenti() {
  const t = today(); let n = 0;
  for (const r of S.ricorrenti) {
    if (!r.attiva) continue; let p = r.prossima; const rows = [];
    while (p <= t && rows.length < 24) { rows.push({ conto_id: S.conto.id, data: p, descrizione: r.descrizione, esercente: r.descrizione, importo: r.importo, categoria_id: r.categoria_id, categoria_manuale: true, fonte: 'ricorrente' }); p = nextDate(p, r.frequenza); }
    if (!rows.length) continue;
    await q(sb.from('movimenti').insert(rows)); await q(sb.from('ricorrenti').update({ prossima: p }).eq('id', r.id)); r.prossima = p; n += rows.length;
  }
  if (n) { await reloadMovs(); toast(`Registrate ${n} voci fisse`); }
}

/* =====================================================================
   NAVIGAZIONE
   ===================================================================== */
const TABS = [['home', 'dashboard', 'Panoramica'], ['movimenti', 'receipt', 'Movimenti'], ['andamento', 'chart', 'Andamento'], ['piani', 'target', 'Piani'], ['altro', 'sliders', 'Altro']];
function buildNav() {
  document.querySelectorAll('[data-nav]').forEach((nav) => nav.replaceChildren(...TABS.map(([id, icn, l]) => {
    const b = el('button', 'tab'); b.dataset.v = id; b.append(ic(icn, 21), el('span', '', l)); b.onclick = () => go(id); return b;
  })));
}
function go(v) { S.view = v; render(); window.scrollTo({ top: 0 }); }
function render() {
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.v === S.view));
  const m = $('main'); m.replaceChildren();
  const v = el('section', 'view'); m.append(v);
  if (S.mieiInviti.length) v.append(invitiBanner());
  updateBell();
  ({ home: vHome, movimenti: vMovimenti, andamento: vAndamento, piani: vPiani, altro: vAltro })[S.view](v);
}
function invitiBanner() {
  const b = el('div', 'banner');
  b.append(ic('users', 20), el('span', 'sp', `Hai ${S.mieiInviti.length === 1 ? 'un invito' : S.mieiInviti.length + ' inviti'} a un conto condiviso.`));
  const ok = el('button', 'btn pri sm', 'Accetta');
  ok.onclick = async () => {
    try { let last; for (const i of S.mieiInviti) last = await q(sb.rpc('accetta_invito', { p_invito: i.id })); S.mieiInviti = []; await loadConti(); await selectConto(last); toast('Sei entrato nel conto condiviso'); } catch (e) { err(e); }
  };
  b.append(ok); return b;
}

/* =====================================================================
   CALCOLI
   ===================================================================== */
const monthOf = (m) => m.data.slice(0, 7);
function monthTotals(k) {
  let spese = 0, entrate = 0;
  for (const m of S.movs) { if (monthOf(m) !== k) continue; if (isUscita(m)) spese -= m.importo; else if (isEntrata(m)) entrate += Number(m.importo); }
  return { spese: round2(spese), entrate: round2(entrate) };
}
function allMonths() {
  if (!S.movs.length) return [thisMonth()];
  const ds = S.movs.map((m) => m.data).sort(); const a = ds[0].slice(0, 7), b = [ds.at(-1).slice(0, 7), thisMonth()].sort().at(-1);
  return monthsBetween(a, b);
}
function budgetTot() { return S.budget.find((b) => !b.categoria_id); }
/* base di confronto: entrate del mese, altrimenti media entrate 3 mesi, altrimenti budget in euro */
function baseFor(k) {
  const t = monthTotals(k); const bt = budgetTot();
  let base = t.entrate, label = 'delle entrate del mese';
  if (!base) { const prev = [1, 2, 3].map((i) => monthTotals(addMonths(k, -i)).entrate).filter(Boolean); if (prev.length) { base = prev.reduce((a, b) => a + b) / prev.length; label = 'delle entrate medie'; } }
  if (bt && bt.percentuale_entrate && base) { base = base * Number(bt.percentuale_entrate) / 100; label = `del budget (${bt.percentuale_entrate}% entrate)`; }
  else if (bt && bt.importo_mensile) { base = Number(bt.importo_mensile); label = 'del budget mensile'; }
  return { base: base || null, label, ...t };
}
const catSpend = (k) => { const m = new Map(); for (const x of S.movs) if (monthOf(x) === k && isUscita(x)) m.set(x.categoria_id, (m.get(x.categoria_id) || 0) - x.importo); return m; };

/* =====================================================================
   GRAFICO A BARRE (SVG)
   ===================================================================== */
function barChart(box, items, opt = {}) {
  const draw = () => {
    box.replaceChildren();
    const W = Math.max(box.clientWidth, 260), H = opt.height || 210, m = { t: 10, r: 6, b: 24, l: 6 };
    const max = Math.max(1, ...items.map((i) => i.value), opt.line || 0);
    const step = Math.pow(10, Math.floor(Math.log10(max))); const nice = [1, 2, 2.5, 5, 10].map((k) => k * step).find((s) => max / s <= 5) || step * 10;
    const top = Math.ceil(max / nice) * nice; const ticks = []; for (let v = 0; v <= top + 1e-9; v += nice) ticks.push(v);
    const NS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', opt.label || 'Grafico'); box.append(svg);
    const mk = (tag, at, txt) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; svg.append(e); return e; };
    let lw = 0; const labels = ticks.map((v) => { const t = mk('text', { 'text-anchor': 'end' }, EUR0.format(v)); lw = Math.max(lw, t.getComputedTextLength() || 40); return t; });
    m.l = lw + 10; const y = (v) => H - m.b - (v / top) * (H - m.t - m.b);
    labels.forEach((t, i) => { t.setAttribute('x', m.l - 6); t.setAttribute('y', y(ticks[i]) + 4); });
    ticks.forEach((v) => mk('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: 'var(--line)' }));
    const n = items.length || 1, bw = (W - m.l - m.r) / n, padd = Math.min(bw * 0.22, 10), every = bw < 34 ? Math.ceil(34 / bw) : 1;
    const tip = el('div', 'tip'); box.append(tip);
    items.forEach((it, i) => {
      const x = m.l + i * bw + padd / 2, w = Math.max(1, bw - padd), v = Math.max(0, it.value);
      const r = mk('rect', { x, y: y(v), width: w, height: Math.max(0, y(0) - y(v)), rx: Math.min(6, w / 3), fill: it.color || opt.color || 'var(--accent)' });
      if (opt.selected && opt.selected !== it.key) r.setAttribute('opacity', 0.35);
      if (opt.onClick) { r.style.cursor = 'pointer'; r.addEventListener('click', () => opt.onClick(it)); }
      const show = (e) => { const bb = box.getBoundingClientRect(); tip.replaceChildren(el('span', '', it.tipTitle || it.label), el('b', '', EUR.format(it.value)), el('span', '', it.tipSub || '')); tip.style.display = 'block'; const tw = tip.offsetWidth; tip.style.left = Math.min(Math.max(e.clientX - bb.left - tw / 2, 0), bb.width - tw) + 'px'; tip.style.top = Math.max(y(v) - 64, 0) + 'px'; };
      r.addEventListener('pointerenter', show); r.addEventListener('pointermove', show); r.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
      if ((n - 1 - i) % every === 0) mk('text', { x: x + w / 2, y: H - 6, 'text-anchor': 'middle' }, it.label);
    });
    if (opt.line > 0) mk('line', { x1: m.l, x2: W - m.r, y1: y(opt.line), y2: y(opt.line), stroke: 'var(--fg)', 'stroke-opacity': .55, 'stroke-dasharray': '5 5', 'stroke-width': 1.5, 'pointer-events': 'none' });
  };
  draw(); new ResizeObserver(() => { if (box.isConnected) draw(); }).observe(box);
}

/* =====================================================================
   PANORAMICA
   ===================================================================== */
function vHome(v) {
  const k = S.mese, b = baseFor(k), pct = b.base ? b.spese / b.base * 100 : null;
  const hero = el('div', 'card hero'); hero.style.background = heroBg(pct);
  const top = el('div', 'row'); const lbl = el('div', 'lbl sp', 'Spese del mese'); const ms = el('select');
  allMonths().reverse().forEach((x) => ms.append(new Option(fMonL(x), x))); ms.value = k; ms.onchange = () => { S.mese = ms.value; render(); };
  top.append(lbl, ms);
  const big = el('div', 'big', EUR.format(b.spese));
  const sub = el('div', 'sub');
  if (pct == null) sub.textContent = 'Aggiungi le entrate (stipendio) o un budget per vedere l’andamento.';
  else { const pl = el('span', 'pill'); pl.append(ic(pct <= S.conto.soglia_verde ? 'check' : 'alert', 14, 2), el('span', '', pct <= S.conto.soglia_verde ? 'In linea' : pct <= S.conto.soglia_rossa ? 'Attenzione' : 'Oltre l’obiettivo')); sub.append(pl, el('span', '', `${Math.round(pct)}% ${b.label}`)); }
  hero.append(top, big, sub);
  if (pct != null) {
    const mt = el('div', 'meter'); const tr = el('div', 'track'); const f = el('div', 'fill'); f.style.width = Math.min(100, pct) + '%'; tr.append(f);
    const marks = el('div', 'marks'); marks.append(el('span', '', '0%'), el('span', '', `verde ≤ ${S.conto.soglia_verde}%`), el('span', '', `rosso > ${S.conto.soglia_rossa}%`), el('span', '', EUR0.format(b.base)));
    mt.append(tr, marks); hero.append(mt);
  }
  const kp = el('div', 'kpis');
  const kpi = (val, lab) => { const d = el('div', 'kpi'); d.append(el('b', '', val), el('span', '', lab)); return d; };
  let proj = b.spese;
  if (k === thisMonth()) { const g = new Date().getDate(); proj = b.spese / g * daysInMonth(k); }
  kp.append(kpi(EUR0.format(b.entrate), 'entrate'), kpi(EUR0.format(b.entrate - b.spese).replace('-', '−'), 'risparmio'), kpi(EUR0.format(proj), k === thisMonth() ? 'stima fine mese' : 'totale mese'));
  hero.append(kp); v.append(hero);

  // promemoria spese fisse in arrivo
  const soon = S.ricorrenti.filter((r) => r.attiva && (new Date(r.prossima) - new Date(today())) / 86400000 <= r.promemoria_giorni);
  if (soon.length) { const bn = el('div', 'banner'); bn.append(ic('calendar', 18), el('span', 'sp', 'In arrivo: ' + soon.map((r) => `${r.descrizione} ${EUR.format(Math.abs(r.importo))} il ${fDay(r.prossima)}`).join(' · '))); v.append(bn); }

  // andamento 12 mesi
  const c1 = el('div', 'card'); c1.append(h2('chart', 'Ultimi 12 mesi'), el('p', 'hint', 'Il colore di ogni barra segue l’obiettivo di quel mese. Tocca per aprirlo.'));
  const ch = el('div', 'chart'); c1.append(ch); v.append(c1);
  const months = monthsBetween(addMonths(thisMonth(), -11), thisMonth());
  barChart(ch, months.map((x) => { const bb = baseFor(x); const p = bb.base ? bb.spese / bb.base * 100 : null; return { key: x, label: fMonS(x), value: bb.spese, color: p == null ? 'var(--accent)' : barColor(p), tipTitle: fMonL(x), tipSub: bb.entrate ? `entrate ${EUR0.format(bb.entrate)}` : '' }; }), { selected: k, onClick: (it) => { S.mese = it.key; render(); }, label: 'Spese mensili' });

  // categorie raggruppate per macro
  const c2 = el('div', 'card'); c2.append(h2('wallet', 'Dove sono andati i soldi'), el('p', 'hint', 'Con un budget la barra mostra quanto ne hai usato; tocca una voce per i dettagli.'));
  const cs = catSpend(k); const byMacro = new Map();
  for (const [id, val] of cs) { const c = cat(id); if (!byMacro.has(c.macro)) byMacro.set(c.macro, []); byMacro.get(c.macro).push([c, id, val]); }
  const macros = [...byMacro.entries()].map(([mname, arr]) => [mname, arr.sort((a, b) => b[2] - a[2]), arr.reduce((s, x) => s + x[2], 0)]).sort((a, b) => b[2] - a[2]);
  const maxv = Math.max(1, ...[...cs.values()]);
  for (const [mname, arr, tot] of macros) {
    const box = el('div', 'macro'); const mh = el('div', 'mh'); mh.append(el('span', '', mname), el('span', '', EUR.format(tot))); box.append(mh);
    for (const [c, id, val] of arr) box.append(catRow(c, id, val, maxv));
    c2.append(box);
  }
  if (!macros.length) c2.append(el('div', 'empty', 'Nessuna spesa in questo mese.'));
  v.append(c2);
}
function catRow(c, id, val, maxv) {
  const b = el('button', 'crow'); const mid = el('div'); const nm = el('div', 'nm');
  const bud = S.budget.find((x) => x.categoria_id === id && x.importo_mensile);
  nm.append(el('span', '', c.nome), el('small', '', bud ? `${Math.round(val / bud.importo_mensile * 100)}% di ${EUR0.format(bud.importo_mensile)}` : ''));
  const bar = el('div', 'bar'); const i = el('i');
  if (bud) { const p = val / bud.importo_mensile * 100; i.style.width = Math.min(100, p) + '%'; i.style.background = barColor(p * (S.conto.soglia_rossa / 100)); }
  else { i.style.width = Math.max(2, val / maxv * 100) + '%'; i.style.background = c.colore; }
  bar.append(i); mid.append(nm, bar); b.append(emo(c), mid, el('span', 'val', EUR.format(val)));
  b.onclick = () => { S.trendCat = id; go('andamento'); };
  return b;
}

/* =====================================================================
   MOVIMENTI
   ===================================================================== */
function vMovimenti(v) {
  const c = el('div', 'card'); const r1 = el('div', 'row');
  const qi = el('input', 'inp'); qi.type = 'search'; qi.placeholder = 'Cerca esercente, categoria, nota'; qi.value = S.q; const qw = el('div', 'search'); qw.append(ic('search', 18), qi);
  let tm; qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { S.q = qi.value; S.shown = 150; drawList(); }, 200); };
  const sc = el('select', 'sel'); sc.append(new Option('Tutte le categorie', ''), new Option('Da sistemare', '__altro'), ...S.cats.map((x) => new Option(x.nome, x.id))); sc.value = S.fCat;
  sc.onchange = () => { S.fCat = sc.value; S.shown = 150; drawList(); };
  const sm = el('select', 'sel'); sm.append(new Option('Tutti i mesi', ''), ...allMonths().reverse().map((x) => new Option(fMonL(x), x))); sm.value = S.fMese;
  sm.onchange = () => { S.fMese = sm.value; S.shown = 150; drawList(); };
  r1.append(qw, sc, sm); const info = el('div', 'hint'); info.style.margin = '10px 0 0'; c.append(r1, info); v.append(c);
  const lc = el('div', 'card'); lc.style.padding = '6px 14px'; const list = el('div'); const more = el('button', 'btn', 'Mostra altri'); more.hidden = true;
  more.onclick = () => { S.shown += 300; drawList(); };
  const mw = el('div'); mw.style.cssText = 'text-align:center;padding:10px'; mw.append(more); lc.append(list, mw); v.append(lc);
  function drawList() {
    const ql = S.q.trim().toLowerCase(); const altro = catByName('Altro');
    const rows = S.movs.filter((m) => (!S.fCat || (S.fCat === '__altro' ? m.categoria_id === (altro && altro.id) || !m.categoria_id : m.categoria_id === S.fCat)) && (!S.fMese || monthOf(m) === S.fMese) && (!ql || (m.descrizione + ' ' + cat(m.categoria_id).nome + ' ' + (m.note || '')).toLowerCase().includes(ql)));
    const tot = rows.reduce((s, m) => s + (isUscita(m) ? -m.importo : 0), 0);
    info.textContent = `${rows.length.toLocaleString('it-IT')} movimenti · ${EUR.format(tot)} di spese`;
    const frag = document.createDocumentFragment(); let last = '';
    for (const m of rows.slice(0, S.shown)) {
      if (m.data !== last) { last = m.data; const h = el('div', 'day'); h.append(el('span', '', fDay(m.data))); frag.append(h); }
      frag.append(txRow(m));
    }
    list.replaceChildren(rows.length ? frag : el('div', 'empty', 'Nessun movimento.')); more.hidden = rows.length <= S.shown;
  }
  drawList();
}
const CANALI = { bper: 'BPER', postepay: 'Postepay', paypal: 'PayPal', altro: 'altra app' };
function txRow(m) {
  const c = cat(m.categoria_id); const r = el('div', 'tx'); r.title = m.descrizione;
  const mid = el('div'); const meta = el('div', 'meta', c.nome);
  if (m.categoria_manuale) meta.append(el('span', 'badge b2', 'scelta da te'));
  if (m.stato === 'in_attesa') meta.append(el('span', 'badge', 'in attesa'));
  if (m.fonte === 'ricorrente') meta.append(el('span', 'badge b2', 'fissa'));
  if (m.fonte === 'notifica') meta.append(el('span', 'badge b2', 'notifica ' + (CANALI[m.canale] || '')));
  else if (m.canale) meta.append(el('span', 'badge b2', CANALI[m.canale] || m.canale));
  mid.append(el('div', 'name', m.esercente || merchant(m.descrizione)), meta);
  const a = el('div', 'amt' + (m.importo > 0 ? ' pos' : ''), (m.importo > 0 ? '+' : '') + EUR.format(m.importo).replace('-', '−'));
  r.append(emo(c), mid, a); r.onclick = () => editMov(m); return r;
}

/* ---------- foglio modale generico ---------- */
function sheet(title, build) {
  const bg = el('div', 'sheet-bg'); const s = el('div', 'sheet'); s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
  const close = () => { bg.remove(); document.removeEventListener('keydown', esc); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc); bg.onclick = (e) => { if (e.target === bg) close(); };
  const f = el('div', 'form'); const hd = el('div', 'head'); const xb = el('button', 'x'); xb.setAttribute('aria-label', 'Chiudi'); xb.append(ic('x', 20)); xb.onclick = () => close(); hd.append(el('div', 't', title), xb); s.append(hd, f); bg.append(s); document.body.append(bg);
  build(f, close, s); return close;
}
const field = (label, input) => { const l = el('label', 'f'); l.append(el('span', '', label), input); return l; };
const mkInput = (type, val, ph) => { const i = el('input', 'inp'); i.type = type; if (val != null) i.value = val; if (ph) i.placeholder = ph; return i; };
function catSelect(tipo, val) {
  const s = el('select', 'inp');
  const groups = new Map(); S.cats.filter((c) => !tipo || c.tipo === tipo || c.tipo === 'neutra').forEach((c) => { if (!groups.has(c.macro)) groups.set(c.macro, []); groups.get(c.macro).push(c); });
  for (const [g, arr] of groups) { const og = el('optgroup'); og.label = g; arr.forEach((c) => og.append(new Option(c.nome, c.id))); s.append(og); }
  if (val) s.value = val; return s;
}

/* ---------- nuovo / modifica movimento ---------- */
function editMov(m) {
  const isNew = !m; m = m || { data: today(), importo: null, descrizione: '', note: '' };
  sheet(isNew ? 'Nuovo movimento' : (m.esercente || 'Movimento'), (f, close) => {
    if (!isNew) f.append(el('div', 'hint', `${fDay(m.data)} · ${m.descrizione}`));
    let tipo = m.importo > 0 ? 'entrata' : 'spesa';
    const seg = el('div', 'seg'); const bS = el('button', '', '− Spesa'), bE = el('button', '', '+ Entrata'); seg.append(bS, bE);
    const imp = mkInput('number', m.importo != null ? Math.abs(round2(m.importo)) : '', '0,00'); imp.inputMode = 'decimal'; imp.step = '0.01'; imp.style.fontSize = '24px'; imp.style.fontWeight = '700';
    const desc = mkInput('text', m.descrizione, 'Descrizione (es. Benzina Eni)');
    const dt = mkInput('date', m.data); const note = mkInput('text', m.note || '', 'Nota (facoltativa)');
    let cs = catSelect(tipo, m.categoria_id || null); const csWrap = field('Categoria', cs);
    const setTipo = (t) => { tipo = t; bS.classList.toggle('on', t === 'spesa'); bE.classList.toggle('on', t === 'entrata'); const n = catSelect(t, cs.value); cs.replaceWith(n); cs = n; };
    bS.onclick = () => setTipo('spesa'); bE.onclick = () => setTipo('entrata'); setTipo(tipo);
    desc.onblur = () => { if (isNew && desc.value) cs.value = autoCatId(desc.value, tipo === 'spesa' ? -1 : 1) || cs.value; };
    const all = el('label', 'check'); const cb = el('input'); cb.type = 'checkbox'; cb.checked = true;
    const k = keyOf(m.esercente || merchant(m.descrizione || '')); const same = S.movs.filter((x) => x.id !== m.id && keyOf(x.esercente || merchant(x.descrizione)) === k);
    all.append(cb, el('span', '', same.length ? `Usa la stessa categoria per gli altri ${same.length} movimenti di «${m.esercente || ''}» e per i prossimi` : `Ricorda la categoria per «${m.esercente || 'questo esercente'}» nei prossimi estratti`));
    const save = el('button', 'btn pri', isNew ? 'Aggiungi' : 'Salva');
    f.append(seg, field('Importo (€)', imp), field('Descrizione', desc), csWrap, field('Data', dt), field('Nota', note));
    if (!isNew) f.append(all);
    const row = el('div', 'row'); if (!isNew) { const del = el('button', 'btn dan', 'Elimina'); del.onclick = async (e) => { if (!(await ask('Eliminare il movimento?', 'Verrà cancellato definitivamente.', 'Elimina'))) return; try { await q(sb.from('movimenti').delete().eq('id', m.id)); S.movs = S.movs.filter((x) => x.id !== m.id); close(); render(); toast('Movimento eliminato'); } catch (x) { err(x); } }; row.append(del); }
    row.append(el('span', 'sp'), save); f.append(row);
    save.onclick = async () => {
      const val = parseFloat(String(imp.value).replace(',', '.'));
      if (!val || !desc.value.trim()) return toast('Inserisci importo e descrizione');
      const rec = { conto_id: S.conto.id, data: dt.value || today(), descrizione: desc.value.trim(), esercente: isNew ? merchant(desc.value.trim()) : m.esercente, importo: round2(tipo === 'spesa' ? -Math.abs(val) : Math.abs(val)), categoria_id: cs.value || null, note: note.value || null };
      save.disabled = true;
      try {
        if (isNew) { rec.fonte = 'manuale'; rec.categoria_manuale = true; const [n] = await q(sb.from('movimenti').insert(rec).select()); S.movs.unshift(n); }
        else {
          const changedCat = rec.categoria_id !== m.categoria_id;
          if (changedCat && cb.checked) {
            await q(sb.from('regole').upsert({ conto_id: S.conto.id, chiave: k, categoria_id: rec.categoria_id }, { onConflict: 'conto_id,chiave' }));
            const ids = same.filter((x) => !x.categoria_manuale).map((x) => x.id);
            for (let i = 0; i < ids.length; i += 200) await q(sb.from('movimenti').update({ categoria_id: rec.categoria_id }).in('id', ids.slice(i, i + 200)));
            S.movs.forEach((x) => { if (ids.includes(x.id)) x.categoria_id = rec.categoria_id; });
            S.regole = await q(sb.from('regole').select('*').eq('conto_id', S.conto.id));
            rec.categoria_manuale = false;
          } else if (changedCat) rec.categoria_manuale = true;
          const [n] = await q(sb.from('movimenti').update(rec).eq('id', m.id).select()); Object.assign(m, n);
        }
        S.movs.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0)); close(); render(); toast('Salvato');
      } catch (x) { save.disabled = false; err(x); }
    };
    if (isNew) setTimeout(() => imp.focus(), 50);
  });
}

/* =====================================================================
   ANDAMENTO
   ===================================================================== */
function vAndamento(v) {
  const months = allMonths(); const usable = S.cats.filter((c) => c.tipo === 'spesa');
  if (!S.trendCat || !S.catById.has(S.trendCat)) { const cs = catSpend(S.mese); S.trendCat = ([...cs.entries()].sort((a, b) => b[1] - a[1])[0] || [usable[0] && usable[0].id])[0]; }
  const c1 = el('div', 'card'); c1.append(h2('trend', 'Andamento per categoria'), el('p', 'hint', 'La linea tratteggiata è la media. Tocca un mese per vederne i movimenti.'));
  const chips = el('div', 'chips');
  usable.forEach((c) => { const b = el('button', 'chip' + (c.id === S.trendCat ? ' on' : ''), c.nome); if (c.id === S.trendCat) b.style.background = c.colore; b.onclick = () => { S.trendCat = c.id; render(); }; chips.append(b); });
  const cc = cat(S.trendCat); const vals = months.map((k) => ({ k, v: S.movs.filter((m) => m.categoria_id === S.trendCat && monthOf(m) === k).reduce((s, m) => s - m.importo, 0) }));
  const tot = vals.reduce((s, x) => s + x.v, 0), avg = vals.length ? tot / vals.length : 0, max = vals.reduce((a, b) => (b.v > a.v ? b : a), vals[0]);
  const l3 = vals.slice(-4, -1), p3 = vals.slice(-7, -4); const s3 = (a) => a.reduce((s, x) => s + x.v, 0) / (a.length || 1);
  const delta = p3.length === 3 && s3(p3) > 0 ? (s3(l3) - s3(p3)) / s3(p3) : null;
  const stats = el('div', 'kpis'); stats.style.margin = '4px 0 14px';
  const st = (val, lab, col) => { const d = el('div', 'item'); d.style.flexDirection = 'column'; d.style.alignItems = 'flex-start'; const b = el('b', '', val); if (col) b.style.color = col; d.append(el('span', 'hint', lab), b); d.firstChild.style.margin = 0; return d; };
  stats.append(st(EUR.format(avg), 'Media al mese'), st(max ? `${fMonS(max.k)} · ${EUR0.format(max.v)}` : '—', 'Mese più caro'), st(delta == null ? '—' : `${delta > 0 ? '▲' : '▼'} ${Math.abs(Math.round(delta * 100))}%`, 'Ultimi 3 mesi vs 3 prima', delta == null ? '' : delta > 0 ? 'var(--bad)' : 'var(--ok)'));
  const ch = el('div', 'chart'); c1.append(chips, stats, ch);
  const plan = btnI('target', `Crea un piano per ridurre «${cc.nome}»`); plan.style.marginTop = '12px'; plan.onclick = () => editPiano(null, S.trendCat); c1.append(plan);
  v.append(c1);
  barChart(ch, vals.map((x) => ({ key: x.k, label: fMonS(x.k), value: x.v, color: cc.colore, tipTitle: `${cc.nome} · ${fMonL(x.k)}` })), { line: avg, label: `Spesa mensile ${cc.nome}`, onClick: (it) => { S.fCat = S.trendCat; S.fMese = it.key; S.q = ''; go('movimenti'); } });

  // mappa categorie × mesi
  const c2 = el('div', 'card'); c2.append(h2('dashboard', 'Tutte le categorie, mese per mese'), el('p', 'hint', 'Più il riquadro è intenso, più quel mese pesa per quella categoria.'));
  const wrap = el('div'); wrap.style.overflow = 'auto'; const t = el('table'); t.style.cssText = 'border-collapse:separate;border-spacing:3px;font-size:12px;font-variant-numeric:tabular-nums';
  const hr = el('tr'); hr.append(el('th', '', '')); months.forEach((k) => { const th = el('th', '', fMonS(k)); th.style.cssText = 'color:var(--muted);white-space:nowrap;padding:4px'; hr.append(th); }); t.append(hr);
  const rows = usable.map((c) => { const vs = months.map((k) => S.movs.filter((m) => m.categoria_id === c.id && monthOf(m) === k).reduce((s, m) => s - m.importo, 0)); return { c, vs, tot: vs.reduce((a, b) => a + b, 0) }; }).filter((r) => r.tot > 0).sort((a, b) => b.tot - a.tot);
  rows.forEach((r) => {
    const tr = el('tr'); tr.style.cursor = 'pointer'; tr.onclick = () => { S.trendCat = r.c.id; render(); };
    const td0 = el('td'); const dt0 = el('span', 'dot'); dt0.style.background = r.c.colore; td0.append(dt0, r.c.nome); td0.style.cssText = 'position:sticky;left:0;background:var(--panel);font-weight:600;white-space:nowrap;padding:6px 8px'; tr.append(td0);
    const mx = Math.max(...r.vs, 1);
    r.vs.forEach((x) => { const td = el('td', '', x ? EUR0.format(x) : '·'); td.style.cssText = `padding:6px 8px;border-radius:8px;text-align:right;white-space:nowrap;${x > 0 ? 'background:' + tint(r.c.colore, Math.round(8 + 60 * x / mx)) : ''}`; tr.append(td); });
    t.append(tr);
  });
  wrap.append(t); c2.append(wrap); if (!rows.length) c2.append(el('div', 'empty', 'Ancora nessuna spesa.')); v.append(c2);
}

/* =====================================================================
   PIANI D'AZIONE (PDCA)
   ===================================================================== */
const spentIn = (catId, k) => S.movs.filter((m) => m.categoria_id === catId && monthOf(m) === k).reduce((s, m) => s - m.importo, 0);
function suggestions() {
  const out = []; const k = thisMonth();
  for (const c of S.cats.filter((x) => x.tipo === 'spesa')) {
    const l3 = [1, 2, 3].map((i) => spentIn(c.id, addMonths(k, -i))), p3 = [4, 5, 6].map((i) => spentIn(c.id, addMonths(k, -i)));
    const a = l3.reduce((s, x) => s + x, 0) / 3, b = p3.reduce((s, x) => s + x, 0) / 3;
    if (a > 30 && b > 0 && a > b * 1.2 && !S.piani.some((p) => p.categoria_id === c.id && p.stato === 'in_corso')) out.push({ c, a, b });
  }
  return out.sort((x, y) => (y.a - y.b) - (x.a - x.b)).slice(0, 3);
}
function vPiani(v) {
  const head = el('div', 'card'); head.append(h2('target', 'Piani di miglioramento'), el('p', 'hint', 'Come in azienda: problema → causa → azione → verifica ogni mese. L’app misura da sola se rispetti l’obiettivo.'));
  const nb = btnI('plus', 'Nuovo piano', 'pri'); nb.onclick = () => editPiano(); head.append(nb);
  const sug = suggestions();
  if (sug.length) { const box = el('div', 'list-plain'); box.style.marginTop = '14px'; const sl = el('div', 'sec-label'); sl.append(ic('bulb', 15), el('span', '', 'Voci in aumento negli ultimi 3 mesi')); box.append(sl);
    sug.forEach(({ c, a, b }) => { const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', c.nome), el('span', '', `${EUR0.format(b)} → ${EUR0.format(a)} al mese (+${Math.round((a / b - 1) * 100)}%)`)); const bt = el('button', 'btn sm', 'Crea piano'); bt.onclick = () => editPiano(null, c.id); it.append(emo(c), t, bt); box.append(it); });
    head.append(box); }
  v.append(head);
  if (!S.piani.length) v.append(Object.assign(el('div', 'card empty'), { textContent: 'Nessun piano ancora. Parti da una voce che vuoi ridurre.' }));
  for (const p of S.piani) v.append(planCard(p));
}
function planCard(p) {
  const c = cat(p.categoria_id); const box = el('div', 'card');
  const h = el('div', 'row'); h.style.alignItems = 'flex-start'; h.style.flexWrap = 'nowrap'; const t = el('div', 'sp'); t.append(el('h3', 'plan-h', p.titolo));
  const stLab = { bozza: 'bozza', in_corso: 'in corso', completato: 'completato', abbandonato: 'abbandonato' }[p.stato];
  t.append(el('span', 'hint', c.nome + ' '), el('span', 'badge ' + (p.stato === 'completato' ? 'ok' : p.stato === 'abbandonato' ? 'bad' : 'b2'), stLab));
  const ed = btnI('pencil', 'Modifica', 'sm'); ed.onclick = () => editPiano(p); h.prepend(emo(c)); h.append(t, ed); box.append(h);
  const pd = el('div', 'pdca');
  [['Problema', p.problema], ['Causa', p.causa], ['Azione', p.azione], ['Obiettivo', p.obiettivo_mensile != null ? `${EUR.format(p.obiettivo_mensile)} al mese (prima ${EUR.format(p.base_mensile || 0)})` : '—']].forEach(([a, b]) => { const d = el('div', 'item'); d.append(el('b', '', a), el('span', '', b || '—')); pd.append(d); });
  box.append(pd);
  if (p.categoria_id && p.obiettivo_mensile != null) {
    const end = (p.data_fine || today()).slice(0, 7); const ms = monthsBetween(p.data_inizio.slice(0, 7), end > thisMonth() ? thisMonth() : end);
    const months = el('div', 'months'); let ok = 0, done = 0, risp = 0;
    ms.forEach((k) => {
      const val = spentIn(p.categoria_id, k), good = val <= p.obiettivo_mensile, full = k < thisMonth(); if (full) { done++; if (good) ok++; risp += (p.base_mensile || 0) - val; }
      const vf = S.verifiche.find((x) => x.piano_id === p.id && x.mese.slice(0, 7) === k);
      const b = el('button', 'mo', `${fMonS(k)} ${EUR0.format(val)}${vf && (vf.ostacoli || vf.note) ? ' ·' : ''}`);
      b.style.background = tint(good ? 'var(--ok)' : 'var(--bad)', full ? 22 : 10); b.style.color = good ? 'var(--ok)' : 'var(--bad)';
      b.title = 'Tocca per annotare com’è andata'; b.onclick = () => editVerifica(p, k, val, good); months.append(b);
    });
    box.append(el('div', 'hint', done ? `Obiettivo rispettato ${ok} mesi su ${done} · risparmio stimato ${EUR.format(risp)}` : 'Il primo mese è in corso: torna a fine mese per la verifica.'), months);
  }
  if (p.esito || p.lezioni) box.append(el('p', 'hint', `Esito: ${p.esito || '—'} · Lezioni: ${p.lezioni || '—'}`));
  return box;
}
function avgLast3(catId) { const k = thisMonth(); return round2([1, 2, 3].map((i) => spentIn(catId, addMonths(k, -i))).reduce((s, x) => s + x, 0) / 3); }
function editPiano(p, catId) {
  const isNew = !p; p = p || { titolo: '', categoria_id: catId || null, data_inizio: today(), stato: 'in_corso' };
  sheet(isNew ? 'Nuovo piano di miglioramento' : 'Modifica piano', (f, close) => {
    const ti = mkInput('text', p.titolo || (catId ? `Ridurre ${cat(catId).nome}` : ''), 'Es. Ridurre il bar a 80 € al mese');
    const cs = catSelect('spesa', p.categoria_id);
    const base = mkInput('number', p.base_mensile ?? (p.categoria_id ? avgLast3(p.categoria_id) : ''), 'calcolata in automatico'); base.step = '0.01';
    cs.onchange = () => { base.value = avgLast3(cs.value); };
    const obj = mkInput('number', p.obiettivo_mensile ?? '', '€ al mese'); obj.step = '0.01';
    const ta = (val, ph) => { const t = el('textarea', 'inp'); t.rows = 2; t.value = val || ''; t.placeholder = ph; return t; };
    const pr = ta(p.problema, 'Cosa non va? Es. spendo 130 € al mese al bar'); const ca = ta(p.causa, 'Perché succede? Chiediti «perché?» 5 volte');
    const az = ta(p.azione, 'Cosa farai? Es. colazione a casa nei giorni feriali');
    const di = mkInput('date', p.data_inizio); const df = mkInput('date', p.data_fine || '');
    const st = el('select', 'inp'); [['bozza', 'Bozza'], ['in_corso', 'In corso'], ['completato', 'Completato'], ['abbandonato', 'Abbandonato']].forEach(([a, b]) => st.append(new Option(b, a))); st.value = p.stato;
    const es = ta(p.esito, 'Com’è andata?'); const le = ta(p.lezioni, 'Cosa hai imparato?');
    f.append(field('Titolo', ti), field('Categoria da migliorare', cs), field('Spesa media attuale (€/mese, ultimi 3 mesi)', base), field('Obiettivo (€/mese)', obj), field('Problema', pr), field('Causa', ca), field('Azione', az), field('Inizio', di), field('Fine (facoltativa)', df), field('Stato', st));
    if (!isNew) f.append(field('Esito', es), field('Lezioni imparate', le));
    const row = el('div', 'row');
    if (!isNew) { const del = el('button', 'btn dan', 'Elimina'); del.onclick = async (e) => { if (!(await ask('Eliminare il piano?', 'Verranno cancellate anche le verifiche mensili annotate.', 'Elimina'))) return; try { await q(sb.from('piani_azione').delete().eq('id', p.id)); S.piani = S.piani.filter((x) => x.id !== p.id); close(); render(); } catch (x) { err(x); } }; row.append(del); }
    const sv = el('button', 'btn pri', 'Salva'); row.append(el('span', 'sp'), sv); f.append(row);
    sv.onclick = async () => {
      if (!ti.value.trim()) return toast('Dai un titolo al piano');
      const rec = { conto_id: S.conto.id, titolo: ti.value.trim(), categoria_id: cs.value || null, base_mensile: base.value === '' ? null : Number(base.value), obiettivo_mensile: obj.value === '' ? null : Number(obj.value), problema: pr.value || null, causa: ca.value || null, azione: az.value || null, data_inizio: di.value || today(), data_fine: df.value || null, stato: st.value };
      if (!isNew) Object.assign(rec, { esito: es.value || null, lezioni: le.value || null });
      try {
        if (isNew) { const [n] = await q(sb.from('piani_azione').insert(rec).select()); S.piani.unshift(n); }
        else { const [n] = await q(sb.from('piani_azione').update(rec).eq('id', p.id).select()); Object.assign(p, n); }
        close(); S.view = 'piani'; render(); toast('Piano salvato');
      } catch (x) { err(x); }
    };
  });
}
function editVerifica(p, k, val, good) {
  const vf = S.verifiche.find((x) => x.piano_id === p.id && x.mese.slice(0, 7) === k) || {};
  sheet(`Verifica · ${fMonL(k)}`, (f, close) => {
    f.append(el('div', 'hint', `Speso ${EUR.format(val)} su un obiettivo di ${EUR.format(p.obiettivo_mensile)}: ${good ? 'obiettivo rispettato.' : 'obiettivo mancato.'}`));
    const ta = (v2, ph) => { const t = el('textarea', 'inp'); t.rows = 3; t.value = v2 || ''; t.placeholder = ph; return t; };
    const os = ta(vf.ostacoli, 'Cosa ha ostacolato il piano? Es. settimana di straordinari'); const no = ta(vf.note, 'Note o correzioni per il mese prossimo');
    const sv = el('button', 'btn pri', 'Salva verifica'); f.append(field('Ostacoli', os), field('Note', no), sv);
    sv.onclick = async () => {
      try {
        const [n] = await q(sb.from('verifiche_piano').upsert({ piano_id: p.id, mese: k + '-01', valore: round2(val), rispettato: good, ostacoli: os.value || null, note: no.value || null }, { onConflict: 'piano_id,mese' }).select());
        S.verifiche = S.verifiche.filter((x) => !(x.piano_id === p.id && x.mese.slice(0, 7) === k)).concat(n); close(); render();
      } catch (x) { err(x); }
    };
  });
}

/* =====================================================================
   ALTRO: importa, budget, spese fisse, conto, regole, profilo
   ===================================================================== */
function vAltro(v) {
  // --- importa
  const ci = el('div', 'card'); ci.append(h2('upload', 'Importa estratto conto'), el('p', 'hint', 'Scarica la lista movimenti della carta (.xls, .xlsx o .csv) e caricala qui: niente doppioni, i movimenti in attesa vengono aggiornati e le categorie si assegnano da sole.'));
  const drop = el('label', 'drop'); drop.append(ic('file', 30, 1.5), el('b', '', 'Tocca per scegliere il file'), el('div', 'hint', '.xls, .xlsx o .csv · oppure trascinalo qui'));
  const fi = el('input'); fi.type = 'file'; fi.accept = '.xls,.xlsx,.csv,.txt,.htm,.html'; fi.multiple = true; fi.hidden = true; drop.append(fi);
  const cf = el('select', 'inp'); [['', 'Scegli…'], ['bper', 'BPER'], ['postepay', 'Postepay'], ['paypal', 'PayPal'], ['altro', 'Altro']].forEach(([a, b]) => cf.append(new Option(b, a)));
  try { cf.value = localStorage.getItem('lms_canale_file') || ''; } catch (e) {}
  cf.onchange = () => { try { localStorage.setItem('lms_canale_file', cf.value); } catch (e) {} };
  const cfw = field('Di quale carta o conto è il file? (serve a sostituire i movimenti arrivati dalle notifiche)', cf); cfw.style.marginBottom = '12px'; ci.append(cfw);
  const out = el('div'); fi.onchange = () => { if (fi.files.length) importFiles([...fi.files], out, cf.value); fi.value = ''; };
  ['dragenter', 'dragover'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (ev) => { if (ev.dataTransfer.files.length) importFiles([...ev.dataTransfer.files], out, cf.value); });
  ci.append(drop, out);
  if (S.imports.length) { const l = el('div', 'hint'); l.style.marginTop = '10px'; l.textContent = 'Ultimi import: ' + S.imports.slice(0, 3).map((i) => `${i.nome_file} (${i.nuove} nuovi, ${new Date(i.creato_il).toLocaleDateString('it-IT')})`).join(' · '); ci.append(l); }
  v.append(ci);

  // --- budget
  const cb = el('div', 'card'); cb.append(h2('target', 'Budget e soglie'), el('p', 'hint', 'Il colore della panoramica confronta le spese con le entrate del mese (o con il budget). Verde sotto la prima soglia, rosso oltre la seconda.'));
  const own = S.membri.some((m) => m.utente_id === S.user.id && m.ruolo === 'proprietario');
  const sv = mkInput('number', S.conto.soglia_verde); const sr = mkInput('number', S.conto.soglia_rossa);
  const bt = budgetTot() || {}; const bp = mkInput('number', bt.percentuale_entrate ?? '', 'es. 80'); const be = mkInput('number', bt.importo_mensile ?? '', 'es. 1200');
  const g = el('div', 'grid2'); g.style.gap = '10px'; g.append(field('Verde fino al (% entrate)', sv), field('Rosso oltre il (% entrate)', sr), field('Budget totale: % delle entrate', bp), field('…oppure € al mese', be)); cb.append(g);
  const sb1 = el('button', 'btn pri', 'Salva'); sb1.style.marginTop = '10px'; cb.append(sb1);
  sb1.onclick = async () => {
    try {
      if (own) { const [n] = await q(sb.from('conti').update({ soglia_verde: Number(sv.value) || 70, soglia_rossa: Number(sr.value) || 90 }).eq('id', S.conto.id).select()); Object.assign(S.conto, n); }
      const rec = { conto_id: S.conto.id, categoria_id: null, percentuale_entrate: bp.value === '' ? null : Number(bp.value), importo_mensile: be.value === '' ? null : Number(be.value) };
      if (bt.id) { if (rec.percentuale_entrate == null && rec.importo_mensile == null) await q(sb.from('budget').delete().eq('id', bt.id)); else await q(sb.from('budget').update(rec).eq('id', bt.id)); }
      else if (rec.percentuale_entrate != null || rec.importo_mensile != null) await q(sb.from('budget').insert(rec));
      S.budget = await q(sb.from('budget').select('*').eq('conto_id', S.conto.id)); toast('Salvato'); render();
    } catch (x) { err(x); }
  };
  const bl = el('div', 'list-plain'); bl.style.marginTop = '14px'; bl.append(el('div', 'hint', 'Budget per categoria (€ al mese):'));
  S.budget.filter((b) => b.categoria_id).forEach((b) => { const c = cat(b.categoria_id); const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', c.nome), el('span', '', `${EUR.format(b.importo_mensile)} al mese · questo mese ${EUR.format(spentIn(b.categoria_id, thisMonth()))}`)); const x = el('button', 'x'); x.append(ic('x', 18)); x.onclick = async () => { try { await q(sb.from('budget').delete().eq('id', b.id)); S.budget = S.budget.filter((y) => y.id !== b.id); render(); } catch (e) { err(e); } }; it.append(emo(c), t, x); bl.append(it); });
  const ab = btnI('plus', 'Budget per una categoria'); ab.onclick = () => sheet('Budget per categoria', (f, close) => {
    const cs = catSelect('spesa'); const im = mkInput('number', '', '€ al mese'); const s = el('button', 'btn pri', 'Salva');
    f.append(field('Categoria', cs), field('Importo mensile', im), s);
    cs.onchange = () => { im.placeholder = `media ultimi 3 mesi ${EUR0.format(avgLast3(cs.value))}`; }; cs.onchange();
    s.onclick = async () => { if (!Number(im.value)) return toast('Inserisci un importo'); try { await q(sb.from('budget').upsert({ conto_id: S.conto.id, categoria_id: cs.value, importo_mensile: Number(im.value) }, { onConflict: 'conto_id,categoria_id' }).select()); } catch (x) { const ex = S.budget.find((b) => b.categoria_id === cs.value); try { if (ex) await q(sb.from('budget').update({ importo_mensile: Number(im.value) }).eq('id', ex.id)); else await q(sb.from('budget').insert({ conto_id: S.conto.id, categoria_id: cs.value, importo_mensile: Number(im.value) })); } catch (y) { return err(y); } } S.budget = await q(sb.from('budget').select('*').eq('conto_id', S.conto.id)); close(); render(); };
  });
  bl.append(ab); cb.append(bl); v.append(cb);

  v.append(cardBanca(), cardNotifiche());

  // --- spese fisse
  const cr = el('div', 'card'); cr.append(h2('repeat', 'Spese e entrate fisse'), el('p', 'hint', 'Affitto, bollette, assicurazione, stipendio… vengono registrati da soli alla scadenza, con un promemoria qualche giorno prima.'));
  const rl = el('div', 'list-plain');
  S.ricorrenti.forEach((r) => { const c = cat(r.categoria_id); const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', `${r.descrizione} · ${EUR.format(r.importo)}`), el('span', '', `${r.frequenza} · prossima ${fDay(r.prossima)}${r.attiva ? '' : ' · in pausa'}`)); const e = btnI('pencil', 'Modifica', 'sm'); e.onclick = () => editRic(r); it.append(emo(c), t, e); rl.append(it); });
  if (!S.ricorrenti.length) rl.append(el('div', 'empty', 'Nessuna spesa fissa.'));
  const ar = btnI('plus', 'Aggiungi spesa o entrata fissa'); ar.style.marginTop = '10px'; ar.onclick = () => editRic();
  cr.append(rl, ar); v.append(cr);

  // --- conto e famiglia
  const cc = el('div', 'card'); cc.append(h2(S.conto.tipo === 'condiviso' ? 'users' : 'user', S.conto.tipo === 'condiviso' ? 'Conto condiviso' : 'Il tuo conto'));
  if (S.conto.tipo === 'condiviso') {
    cc.append(el('p', 'hint', `${S.membri.length} membri. Ognuno vede solo questo conto, non i conti personali degli altri.`));
    S.inviti.forEach((i) => { const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', i.email), el('span', '', 'invito in attesa')); if (own) { const x = el('button', 'x'); x.append(ic('x', 18)); x.onclick = async () => { try { await q(sb.from('inviti').update({ stato: 'annullato' }).eq('id', i.id)); S.inviti = S.inviti.filter((y) => y.id !== i.id); render(); } catch (e) { err(e); } }; it.append(t, x); } else it.append(t); cc.append(it); });
    if (own) { const ib = btnI('plus', 'Invita una persona', 'pri'); ib.style.marginTop = '10px'; ib.onclick = invita; cc.append(ib); }
    else { const lv = btnI('logout', 'Esci da questo conto', 'dan'); lv.style.marginTop = '10px'; lv.onclick = async (e) => { if (!(await ask('Uscire dal conto condiviso?', 'Non vedrai più i suoi movimenti finché non ricevi un nuovo invito.', 'Esci'))) return; try { await q(sb.from('membri_conto').delete().eq('conto_id', S.conto.id).eq('utente_id', S.user.id)); await loadConti(); await selectConto(S.conti[0] && S.conti[0].id); } catch (x) { err(x); } }; cc.append(lv); }
  } else cc.append(el('p', 'hint', 'Questo conto è solo tuo. Per le spese di casa o di famiglia crea un conto condiviso e invita chi vuoi.'));
  const nc = btnI('users', 'Crea conto condiviso'); nc.style.marginTop = '10px'; nc.style.marginLeft = '6px';
  nc.onclick = () => sheet('Nuovo conto condiviso', (f, close) => { const n = mkInput('text', '', 'Es. Casa famiglia'); const s = el('button', 'btn pri', 'Crea'); f.append(field('Nome', n), s); s.onclick = async () => { if (!n.value.trim()) return; try { const [c] = await q(sb.from('conti').insert({ nome: n.value.trim(), tipo: 'condiviso' }).select()); close(); await loadConti(); await selectConto(c.id); toast('Conto creato: ora invita qualcuno'); } catch (x) { err(x); } }; });
  cc.append(nc); v.append(cc);

  // --- regole imparate
  const cg = el('div', 'card'); cg.append(h2('rules', 'Regole imparate'), el('p', 'hint', 'Nascono quando correggi una categoria con «usa per tutti».'));
  const gl = el('div', 'list-plain'); S.regole.forEach((r) => { const c = cat(r.categoria_id); const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', r.chiave), el('span', '', c.nome)); const x = el('button', 'x'); x.append(ic('x', 18)); x.onclick = async () => { try { await q(sb.from('regole').delete().eq('id', r.id)); S.regole = S.regole.filter((y) => y.id !== r.id); render(); } catch (e) { err(e); } }; it.append(emo(c), t, x); gl.append(it); });
  if (!S.regole.length) gl.append(el('div', 'empty', 'Ancora nessuna.')); cg.append(gl); v.append(cg);

  // --- profilo
  const cp = el('div', 'card'); cp.append(h2('user', 'Profilo'), el('p', 'hint', S.user.email));
  const nm = mkInput('text', (S.profilo && S.profilo.nome) || '', 'Il tuo nome'); const sn = el('button', 'btn', 'Salva nome');
  sn.onclick = async () => { try { await q(sb.from('profili').update({ nome: nm.value }).eq('id', S.user.id)); toast('Salvato'); } catch (x) { err(x); } };
  const ex = btnI('download', 'Esporta CSV'); ex.onclick = exportCsv;
  const pw = btnI('key', 'Cambia password'); pw.onclick = askNewPassword;
  const lo = btnI('logout', 'Esci', 'dan'); lo.onclick = async () => { if (await ask('Uscire dall’account?', 'Per rientrare ti serviranno email e password.', 'Esci', false)) await sb.auth.signOut(); };
  const r = el('div', 'row'); r.style.marginTop = '10px'; r.append(sn, ex, pw, lo); cp.append(field('Nome', nm), r); v.append(cp);
}
function invita() {
  sheet('Invita nel conto condiviso', (f, close) => {
    f.append(el('div', 'hint', 'Scrivi l’email con cui la persona si registrerà. Poi mandale il link del sito: appena entra con quella email vedrà l’invito.'));
    const em = mkInput('email', '', 'email@esempio.it'); const s = el('button', 'btn pri', 'Crea invito'); f.append(field('Email', em), s);
    s.onclick = async () => {
      if (!/.+@.+\..+/.test(em.value)) return toast('Email non valida');
      try {
        const [n] = await q(sb.from('inviti').insert({ conto_id: S.conto.id, email: em.value.trim().toLowerCase() }).select()); S.inviti.push(n);
        const txt = `Ciao! Ti ho invitato nel conto "${S.conto.nome}" su Le mie spese. Entra qui con la tua email ${n.email}: ${SITE}`;
        const okm = el('div', 'msg ok'); okm.append(ic('check', 18), el('span', '', 'Invito creato. Ora mandale questo messaggio:')); f.replaceChildren(okm, Object.assign(el('textarea', 'inp'), { value: txt, rows: 4, readOnly: true }));
        const cp = el('button', 'btn pri', 'Copia messaggio'); cp.onclick = async () => { try { await navigator.clipboard.writeText(txt); toast('Copiato'); } catch (e) { toast('Selezionalo e copialo a mano'); } };
        const sh = el('button', 'btn', 'Condividi…'); sh.onclick = () => navigator.share ? navigator.share({ text: txt }).catch(() => {}) : toast('Copia il messaggio');
        const r = el('div', 'row'); r.append(cp, sh); f.append(r);
      } catch (x) { err(x); }
    };
  });
}
function editRic(r) {
  const isNew = !r; r = r || { descrizione: '', importo: null, frequenza: 'mensile', prossima: today(), promemoria_giorni: 3, attiva: true };
  sheet(isNew ? 'Nuova spesa o entrata fissa' : 'Modifica', (f, close) => {
    let tipo = r.importo > 0 ? 'entrata' : 'spesa';
    const seg = el('div', 'seg'); const bS = el('button', '', '− Spesa'), bE = el('button', '', '+ Entrata'); seg.append(bS, bE);
    const de = mkInput('text', r.descrizione, 'Es. Affitto, Bolletta luce, Stipendio'); const im = mkInput('number', r.importo != null ? Math.abs(r.importo) : '', '€'); im.step = '0.01';
    let cs = catSelect(tipo, r.categoria_id); const csW = field('Categoria', cs);
    const setT = (t) => { tipo = t; bS.classList.toggle('on', t === 'spesa'); bE.classList.toggle('on', t === 'entrata'); const n = catSelect(t, cs.value); cs.replaceWith(n); cs = n; };
    bS.onclick = () => setT('spesa'); bE.onclick = () => setT('entrata'); setT(tipo);
    de.onblur = () => { if (isNew && de.value) cs.value = autoCatId(de.value, tipo === 'spesa' ? -1 : 1) || cs.value; };
    const fr = el('select', 'inp'); ['settimanale', 'mensile', 'bimestrale', 'trimestrale', 'semestrale', 'annuale'].forEach((x) => fr.append(new Option(x, x))); fr.value = r.frequenza;
    const pr = mkInput('date', r.prossima); const pg = mkInput('number', r.promemoria_giorni);
    const at = el('label', 'check'); const ac = el('input'); ac.type = 'checkbox'; ac.checked = r.attiva; at.append(ac, el('span', '', 'Attiva'));
    f.append(seg, field('Descrizione', de), field('Importo', im), csW, field('Ogni', fr), field('Prossima scadenza', pr), field('Promemoria (giorni prima)', pg), at);
    const row = el('div', 'row');
    if (!isNew) { const d = el('button', 'btn dan', 'Elimina'); d.onclick = async (e) => { if (!(await ask('Eliminare la voce fissa?', 'I movimenti già registrati restano dove sono.', 'Elimina'))) return; try { await q(sb.from('ricorrenti').delete().eq('id', r.id)); S.ricorrenti = S.ricorrenti.filter((x) => x.id !== r.id); close(); render(); } catch (x) { err(x); } }; row.append(d); }
    const s = el('button', 'btn pri', 'Salva'); row.append(el('span', 'sp'), s); f.append(row);
    s.onclick = async () => {
      const val = Number(im.value); if (!val || !de.value.trim()) return toast('Descrizione e importo');
      const rec = { conto_id: S.conto.id, descrizione: de.value.trim(), importo: round2(tipo === 'spesa' ? -Math.abs(val) : Math.abs(val)), categoria_id: cs.value || null, frequenza: fr.value, prossima: pr.value || today(), promemoria_giorni: Number(pg.value) || 0, attiva: ac.checked };
      try {
        if (isNew) await q(sb.from('ricorrenti').insert(rec)); else await q(sb.from('ricorrenti').update(rec).eq('id', r.id));
        S.ricorrenti = await q(sb.from('ricorrenti').select('*').eq('conto_id', S.conto.id).order('prossima'));
        close(); await processRicorrenti(); render(); toast('Salvato');
      } catch (x) { err(x); }
    };
  });
}

/* ---------- import estratti ---------- */
async function importFiles(files, out, canaleFile = '') {
  out.replaceChildren();
  for (const f of files) {
    const msg = el('div', 'msg'); out.append(msg); msg.textContent = `Leggo ${f.name}…`;
    try {
      const inc = Parser.toTransactions(await Parser.parseAny(await f.arrayBuffer()));
      const key = (t) => `${t.d}|${t.desc.toUpperCase().replace(/\s+/g, ' ')}|${Number(t.amt).toFixed(2)}`;
      const dmin = inc.reduce((m, t) => (t.d < m ? t.d : m), '9999'), dmax = inc.reduce((m, t) => (t.d > m ? t.d : m), '0000');
      const pending = S.movs.filter((m) => m.stato === 'in_attesa' && m.fonte === 'import' && m.data >= dmin && m.data <= dmax);
      const keep = S.movs.filter((m) => !pending.includes(m));
      const have = new Map(); keep.forEach((m) => { const k = key({ d: m.data, desc: m.descrizione, amt: m.importo }); have.set(k, (have.get(k) || 0) + 1); });
      const seen = new Map(); const rows = []; let dup = 0; const notifUsate = [];
      const dShift = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
      const notif = canaleFile ? S.movs.filter((m) => m.fonte === 'notifica' && m.canale === canaleFile && m.data >= dShift(dmin, -4) && m.data <= dShift(dmax, 4)) : [];
      for (const t of inc) {
        const k = key(t); const n = (seen.get(k) || 0) + 1; seen.set(k, n); if (n <= (have.get(k) || 0)) { dup++; continue; }
        const st = /contabil/i.test(t.st) && !/da contabil/i.test(t.st) ? 'contabilizzato' : /attesa|da contabil|pending/i.test(t.st) ? 'in_attesa' : 'contabilizzato';
        const r = { conto_id: S.conto.id, data: t.d, descrizione: t.desc, esercente: merchant(t.desc), importo: t.amt, categoria_id: autoCatId(t.desc, t.amt), categoria_manuale: false, stato: st, fonte: 'import' };
        const old = pending.find((p) => p.categoria_manuale && Math.abs(p.importo - t.amt) < 0.005 && Math.abs(new Date(p.data) - new Date(t.d)) <= 5 * 86400000);
        if (old) { r.categoria_id = old.categoria_id; r.categoria_manuale = true; pending.splice(pending.indexOf(old), 1, { ...old, _used: true }); }
        if (canaleFile) r.canale = canaleFile;
        const nt = notif.find((x) => !notifUsate.includes(x.id) && Math.abs(x.importo - t.amt) < 0.005 && Math.abs(new Date(x.data) - new Date(t.d)) <= 4 * 86400000);
        if (nt) { notifUsate.push(nt.id); if (nt.categoria_manuale || nt.note) { r.categoria_id = nt.categoria_id; r.categoria_manuale = nt.categoria_manuale; } if (nt.note) r.note = nt.note; }
        rows.push(r);
      }
      const [imp] = await q(sb.from('importazioni').insert({ conto_id: S.conto.id, nome_file: f.name, righe_lette: inc.length, nuove: rows.length, aggiornate: pending.length }).select());
      const pIds = S.movs.filter((m) => m.stato === 'in_attesa' && m.fonte === 'import' && m.data >= dmin && m.data <= dmax).map((m) => m.id);
      for (let i = 0; i < pIds.length; i += 200) await q(sb.from('movimenti').delete().in('id', pIds.slice(i, i + 200)));
      for (let i = 0; i < notifUsate.length; i += 200) await q(sb.from('movimenti').delete().in('id', notifUsate.slice(i, i + 200)));
      for (let i = 0; i < rows.length; i += 500) { msg.textContent = `${f.name}: salvo ${Math.min(i + 500, rows.length)} di ${rows.length}…`; await q(sb.from('movimenti').insert(rows.slice(i, i + 500).map((r) => ({ ...r, importazione_id: imp.id })))); }
      await reloadMovs(); S.imports.unshift(imp);
      const altro = catByName('Altro'); const da = rows.filter((r) => altro && r.categoria_id === altro.id).length;
      msg.className = 'msg ok'; msg.replaceChildren(ic('check', 18)); msg.append(`${f.name}: ${inc.length} letti · ${Math.max(0, rows.length - pIds.length)} nuovi · ${Math.min(rows.length, pIds.length)} aggiornati · ${dup} già presenti${notifUsate.length ? ` · ${notifUsate.length} notifiche confermate` : ''}${da ? ` · ${da} da sistemare in «Altro»` : ''}.`);
    } catch (e) { msg.className = 'msg err'; msg.replaceChildren(ic('alert', 18)); msg.append(`${f.name}: ${e.message || e}`); console.error(e); }
  }
}
function exportCsv() {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['Data;Esercente;Descrizione;Categoria;Macro;Importo;Stato;Note', ...S.movs.map((m) => { const c = cat(m.categoria_id); return [m.data, m.esercente, m.descrizione, c.nome, c.macro, String(m.importo).replace('.', ','), m.stato, m.note].map(esc).join(';'); })];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' })); a.download = `movimenti-${S.conto.nome}-${today()}.csv`; document.body.append(a); a.click(); setTimeout(() => a.remove(), 500);
}




/* =====================================================================
   CONTI BANCARI (open banking tramite Enable Banking, solo lettura)
   ===================================================================== */
const EB_REDIRECT = new URL('./banca.html', location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '')).href;
const EB_SITE = EB_REDIRECT.replace(/banca\.html$/, '');
async function bancaFn(azione, body = {}) {
  const { data, error } = await sb.functions.invoke('banca', { body: { azione, ...body } });
  if (error) { let m = error.message; try { const j = await error.context.json(); m = j.errore || m; } catch (e) {} throw new Error(m); }
  if (data && data.ok === false) throw new Error(data.errore || 'Errore');
  return data;
}
async function loadBanca() {
  try {
    S.ebApp = (await q(sb.from('banca_app').select('app_id,nome_app,verificata_il').eq('utente_id', S.user.id))).at(0) || null;
    S.colleg = await q(sb.from('banca_collegamenti').select('*, banca_conti(*)').eq('conto_id', S.conto.id).order('creato_il'));
  } catch (e) { S.ebApp = null; S.colleg = []; }
}
let syncInCorso = false;
async function syncBanca(forza = false) {
  if (syncInCorso || !S.conto || !(S.colleg || []).some((c) => c.utente_id === S.user.id && c.stato === 'attivo')) return null;
  const key = 'lms_sync_' + S.conto.id; let last = 0; try { last = Number(localStorage.getItem(key)) || 0; } catch (e) {}
  if (!forza && Date.now() - last < 10 * 60000) return null;
  syncInCorso = true;
  try {
    const r = await bancaFn('sincronizza', { conto_id: S.conto.id });
    try { localStorage.setItem(key, String(Date.now())); } catch (e) {}
    await loadBanca();
    if (r.nuovi || r.aggiornati) { await reloadMovs(); if (!document.querySelector('.sheet-bg, .dlg-bg')) render(); }
    if (r.nuovi) toast(r.nuovi === 1 ? '1 nuovo movimento dalla banca' : `${r.nuovi} nuovi movimenti dalla banca`);
    else if (forza) toast('Tutto aggiornato');
    if (r.scaduti && r.scaduti.length) updateBell();
    return r;
  } catch (e) { if (forza) err(e); else console.warn('sync banca', e); return null; }
  finally { syncInCorso = false; }
}
/* ritorno dalla pagina della banca (banca.html) */
async function bancaRitorno() {
  let cb = null; try { cb = JSON.parse(sessionStorage.getItem('lms_banca_cb') || localStorage.getItem('lms_banca_cb') || 'null'); } catch (e) {}
  if (!cb) return false;
  try { sessionStorage.removeItem('lms_banca_cb'); localStorage.removeItem('lms_banca_cb'); } catch (e) {}
  if (location.hash === '#banca') history.replaceState(null, '', location.pathname);
  if (Date.now() - (cb.t || 0) > 30 * 60000) return false;
  if (cb.error || !cb.code) { await ask('Collegamento non completato', cb.error_description || 'La banca non ha confermato il collegamento. Puoi riprovare quando vuoi da Altro → Conti bancari.', 'Ho capito', true, true); return true; }
  const bg = el('div', 'dlg-bg'); const d = el('div', 'dlg'); const i = el('div', 'dlg-ic'); i.append(ic('bank', 22));
  d.append(i, el('div', 'dlg-t', 'Collego la banca…'), el('p', 'dlg-p', 'Scarico i movimenti degli ultimi 3 mesi. Può volerci qualche secondo.')); bg.append(d); document.body.append(bg);
  try {
    const r = await bancaFn('completa', { code: cb.code, state: cb.state });
    bg.remove(); await loadBanca(); await reloadMovs(); render();
    await ask(`${r.banca} collegata`, `${r.conti} ${r.conti === 1 ? 'conto collegato' : 'conti collegati'} · ${r.nuovi} movimenti scaricati. Da ora si aggiornano da soli ogni volta che apri l’app.`, 'Perfetto', false, true);
  } catch (e) { bg.remove(); await ask('Collegamento non riuscito', e.message, 'Ho capito', true, true); }
  return true;
}
async function avviaBanca(nome) {
  try { const r = await bancaFn('avvia', { conto_id: S.conto.id, banca: nome }); location.href = r.url; }
  catch (e) { err(e); }
}
function fmtData(d) { return d ? new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'; }
function cardBanca() {
  const c = el('div', 'card'); c.append(h2('bank', 'Conti bancari collegati'));
  const mine = (S.colleg || []).filter((x) => x.utente_id === S.user.id);
  c.append(el('p', 'hint', 'Collega BPER, Postepay e le altre banche: i movimenti arrivano da soli ogni volta che apri l’app. Accesso in sola lettura, nessuno può muovere soldi.'));
  const list = el('div', 'list-plain'); c.append(list);
  for (const k of S.colleg || []) {
    const gg = k.valido_fino ? Math.floor((new Date(k.valido_fino) - new Date()) / 864e5) : null;
    const ok = k.stato === 'attivo' && (gg == null || gg >= 0);
    const it = el('div', 'item'); it.style.alignItems = 'flex-start';
    const i = el('span', 'emo'); i.style.background = ok ? 'var(--accent-soft)' : 'color-mix(in srgb, var(--bad) 12%, transparent)'; i.style.color = ok ? 'var(--accent)' : 'var(--bad)'; i.append(ic('bank', 18));
    const t = el('div', 't'); t.append(el('b', '', k.aspsp_nome));
    const contiTxt = (k.banca_conti || []).map((b) => (b.nome || 'Conto') + (b.iban ? ' ··' + b.iban.slice(-4) : '')).join(', ');
    t.append(el('span', '', contiTxt || 'nessun conto'));
    const st = el('div'); st.style.marginTop = '4px';
    st.append(el('span', 'badge ' + (ok ? (gg != null && gg <= 7 ? '' : 'ok') : 'bad'), ok ? (gg != null ? `valido ancora ${gg} giorni` : 'attivo') : 'scaduto'));
    st.lastChild.style.marginLeft = '0';
    if (k.ultimo_sync) st.append(el('span', 'hint', ` · aggiornato ${new Date(k.ultimo_sync).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`));
    const errs = (k.banca_conti || []).filter((b) => b.errore); if (errs.length) st.append(el('div', 'hint', 'Ultimo errore: ' + errs[0].errore));
    t.append(st);
    if (k.utente_id !== S.user.id) t.append(el('div', 'hint', 'collegato da un altro membro'));
    it.append(i, t);
    if (k.utente_id === S.user.id) {
      if (!ok || (gg != null && gg <= 7)) { const rn = btnI('refresh', 'Rinnova', 'sm pri'); rn.onclick = () => avviaBanca(k.aspsp_nome); it.append(rn); }
      const x = el('button', 'x'); x.setAttribute('aria-label', 'Scollega'); x.append(ic('x', 18));
      x.onclick = async () => { if (!(await ask(`Scollegare ${k.aspsp_nome}?`, 'L’app smetterà di leggere i movimenti e il consenso verrà revocato. I movimenti già scaricati restano.', 'Scollega'))) return; try { await bancaFn('scollega', { id: k.id }); await loadBanca(); render(); toast('Banca scollegata'); } catch (e) { err(e); } };
      it.append(x);
    }
    list.append(it);
  }
  if (!(S.colleg || []).length) list.append(el('div', 'empty', S.ebApp ? 'Nessuna banca collegata a questo conto.' : 'Ancora nessuna banca collegata.'));
  const row = el('div', 'row'); row.style.marginTop = '10px';
  const add = btnI('plus', S.ebApp ? 'Collega una banca' : 'Inizia: collega la banca', 'pri');
  add.onclick = () => (S.ebApp ? sceltaBanca() : guidaEB());
  row.append(add);
  if (mine.length) { const up = btnI('refresh', 'Aggiorna ora'); up.onclick = async () => { up.disabled = true; await syncBanca(true); up.disabled = false; }; row.append(up); }
  if (S.ebApp) { const ge = btnI('key', 'Chiave Enable Banking', 'ghost'); ge.onclick = () => guidaEB(); row.append(ge); }
  c.append(row);
  return c;
}
function guidaEB() {
  sheet('Collega la tua banca', (f, close) => {
    const step = (n, title, ...body) => { const d = el('div', 'av'); const i = el('div', 'avi lv-info', String(n)); i.style.fontWeight = '700'; const t = el('div'); t.append(el('b', '', title)); body.forEach((x) => t.append(typeof x === 'string' ? el('p', '', x) : x)); d.append(i, t); return d; };
    const kv = (k, v, copy) => { const w = el('div'); w.style.marginTop = '6px'; w.append(el('div', 'sec-label', k)); w.append(copy ? copyBox(v) : el('div', '', v)); return w; };
    f.append(el('div', 'hint', 'Usiamo Enable Banking, un servizio autorizzato dalla vigilanza finanziaria finlandese, gratuito per i propri conti. Lo configuri una volta sola (circa 10 minuti): poi ogni banca si collega in un minuto.'));
    if (S.ebApp) { const m = el('div', 'msg ok'); m.append(ic('check', 18), el('span', '', `Chiave già registrata: ${S.ebApp.nome_app || 'applicazione'} (${S.ebApp.app_id.slice(0, 8)}…). Puoi sostituirla qui sotto.`)); f.append(m); }
    const open = btnI('link', 'Apri Enable Banking', 'sm'); open.onclick = () => window.open('https://enablebanking.com/sign-in', '_blank', 'noopener');
    f.append(
      step(1, 'Registrati', 'Crea il tuo account gratuito («Get started») e conferma l’email. A volte l’email di conferma arriva dopo qualche minuto.', open),
      step(2, 'Crea un’applicazione', 'Nel pannello: «API applications» → «Add a new application». Compila così:',
        kv('Environment', 'Production'), kv('Private key', 'Generate in the browser (lascia quello proposto)'), kv('Application name', 'Le mie spese', true),
        kv('Allowed redirect URLs', EB_REDIRECT, true), kv('Description', 'App personale per controllare le mie spese', true),
        kv('Email per la protezione dati', S.user.email || '', true), kv('Privacy policy e Terms of service URL', EB_SITE, true),
        'Al salvataggio il telefono scarica un file .pem: è la tua chiave privata, tienila al sicuro.'),
      step(3, 'Collega i conti nel pannello', 'Sulla tua applicazione tocca «Link accounts», scegli la banca (BPER, Poste Italiane…) ed entra con le tue credenziali. Ripeti per ogni banca. Nella versione gratuita l’app vede solo i conti collegati qui.'),
    );
    const idI = mkInput('text', '', 'Es. 1a2b3c4d-5e6f-…'); idI.autocomplete = 'off'; idI.spellcheck = false;
    const fi = el('input'); fi.type = 'file'; fi.accept = '.pem,application/x-pem-file,text/plain'; fi.hidden = true;
    const fb = btnI('upload', 'Scegli il file .pem'); fb.onclick = () => fi.click();
    const fn = el('span', 'hint', ' nessun file'); let pem = '';
    fi.onchange = async () => { const fl = fi.files[0]; if (!fl) return; pem = await fl.text(); fn.textContent = ' ' + fl.name; if (!/BEGIN PRIVATE KEY/.test(pem)) { fn.textContent = ' questo file non sembra la chiave .pem'; pem = ''; } };
    const fr = el('div', 'row'); fr.append(fb, fn, fi);
    const out = el('div'); const ok = btnI('check', 'Verifica e salva', 'pri');
    f.append(step(4, 'Torna qui', 'Copia l’«Application ID» (lo trovi nel pannello, sulla tua applicazione) e carica il file .pem.', field('Application ID', idI), fr, ok, out));
    ok.onclick = async () => {
      out.replaceChildren(); if (!idI.value.trim() || !pem) { out.append(Object.assign(el('div', 'msg err'), { textContent: 'Servono sia l’Application ID sia il file .pem.' })); return; }
      ok.disabled = true;
      try {
        const r = await bancaFn('salva_app', { app_id: idI.value.trim(), pem }); pem = '';
        await loadBanca();
        const m = el('div', 'msg ok'); m.append(ic('check', 18), el('span', '', `Applicazione «${r.nome}» verificata.`)); out.append(m);
        if (!r.redirect_ok) { const w = el('div', 'msg err'); w.append(ic('alert', 18), el('span', '', 'Attenzione: tra gli «Allowed redirect URLs» manca esattamente questo indirizzo. Aggiungilo nel pannello, altrimenti la banca non saprà dove riportarti:')); out.append(w, copyBox(r.redirect)); }
        const go = btnI('bank', 'Scegli la banca da collegare', 'pri'); go.style.marginTop = '10px'; go.onclick = () => { close(); sceltaBanca(); }; out.append(go);
        render();
      } catch (e) { const w = el('div', 'msg err'); w.append(ic('alert', 18), el('span', '', e.message)); out.append(w); }
      ok.disabled = false;
    };
  });
}
function sceltaBanca() {
  sheet('Quale banca colleghi?', async (f) => {
    f.append(el('div', 'hint', 'Ti porto sulla pagina della banca: entri con le tue solite credenziali e confermi. Poi torni qui da solo. Usa la stessa banca che hai collegato nel pannello Enable Banking.'));
    const qi = el('input', 'inp'); qi.type = 'search'; qi.placeholder = 'Cerca la banca'; const qw = el('div', 'search'); qw.append(ic('search', 18), qi);
    const list = el('div', 'list-plain'); list.append(el('div', 'loading', 'Carico l’elenco delle banche…')); f.append(qw, list);
    let banche = [];
    try { banche = (await bancaFn('banche', { paese: 'IT' })).banche; } catch (e) { list.replaceChildren(el('div', 'empty', e.message)); return; }
    const pref = (b) => /bper|poste/i.test(b.nome) ? 0 : 1;
    banche.sort((a, b) => pref(a) - pref(b) || a.nome.localeCompare(b.nome));
    const draw = () => {
      const t = qi.value.trim().toLowerCase(); list.replaceChildren();
      const vis = banche.filter((b) => !t || b.nome.toLowerCase().includes(t)).slice(0, 40);
      if (!vis.length) list.append(el('div', 'empty', 'Nessuna banca trovata.'));
      for (const b of vis) {
        const it = el('button', 'item'); it.style.border = '0'; it.style.width = '100%'; it.style.textAlign = 'left'; it.style.cursor = 'pointer';
        const i = el('span', 'emo'); i.style.background = 'var(--panel)'; i.style.color = 'var(--accent)';
        if (b.logo) { const im = el('img'); im.src = b.logo; im.alt = ''; im.style.cssText = 'width:24px;height:24px;object-fit:contain'; im.onerror = () => { im.remove(); i.append(ic('bank', 18)); }; i.append(im); } else i.append(ic('bank', 18));
        const tt = el('div', 't'); tt.append(el('b', '', b.nome)); it.append(i, tt);
        it.onclick = () => avviaBanca(b.nome); list.append(it);
      }
    };
    qi.oninput = draw; draw();
  });
}

/* =====================================================================
   NOTIFICHE AUTOMATICHE (telefono → funzione "notifica" su Supabase)
   ===================================================================== */
const notifUrl = (k) => `${SB_URL}/functions/v1/notifica?k=${k}`;
function cardNotifiche() {
  const c = el('div', 'card'); c.append(h2('phone', 'Notifiche automatiche'), el('p', 'hint', 'Il telefono legge le notifiche di BPER, Postepay e PayPal e le registra qui da solo, in tempo reale. Quando poi importi l’estratto conto, i movimenti da notifica vengono confermati senza doppioni.'));
  const list = el('div', 'list-plain'); c.append(list);
  const row = el('div', 'row'); row.style.marginTop = '10px';
  const add = btnI('plus', 'Collega un telefono', 'pri'); const pr = btnI('flask', 'Prova lettura'); const lg = btnI('list', 'Registro');
  row.append(add, pr, lg); c.append(row);
  const draw = async () => {
    let keys = [];
    try { keys = await q(sb.from('chiavi_notifiche').select('*').eq('conto_id', S.conto.id).order('creato_il')); } catch (e) { list.replaceChildren(el('div', 'empty', 'Non riesco a leggere i telefoni collegati.')); return; }
    S.chiavi = keys; pr.disabled = lg.disabled = !keys.length;
    list.replaceChildren();
    if (!keys.length) list.append(el('div', 'empty', 'Nessun telefono collegato a questo conto.'));
    keys.forEach((k) => {
      const it = el('div', 'item'); const i = el('span', 'emo'); i.style.background = 'var(--accent-soft)'; i.style.color = 'var(--accent)'; i.append(ic('phone', 18));
      const t = el('div', 't'); t.append(el('b', '', k.nome || 'Telefono'), el('span', '', k.ultimo_uso ? `${k.ricevute} notifiche · ultima ${new Date(k.ultimo_uso).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : 'in attesa della prima notifica'));
      const x = el('button', 'x'); x.setAttribute('aria-label', 'Scollega'); x.append(ic('x', 18));
      x.onclick = async (ev) => { ev.stopPropagation(); if (!(await ask('Scollegare questo telefono?', 'Le notifiche smetteranno di arrivare. I movimenti già registrati restano.', 'Scollega'))) return; try { await q(sb.from('chiavi_notifiche').delete().eq('id', k.id)); draw(); } catch (e) { err(e); } };
      it.style.cursor = 'pointer'; it.title = 'Apri le istruzioni'; it.onclick = () => guidaNotifiche(k); t.lastChild.textContent += ' · tocca per le istruzioni'; it.append(i, t, x); list.append(it);
    });
  };
  add.onclick = () => sheet('Collega un telefono', (f, close) => {
    f.append(el('div', 'hint', 'Crea una chiave segreta per questo telefono. Le notifiche lette finiranno nel conto «' + S.conto.nome + '».'));
    const n = mkInput('text', 'Il mio telefono', 'Es. Telefono di Lorenzo'); const b = el('button', 'btn pri', 'Crea chiave'); f.append(field('Nome', n), b);
    b.onclick = async () => { b.disabled = true; try { const [k] = await q(sb.from('chiavi_notifiche').insert({ conto_id: S.conto.id, nome: n.value.trim() || 'Telefono' }).select()); close(); await draw(); guidaNotifiche(k); } catch (e) { b.disabled = false; err(e); } };
  });
  pr.onclick = () => provaNotifica();
  lg.onclick = () => registroNotifiche();
  draw(); return c;
}
function copyBox(text) {
  const w = el('div', 'row'); w.style.flexWrap = 'nowrap'; const i = el('input', 'inp'); i.readOnly = true; i.value = text; i.style.fontSize = '13px'; i.onfocus = () => i.select();
  const b = el('button', 'btn'); b.setAttribute('aria-label', 'Copia'); b.append(ic('copy', 18)); b.onclick = async () => { try { await navigator.clipboard.writeText(text); toast('Copiato'); } catch (e) { i.select(); toast('Tieni premuto e copia'); } };
  w.append(i, b); return w;
}
function guidaNotifiche(k) {
  sheet('Collega ' + (k.nome || 'il telefono'), (f) => {
    const step = (n, title, ...body) => { const d = el('div', 'av'); const i = el('div', 'avi lv-info', String(n)); i.style.fontWeight = '700'; const t = el('div'); t.append(el('b', '', title)); body.forEach((x) => t.append(typeof x === 'string' ? el('p', '', x) : x)); d.append(i, t); return d; };
    f.append(el('div', 'hint', 'Su Android si usa MacroDroid, un’app gratuita di automazione. Ci vogliono circa 5 minuti, una volta sola. Questo indirizzo è segreto: non condividerlo.'));
    f.append(copyBox(notifUrl(k.token)));
    const box = el('div');
    box.append(
      step(1, 'Attiva le notifiche dei pagamenti', 'Nelle app BPER, Postepay e PayPal controlla che siano attive le notifiche per pagamenti, accrediti e ricariche.'),
      step(2, 'Installa MacroDroid', 'Dal Play Store. Quando lo chiede, dagli l’accesso alle notifiche.'),
      step(3, 'Crea la macro', 'Aggiungi macro → Trigger: Notifica → Notifica ricevuta → scegli le app BPER, Postepay, PayPal (e BancoPosta se la usi). Contenuto: qualsiasi.'),
      step(4, 'Aggiungi l’azione', 'Azioni → Connettività → Richiesta HTTP. Metodo POST, incolla l’indirizzo qui sopra.',
        'Nella sezione dei parametri aggiungi tre righe (il valore si inserisce col pulsante delle variabili, «…» o «{ }»):'),
      (() => { const t = el('div', 'list-plain'); t.style.marginTop = '6px'; [['app', 'Nome app della notifica · {not_app_name}'], ['titolo', 'Titolo della notifica · {not_title}'], ['testo', 'Testo della notifica · {notification}']].forEach(([a, b]) => { const it = el('div', 'item'); it.style.padding = '8px 10px'; const tt = el('div', 't'); tt.append(el('b', '', a), el('span', '', b)); it.append(tt); t.append(it); }); return t; })(),
      step(5, 'Salva e togli il risparmio batteria', 'Salva la macro col nome «Le mie spese». Poi in Impostazioni Android → App → MacroDroid → Batteria scegli «Senza restrizioni», altrimenti il telefono la può fermare.'),
      step(6, 'Controlla', 'Al prossimo pagamento apri Altro → Registro: vedrai la notifica arrivata e il movimento creato.'),
    );
    f.append(box);
  });
}
function provaNotifica() {
  sheet('Prova lettura', (f) => {
    f.append(el('div', 'hint', 'Incolla o scrivi il testo di una notifica: ti mostro cosa capirebbe l’app. Non viene salvato niente.'));
    const ap = el('select', 'inp'); [['BPER', 'BPER'], ['Postepay', 'Postepay'], ['PayPal', 'PayPal']].forEach(([a, b]) => ap.append(new Option(b, a)));
    const tx = el('textarea', 'inp'); tx.rows = 3; tx.value = 'Pagamento di 12,50 € presso CONAD SUPERSTORE';
    const b = el('button', 'btn pri', 'Prova'); const out = el('div');
    f.append(field('App', ap), field('Testo della notifica', tx), b, out);
    b.onclick = async () => {
      b.disabled = true; out.replaceChildren();
      try {
        const k = S.chiavi && S.chiavi[0]; if (!k) throw new Error('Collega prima un telefono');
        const r = await fetch(notifUrl(k.token), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prova: '1', app: ap.value, testo: tx.value }) });
        const j = await r.json(); const m = el('div', 'msg ' + (j.movimento ? 'ok' : 'err'));
        if (j.movimento) { m.append(ic('check', 18), el('span', '', `${j.movimento.importo > 0 ? 'Entrata' : 'Uscita'} di ${EUR.format(Math.abs(j.movimento.importo))} · ${j.movimento.esercente} · ${CANALI[j.movimento.canale] || j.movimento.canale} · categoria ${j.movimento.categoria || '—'}`)); }
        else m.append(ic('alert', 18), el('span', '', `Non verrebbe registrata (${j.esito || j.errore}).`));
        out.append(m);
      } catch (e) { err(e); }
      b.disabled = false;
    };
  });
}
function registroNotifiche() {
  sheet('Ultime notifiche ricevute', async (f) => {
    f.append(el('div', 'loading', 'Carico…'));
    try {
      const ids = (S.chiavi || []).map((k) => k.id);
      const rows = ids.length ? await q(sb.from('notifiche_ricevute').select('*').in('chiave_id', ids).order('ricevuta_il', { ascending: false }).limit(30)) : [];
      f.replaceChildren(); if (!rows.length) f.append(el('div', 'empty', 'Ancora nessuna notifica ricevuta.'));
      rows.forEach((r) => {
        const ok = r.esito === 'registrata'; const d = el('div', 'av'); const i = el('div', 'avi ' + (ok ? 'lv-ok' : 'lv-warn')); i.append(ic(ok ? 'check' : 'alert', 18));
        const t = el('div'); t.append(el('b', '', `${r.app || 'App'} · ${new Date(r.ricevuta_il).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`), el('p', '', [r.titolo, r.testo].filter(Boolean).join(' — ')), el('span', 'badge ' + (ok ? 'ok' : ''), r.esito));
        t.lastChild.style.marginLeft = '0'; d.append(i, t); f.append(d);
      });
    } catch (e) { f.replaceChildren(el('div', 'empty', 'Non riesco a leggere il registro.')); err(e); }
  });
}

/* =====================================================================
   AVVISI (pop-up all'apertura, una volta al giorno, e dalla campanella)
   ===================================================================== */
function computeAvvisi() {
  if (!S.conto) return [];
  const out = []; const k = thisMonth(); const b = baseFor(k); const g = new Date().getDate();
  const pct = b.base ? b.spese / b.base * 100 : null; const proj = b.spese / g * daysInMonth(k);
  const sv = Number(S.conto.soglia_verde), sr = Number(S.conto.soglia_rossa);
  if (pct != null && pct > sr) out.push({ lvl: 'bad', icon: 'alert', t: 'Spese oltre l’obiettivo', p: `Questo mese hai già speso ${EUR.format(b.spese)}, il ${Math.round(pct)}% ${b.label}.` });
  else if (pct != null && pct > sv) out.push({ lvl: 'warn', icon: 'alert', t: 'Ti stai avvicinando al limite', p: `Sei al ${Math.round(pct)}% ${b.label}. Oltre il ${sr}% la panoramica diventa rossa.` });
  else if (b.base && g >= 7 && proj > b.base * sr / 100) out.push({ lvl: 'warn', icon: 'trend', t: 'Ritmo di spesa alto', p: `Continuando così chiuderai ${fMonL(k)} intorno a ${EUR0.format(proj)} (${Math.round(proj / b.base * 100)}% ${b.label}).` });
  const cs = catSpend(k);
  for (const bu of S.budget.filter((x) => x.categoria_id && x.importo_mensile)) {
    const c = cat(bu.categoria_id), sp = cs.get(bu.categoria_id) || 0, p = sp / bu.importo_mensile * 100;
    if (p >= 90) out.push({ lvl: p > 100 ? 'bad' : 'warn', icon: iconOf(c), t: `${c.nome}: ${p > 100 ? 'budget superato' : 'budget quasi esaurito'}`, p: `${EUR.format(sp)} su ${EUR.format(bu.importo_mensile)} (${Math.round(p)}%).`, act: ['Vedi andamento', () => { S.trendCat = bu.categoria_id; go('andamento'); }] });
  }
  for (const r of S.ricorrenti.filter((x) => x.attiva && (new Date(x.prossima) - new Date(today())) / 86400000 <= x.promemoria_giorni))
    out.push({ lvl: 'info', icon: 'calendar', t: `${r.descrizione} in arrivo`, p: `${EUR.format(Math.abs(r.importo))} il ${fDay(r.prossima)}: verrà registrata da sola.` });
  const prev = addMonths(k, -1);
  for (const p of S.piani.filter((x) => x.stato === 'in_corso' && x.categoria_id && x.obiettivo_mensile != null && x.data_inizio.slice(0, 7) <= prev)) {
    if (S.verifiche.some((v) => v.piano_id === p.id && v.mese.slice(0, 7) === prev)) continue;
    const val = spentIn(p.categoria_id, prev), good = val <= p.obiettivo_mensile;
    out.push({ lvl: good ? 'ok' : 'bad', icon: 'target', t: `Verifica di ${fMonL(prev)} · ${p.titolo}`, p: `${good ? 'Obiettivo rispettato' : 'Obiettivo mancato'}: ${EUR.format(val)} su ${EUR.format(p.obiettivo_mensile)}. Annota com’è andata.`, act: ['Annota', () => editVerifica(p, prev, val, good)] });
  }
  for (const c of S.colleg || []) {
    const gg = c.valido_fino ? Math.floor((new Date(c.valido_fino) - new Date()) / 864e5) : 999;
    if (c.stato !== 'attivo' || gg < 0) out.push({ lvl: 'bad', icon: 'bank', t: `${c.aspsp_nome}: collegamento scaduto`, p: 'I movimenti non si aggiornano più. Rinnova il consenso: ci vuole un minuto.', act: ['Rinnova', () => avviaBanca(c.aspsp_nome)] });
    else if (gg <= 7 && c.utente_id === S.user.id) out.push({ lvl: 'warn', icon: 'bank', t: `${c.aspsp_nome}: rinnova entro ${gg} giorni`, p: 'Per legge la banca chiede di confermare il consenso ogni pochi mesi.', act: ['Rinnova ora', () => avviaBanca(c.aspsp_nome)] });
  }
  const altro = catByName('Altro'); const n = altro ? S.movs.filter((m) => m.categoria_id === altro.id && monthOf(m) >= addMonths(k, -2)).length : 0;
  if (n) out.push({ lvl: 'info', icon: 'tag', t: `${n} movimenti senza categoria`, p: 'Classificali una volta: l’app impara l’esercente e la prossima volta fa da sola.', act: ['Sistema ora', () => { S.fCat = '__altro'; S.fMese = ''; S.q = ''; go('movimenti'); }] });
  const ord = { bad: 0, warn: 1, ok: 2, info: 3 }; return out.sort((a, c) => ord[a.lvl] - ord[c.lvl]);
}
function updateBell() {
  const b = $('bell'); if (!b) return; const n = computeAvvisi().length;
  b.replaceChildren(ic('bell', 20)); if (n) b.append(el('span', 'dotn', String(n)));
}
function showAvvisi() {
  const list = computeAvvisi();
  const bg = el('div', 'dlg-bg'); const d = el('div', 'dlg'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  const key = (e) => { if (e.key === 'Escape') close(); };
  const close = () => { bg.remove(); window.removeEventListener('keydown', key); };
  window.addEventListener('keydown', key); bg.onclick = (e) => { if (e.target === bg) close(); };
  const hd = el('div', 'row'); hd.style.flexWrap = 'nowrap'; const tt = el('div', 'sp'); tt.append(el('div', 'dlg-t', 'Avvisi'), el('div', 'dlg-p', `${S.conto.nome} · ${new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}`)); tt.lastChild.style.marginTop = '2px';
  const xb = el('button', 'x'); xb.setAttribute('aria-label', 'Chiudi'); xb.append(ic('x', 20)); xb.onclick = close; hd.append(tt, xb); d.append(hd);
  const body = el('div'); body.style.marginTop = '10px';
  if (!list.length) { const i = el('div', 'dlg-ic ok'); i.style.margin = '12px 0'; i.append(ic('check', 22)); body.append(i, el('b', '', 'Tutto in ordine'), el('p', 'dlg-p', 'Nessuna soglia superata, niente scadenze imminenti.')); }
  for (const a of list) {
    const r = el('div', 'av'); const i = el('div', 'avi lv-' + a.lvl); i.append(ic(a.icon, 19)); const t = el('div'); t.append(el('b', '', a.t), el('p', '', a.p));
    if (a.act) { const bt = el('button', 'btn sm', a.act[0]); bt.onclick = () => { close(); a.act[1](); }; t.append(bt); }
    r.append(i, t); body.append(r);
  }
  const act = el('div', 'dlg-act'); const ok = el('button', 'btn pri', 'Ho capito'); ok.onclick = close; act.append(ok);
  d.append(body, act); bg.append(d); document.body.append(bg);
}
function autoAvvisi() {
  const key = `lms_avvisi_${S.conto.id}`; let last = null; try { last = localStorage.getItem(key); } catch (e) {}
  if (last === today()) return;
  if (!computeAvvisi().some((a) => a.lvl !== 'info' || a.act)) return;
  try { localStorage.setItem(key, today()); } catch (e) {}
  setTimeout(showAvvisi, 450);
}

/* =====================================================================
   AVVIO
   ===================================================================== */
buildNav();
$('fab').append(ic('plus', 26, 2)); $('fab').onclick = () => editMov(null);
$('bell').append(ic('bell', 20)); $('bell').onclick = () => { if (S.conto) showAvvisi(); };
let booted = false;
sb.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') { setTimeout(askNewPassword, 300); }
  if (session && !booted) { booted = true; boot(); }
  if (!session) { booted = false; S.user = null; showAuth(); }
});
/* quando riapri l'app, ricarica i movimenti (es. arrivati dalle notifiche) */
let lastLoad = Date.now();
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !S.conto || Date.now() - lastLoad < 60000 || document.querySelector('.sheet-bg, .dlg-bg')) return;
  lastLoad = Date.now(); try { await reloadMovs(); render(); } catch (e) {}
  syncBanca();
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
