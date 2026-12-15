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
function toast(t, ms = 2600) { const d = el('div', 'toast', t); document.body.append(d); setTimeout(() => d.remove(), ms); }
function err(e) { console.error(e); toast('⚠️ ' + (e && (e.message || e.error_description) || String(e)), 4500); }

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
const cat = (id) => S.catById.get(id) || { nome: 'Senza categoria', emoji: '❔', colore: '#94a3b8', tipo: 'spesa', conta: true, macro: 'Altro' };
const isUscita = (m) => { const c = cat(m.categoria_id); return c.conta && c.tipo === 'spesa'; };
const isEntrata = (m) => { const c = cat(m.categoria_id); return c.conta && c.tipo === 'entrata'; };
function emo(c, size) { const b = el('span', 'emo', c.emoji || '•'); b.style.background = tint(c.colore || '#94a3b8', 18); if (size) b.style.width = b.style.height = size + 'px'; return b; }

/* ---------- colore dell'andamento: verde → arancio → rosso ---------- */
function hueFor(pct) {
  const v = S.conto ? Number(S.conto.soglia_verde) : 70, r = S.conto ? Number(S.conto.soglia_rossa) : 90;
  if (pct == null) return 230;
  if (pct <= v) return 150 - (pct / v) * 22;
  if (pct <= r) return 128 - ((pct - v) / (r - v)) * 92;
  return Math.max(0, 36 - (pct - r) * 1.2);
}
const heroBg = (pct) => { const h = hueFor(pct); return pct == null ? 'linear-gradient(135deg,#4f46e5,#8b5cf6)' : `linear-gradient(135deg, hsl(${h} 68% 38%), hsl(${Math.max(0, h - 18)} 78% 50%))`; };
const barColor = (pct) => `hsl(${hueFor(pct)} 70% 45%)`;

/* =====================================================================
   ACCESSO
   ===================================================================== */
function showAuth(msg) {
  $('app').hidden = true; const a = $('auth'); a.hidden = false; a.className = 'auth'; a.replaceChildren();
  const c = el('div', 'card');
  const logo = el('img', 'logo'); logo.src = './icons/icon-192.png'; logo.style.width = logo.style.height = '52px'; logo.style.borderRadius = '14px';
  c.append(logo, el('h1', '', 'Le mie spese'), el('p', 'hint', 'Spese, entrate e obiettivi: tuoi e di famiglia.'));
  const gb = el('button', 'btn gbtn'); gb.append(el('span', '', 'G'), el('span', '', 'Continua con Google'));
  gb.firstChild.style.cssText = 'font-weight:800;color:#4285f4;font-size:18px';
  gb.onclick = async () => { const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: SITE } }); if (error) err(error); };
  const form = el('form', 'form'); form.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  const em = el('input', 'inp'); em.type = 'email'; em.placeholder = 'Email'; em.autocomplete = 'email'; em.required = true;
  const pw = el('input', 'inp'); pw.type = 'password'; pw.placeholder = 'Password'; pw.autocomplete = 'current-password';
  const b1 = el('button', 'btn pri', 'Accedi'); b1.type = 'submit';
  const row = el('div', 'row'); const b2 = el('button', 'btn', 'Crea account'); b2.type = 'button'; const b3 = el('button', 'btn', 'Link via email'); b3.type = 'button';
  b2.style.flex = b3.style.flex = '1'; row.append(b2, b3);
  const forgot = el('button', 'btn sm', 'Password dimenticata?'); forgot.type = 'button'; forgot.style.border = '0';
  const out = el('div'); if (msg) out.append(Object.assign(el('div', 'msg ok'), { textContent: msg }));
  form.append(em, pw, b1, row, forgot);
  const say = (t, ok = true) => out.replaceChildren(Object.assign(el('div', 'msg ' + (ok ? 'ok' : 'err')), { textContent: t }));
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
    b.onclick = async () => { if (pw.value.length < 8) return toast('Almeno 8 caratteri'); const { error } = await sb.auth.updateUser({ password: pw.value }); if (error) return err(error); toast('Password aggiornata ✅'); close(); };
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
  sel.replaceChildren(...S.conti.map((c) => new Option((c.tipo === 'condiviso' ? '👥 ' : '👤 ') + c.nome, c.id)));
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
    await processRicorrenti();
    render();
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
  if (n) { await reloadMovs(); toast(`🔁 Registrate ${n} spese fisse`); }
}

/* =====================================================================
   NAVIGAZIONE
   ===================================================================== */
const TABS = [['home', '📊', 'Panoramica'], ['movimenti', '🧾', 'Movimenti'], ['andamento', '📈', 'Andamento'], ['piani', '🎯', 'Piani'], ['altro', '⚙️', 'Altro']];
function buildNav() {
  document.querySelectorAll('[data-nav]').forEach((nav) => nav.replaceChildren(...TABS.map(([id, ic, l]) => {
    const b = el('button', 'tab'); b.dataset.v = id; b.append(el('span', 'ic', ic), el('span', '', l)); b.onclick = () => go(id); return b;
  })));
}
function go(v) { S.view = v; render(); window.scrollTo({ top: 0 }); }
function render() {
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.v === S.view));
  const m = $('main'); m.replaceChildren();
  const v = el('section', 'view'); m.append(v);
  if (S.mieiInviti.length) v.append(invitiBanner());
  ({ home: vHome, movimenti: vMovimenti, andamento: vAndamento, piani: vPiani, altro: vAltro })[S.view](v);
}
function invitiBanner() {
  const b = el('div', 'banner');
  b.append(el('span', 'sp', `👥 Hai ${S.mieiInviti.length === 1 ? 'un invito' : S.mieiInviti.length + ' inviti'} a un conto condiviso.`));
  const ok = el('button', 'btn pri sm', 'Accetta');
  ok.onclick = async () => {
    try { let last; for (const i of S.mieiInviti) last = await q(sb.rpc('accetta_invito', { p_invito: i.id })); S.mieiInviti = []; await loadConti(); await selectConto(last); toast('Benvenuto nel conto condiviso 🎉'); } catch (e) { err(e); }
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
  const sub = el('div', 'sub', pct == null ? 'Aggiungi le entrate (stipendio) o un budget per vedere l’andamento.' : `${Math.round(pct)}% ${b.label} · ${pct <= S.conto.soglia_verde ? 'tutto bene 👌' : pct <= S.conto.soglia_rossa ? 'attenzione, ti stai avvicinando 👀' : 'oltre l’obiettivo ⚠️'}`);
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
  kp.append(kpi(EUR.format(b.entrate), 'entrate'), kpi(EUR.format(b.entrate - b.spese), 'risparmio'), kpi(EUR.format(proj), k === thisMonth() ? 'stima a fine mese' : 'totale mese'));
  hero.append(kp); v.append(hero);

  // promemoria spese fisse in arrivo
  const soon = S.ricorrenti.filter((r) => r.attiva && (new Date(r.prossima) - new Date(today())) / 86400000 <= r.promemoria_giorni);
  if (soon.length) { const bn = el('div', 'banner'); bn.append(el('span', '', '🔔 In arrivo: ' + soon.map((r) => `${r.descrizione} ${EUR.format(Math.abs(r.importo))} il ${fDay(r.prossima)}`).join(' · '))); v.append(bn); }

  // andamento 12 mesi
  const c1 = el('div', 'card'); c1.append(el('div', 'h2', 'Ultimi 12 mesi'), el('p', 'hint', 'Il colore di ogni barra segue l’obiettivo di quel mese. Tocca per aprirlo.'));
  const ch = el('div', 'chart'); c1.append(ch); v.append(c1);
  const months = monthsBetween(addMonths(thisMonth(), -11), thisMonth());
  barChart(ch, months.map((x) => { const bb = baseFor(x); const p = bb.base ? bb.spese / bb.base * 100 : null; return { key: x, label: fMonS(x), value: bb.spese, color: p == null ? 'var(--accent)' : barColor(p), tipTitle: fMonL(x), tipSub: bb.entrate ? `entrate ${EUR0.format(bb.entrate)}` : '' }; }), { selected: k, onClick: (it) => { S.mese = it.key; render(); }, label: 'Spese mensili' });

  // categorie raggruppate per macro
  const c2 = el('div', 'card'); c2.append(el('div', 'h2', 'Dove sono andati i soldi'), el('p', 'hint', 'Con un budget la barra mostra quanto ne hai usato; tocca una voce per i dettagli.'));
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
  const qi = el('input', 'inp'); qi.type = 'search'; qi.placeholder = '🔎 Cerca…'; qi.value = S.q; qi.style.flex = '1 1 200px';
  let tm; qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { S.q = qi.value; S.shown = 150; drawList(); }, 200); };
  const sc = el('select', 'sel'); sc.append(new Option('Tutte le categorie', ''), new Option('❔ Da sistemare', '__altro'), ...S.cats.map((x) => new Option(`${x.emoji} ${x.nome}`, x.id))); sc.value = S.fCat;
  sc.onchange = () => { S.fCat = sc.value; S.shown = 150; drawList(); };
  const sm = el('select', 'sel'); sm.append(new Option('Tutti i mesi', ''), ...allMonths().reverse().map((x) => new Option(fMonL(x), x))); sm.value = S.fMese;
  sm.onchange = () => { S.fMese = sm.value; S.shown = 150; drawList(); };
  r1.append(qi, sc, sm); const info = el('div', 'hint'); info.style.margin = '10px 0 0'; c.append(r1, info); v.append(c);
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
function txRow(m) {
  const c = cat(m.categoria_id); const r = el('div', 'tx'); r.title = m.descrizione;
  const mid = el('div'); const meta = el('div', 'meta', c.nome);
  if (m.categoria_manuale) meta.append(el('span', 'badge b2', 'scelta da te'));
  if (m.stato === 'in_attesa') meta.append(el('span', 'badge', 'in attesa'));
  if (m.fonte === 'ricorrente') meta.append(el('span', 'badge b2', 'fissa'));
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
  const f = el('div', 'form'); s.append(el('div', 't', title), f); bg.append(s); document.body.append(bg);
  build(f, close, s); return close;
}
const field = (label, input) => { const l = el('label', 'f'); l.append(el('span', '', label), input); return l; };
const mkInput = (type, val, ph) => { const i = el('input', 'inp'); i.type = type; if (val != null) i.value = val; if (ph) i.placeholder = ph; return i; };
function catSelect(tipo, val) {
  const s = el('select', 'inp');
  const groups = new Map(); S.cats.filter((c) => !tipo || c.tipo === tipo || c.tipo === 'neutra').forEach((c) => { if (!groups.has(c.macro)) groups.set(c.macro, []); groups.get(c.macro).push(c); });
  for (const [g, arr] of groups) { const og = el('optgroup'); og.label = g; arr.forEach((c) => og.append(new Option(`${c.emoji} ${c.nome}`, c.id))); s.append(og); }
  if (val) s.value = val; return s;
}

/* ---------- nuovo / modifica movimento ---------- */
function editMov(m) {
  const isNew = !m; m = m || { data: today(), importo: null, descrizione: '', note: '' };
  sheet(isNew ? 'Nuovo movimento' : (m.esercente || 'Movimento'), (f, close) => {
    if (!isNew) f.append(el('div', 'hint', `${fDay(m.data)} · ${m.descrizione}`));
    let tipo = m.importo > 0 ? 'entrata' : 'spesa';
    const seg = el('div', 'seg'); const bS = el('button', '', '− Spesa'), bE = el('button', '', '+ Entrata'); seg.append(bS, bE);
    const imp = mkInput('number', m.importo != null ? Math.abs(m.importo) : '', '0,00'); imp.inputMode = 'decimal'; imp.step = '0.01'; imp.style.fontSize = '24px'; imp.style.fontWeight = '700';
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
    const row = el('div', 'row'); if (!isNew) { const del = el('button', 'btn dan', 'Elimina'); del.onclick = async (e) => { if (!confirm2(e.currentTarget)) return; try { await q(sb.from('movimenti').delete().eq('id', m.id)); S.movs = S.movs.filter((x) => x.id !== m.id); close(); render(); toast('Eliminato'); } catch (x) { err(x); } }; row.append(del); }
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
        S.movs.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0)); close(); render(); toast('Salvato ✅');
      } catch (x) { save.disabled = false; err(x); }
    };
    if (isNew) setTimeout(() => imp.focus(), 50);
  });
}
function confirm2(btn) { if (btn.dataset.armed) return true; btn.dataset.armed = '1'; const o = btn.textContent; btn.textContent = 'Sicuro? Tocca ancora'; setTimeout(() => { delete btn.dataset.armed; btn.textContent = o; }, 3500); return false; }

/* =====================================================================
   ANDAMENTO
   ===================================================================== */
function vAndamento(v) {
  const months = allMonths(); const usable = S.cats.filter((c) => c.tipo === 'spesa');
  if (!S.trendCat || !S.catById.has(S.trendCat)) { const cs = catSpend(S.mese); S.trendCat = ([...cs.entries()].sort((a, b) => b[1] - a[1])[0] || [usable[0] && usable[0].id])[0]; }
  const c1 = el('div', 'card'); c1.append(el('div', 'h2', 'Andamento per categoria'), el('p', 'hint', 'La linea tratteggiata è la media. Tocca un mese per vederne i movimenti.'));
  const chips = el('div', 'chips');
  usable.forEach((c) => { const b = el('button', 'chip' + (c.id === S.trendCat ? ' on' : ''), `${c.emoji} ${c.nome}`); if (c.id === S.trendCat) b.style.background = c.colore; b.onclick = () => { S.trendCat = c.id; render(); }; chips.append(b); });
  const cc = cat(S.trendCat); const vals = months.map((k) => ({ k, v: S.movs.filter((m) => m.categoria_id === S.trendCat && monthOf(m) === k).reduce((s, m) => s - m.importo, 0) }));
  const tot = vals.reduce((s, x) => s + x.v, 0), avg = vals.length ? tot / vals.length : 0, max = vals.reduce((a, b) => (b.v > a.v ? b : a), vals[0]);
  const l3 = vals.slice(-4, -1), p3 = vals.slice(-7, -4); const s3 = (a) => a.reduce((s, x) => s + x.v, 0) / (a.length || 1);
  const delta = p3.length === 3 && s3(p3) > 0 ? (s3(l3) - s3(p3)) / s3(p3) : null;
  const stats = el('div', 'kpis'); stats.style.margin = '4px 0 14px';
  const st = (val, lab, col) => { const d = el('div', 'item'); d.style.flexDirection = 'column'; d.style.alignItems = 'flex-start'; const b = el('b', '', val); if (col) b.style.color = col; d.append(el('span', 'hint', lab), b); d.firstChild.style.margin = 0; return d; };
  stats.append(st(EUR.format(avg), 'Media al mese'), st(max ? `${fMonS(max.k)} · ${EUR0.format(max.v)}` : '—', 'Mese più caro'), st(delta == null ? '—' : `${delta > 0 ? '▲' : '▼'} ${Math.abs(Math.round(delta * 100))}%`, 'Ultimi 3 mesi vs 3 prima', delta == null ? '' : delta > 0 ? 'var(--bad)' : 'var(--ok)'));
  const ch = el('div', 'chart'); c1.append(chips, stats, ch);
  const plan = el('button', 'btn', `🎯 Crea un piano per ridurre «${cc.nome}»`); plan.style.marginTop = '12px'; plan.onclick = () => editPiano(null, S.trendCat); c1.append(plan);
  v.append(c1);
  barChart(ch, vals.map((x) => ({ key: x.k, label: fMonS(x.k), value: x.v, color: cc.colore, tipTitle: `${cc.nome} · ${fMonL(x.k)}` })), { line: avg, label: `Spesa mensile ${cc.nome}`, onClick: (it) => { S.fCat = S.trendCat; S.fMese = it.key; S.q = ''; go('movimenti'); } });

  // mappa categorie × mesi
  const c2 = el('div', 'card'); c2.append(el('div', 'h2', 'Tutte le categorie, mese per mese'), el('p', 'hint', 'Più il riquadro è intenso, più quel mese pesa per quella categoria.'));
  const wrap = el('div'); wrap.style.overflow = 'auto'; const t = el('table'); t.style.cssText = 'border-collapse:separate;border-spacing:3px;font-size:12px;font-variant-numeric:tabular-nums';
  const hr = el('tr'); hr.append(el('th', '', '')); months.forEach((k) => { const th = el('th', '', fMonS(k)); th.style.cssText = 'color:var(--muted);white-space:nowrap;padding:4px'; hr.append(th); }); t.append(hr);
  const rows = usable.map((c) => { const vs = months.map((k) => S.movs.filter((m) => m.categoria_id === c.id && monthOf(m) === k).reduce((s, m) => s - m.importo, 0)); return { c, vs, tot: vs.reduce((a, b) => a + b, 0) }; }).filter((r) => r.tot > 0).sort((a, b) => b.tot - a.tot);
  rows.forEach((r) => {
    const tr = el('tr'); tr.style.cursor = 'pointer'; tr.onclick = () => { S.trendCat = r.c.id; render(); };
    const td0 = el('td', '', `${r.c.emoji} ${r.c.nome}`); td0.style.cssText = 'position:sticky;left:0;background:var(--panel);font-weight:600;white-space:nowrap;padding:6px 8px'; tr.append(td0);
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
  const head = el('div', 'card'); head.append(el('div', 'h2', 'Piani di miglioramento'), el('p', 'hint', 'Come in azienda: problema → causa → azione → verifica ogni mese. L’app misura da sola se rispetti l’obiettivo.'));
  const nb = el('button', 'btn pri', '+ Nuovo piano'); nb.onclick = () => editPiano(); head.append(nb);
  const sug = suggestions();
  if (sug.length) { const box = el('div', 'list-plain'); box.style.marginTop = '14px'; box.append(el('div', 'hint', '💡 Voci in aumento negli ultimi 3 mesi:'));
    sug.forEach(({ c, a, b }) => { const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', `${c.emoji} ${c.nome}`), el('span', '', `${EUR0.format(b)} → ${EUR0.format(a)} al mese (+${Math.round((a / b - 1) * 100)}%)`)); const bt = el('button', 'btn sm', 'Crea piano'); bt.onclick = () => editPiano(null, c.id); it.append(emo(c), t, bt); box.append(it); });
    head.append(box); }
  v.append(head);
  if (!S.piani.length) v.append(Object.assign(el('div', 'card empty'), { textContent: 'Nessun piano ancora. Parti da una voce che vuoi ridurre.' }));
  for (const p of S.piani) v.append(planCard(p));
}
function planCard(p) {
  const c = cat(p.categoria_id); const box = el('div', 'card');
  const h = el('div', 'row'); const t = el('div', 'sp'); t.append(el('h3', '', `${c.emoji || '🎯'} ${p.titolo}`));
  const stLab = { bozza: 'bozza', in_corso: 'in corso', completato: 'completato', abbandonato: 'abbandonato' }[p.stato];
  t.lastChild.style.margin = 0; t.append(el('span', 'badge ' + (p.stato === 'completato' ? 'ok' : p.stato === 'abbandonato' ? 'bad' : 'b2'), stLab));
  const ed = el('button', 'btn sm', 'Modifica'); ed.onclick = () => editPiano(p); h.append(t, ed); box.append(h);
  const pd = el('div', 'pdca'); pd.style.display = 'grid'; pd.style.gridTemplateColumns = 'repeat(auto-fit,minmax(min(100%,200px),1fr))'; pd.style.gap = '8px'; pd.style.margin = '10px 0';
  [['Problema', p.problema], ['Causa', p.causa], ['Azione', p.azione], ['Obiettivo', p.obiettivo_mensile != null ? `${EUR.format(p.obiettivo_mensile)} al mese (prima ${EUR.format(p.base_mensile || 0)})` : '—']].forEach(([a, b]) => { const d = el('div', 'item'); d.style.flexDirection = 'column'; d.style.alignItems = 'flex-start'; d.append(el('b', '', a), el('span', '', b || '—')); d.firstChild.style.cssText = 'font-size:11.5px;color:var(--muted);text-transform:uppercase'; pd.append(d); });
  box.append(pd);
  if (p.categoria_id && p.obiettivo_mensile != null) {
    const end = (p.data_fine || today()).slice(0, 7); const ms = monthsBetween(p.data_inizio.slice(0, 7), end > thisMonth() ? thisMonth() : end);
    const months = el('div', 'months'); let ok = 0, done = 0, risp = 0;
    ms.forEach((k) => {
      const val = spentIn(p.categoria_id, k), good = val <= p.obiettivo_mensile, full = k < thisMonth(); if (full) { done++; if (good) ok++; risp += (p.base_mensile || 0) - val; }
      const vf = S.verifiche.find((x) => x.piano_id === p.id && x.mese.slice(0, 7) === k);
      const b = el('button', 'mo', `${fMonS(k)} ${EUR0.format(val)}${vf && vf.ostacoli ? ' 📝' : ''}`);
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
    if (!isNew) { const del = el('button', 'btn dan', 'Elimina'); del.onclick = async (e) => { if (!confirm2(e.currentTarget)) return; try { await q(sb.from('piani_azione').delete().eq('id', p.id)); S.piani = S.piani.filter((x) => x.id !== p.id); close(); render(); } catch (x) { err(x); } }; row.append(del); }
    const sv = el('button', 'btn pri', 'Salva'); row.append(el('span', 'sp'), sv); f.append(row);
    sv.onclick = async () => {
      if (!ti.value.trim()) return toast('Dai un titolo al piano');
      const rec = { conto_id: S.conto.id, titolo: ti.value.trim(), categoria_id: cs.value || null, base_mensile: base.value === '' ? null : Number(base.value), obiettivo_mensile: obj.value === '' ? null : Number(obj.value), problema: pr.value || null, causa: ca.value || null, azione: az.value || null, data_inizio: di.value || today(), data_fine: df.value || null, stato: st.value };
      if (!isNew) Object.assign(rec, { esito: es.value || null, lezioni: le.value || null });
      try {
        if (isNew) { const [n] = await q(sb.from('piani_azione').insert(rec).select()); S.piani.unshift(n); }
        else { const [n] = await q(sb.from('piani_azione').update(rec).eq('id', p.id).select()); Object.assign(p, n); }
        close(); S.view = 'piani'; render(); toast('Piano salvato 🎯');
      } catch (x) { err(x); }
    };
  });
}
function editVerifica(p, k, val, good) {
  const vf = S.verifiche.find((x) => x.piano_id === p.id && x.mese.slice(0, 7) === k) || {};
  sheet(`Verifica · ${fMonL(k)}`, (f, close) => {
    f.append(el('div', 'hint', `Speso ${EUR.format(val)} su un obiettivo di ${EUR.format(p.obiettivo_mensile)}: ${good ? 'obiettivo rispettato ✅' : 'obiettivo mancato ❌'}`));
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
  const ci = el('div', 'card'); ci.append(el('div', 'h2', '📥 Importa estratto conto'), el('p', 'hint', 'Scarica la lista movimenti della carta (.xls, .xlsx o .csv) e caricala qui: niente doppioni, i movimenti in attesa vengono aggiornati e le categorie si assegnano da sole.'));
  const drop = el('label', 'drop'); drop.append(el('div', '', '📄'), el('b', '', 'Tocca per scegliere il file'), el('div', 'hint', 'oppure trascinalo qui'));
  const fi = el('input'); fi.type = 'file'; fi.accept = '.xls,.xlsx,.csv,.txt,.htm,.html'; fi.multiple = true; fi.hidden = true; drop.append(fi);
  const out = el('div'); fi.onchange = () => { if (fi.files.length) importFiles([...fi.files], out); fi.value = ''; };
  ['dragenter', 'dragover'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (ev) => { if (ev.dataTransfer.files.length) importFiles([...ev.dataTransfer.files], out); });
  ci.append(drop, out);
  if (S.imports.length) { const l = el('div', 'hint'); l.style.marginTop = '10px'; l.textContent = 'Ultimi import: ' + S.imports.slice(0, 3).map((i) => `${i.nome_file} (${i.nuove} nuovi, ${new Date(i.creato_il).toLocaleDateString('it-IT')})`).join(' · '); ci.append(l); }
  v.append(ci);

  // --- budget
  const cb = el('div', 'card'); cb.append(el('div', 'h2', '🎯 Budget e soglie'), el('p', 'hint', 'Il colore della panoramica confronta le spese con le entrate del mese (o con il budget). Verde sotto la prima soglia, rosso oltre la seconda.'));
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
      S.budget = await q(sb.from('budget').select('*').eq('conto_id', S.conto.id)); toast('Salvato ✅'); render();
    } catch (x) { err(x); }
  };
  const bl = el('div', 'list-plain'); bl.style.marginTop = '14px'; bl.append(el('div', 'hint', 'Budget per categoria (€ al mese):'));
  S.budget.filter((b) => b.categoria_id).forEach((b) => { const c = cat(b.categoria_id); const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', c.nome), el('span', '', `${EUR.format(b.importo_mensile)} al mese · questo mese ${EUR.format(spentIn(b.categoria_id, thisMonth()))}`)); const x = el('button', 'x', '×'); x.onclick = async () => { try { await q(sb.from('budget').delete().eq('id', b.id)); S.budget = S.budget.filter((y) => y.id !== b.id); render(); } catch (e) { err(e); } }; it.append(emo(c), t, x); bl.append(it); });
  const ab = el('button', 'btn', '+ Budget per una categoria'); ab.onclick = () => sheet('Budget per categoria', (f, close) => {
    const cs = catSelect('spesa'); const im = mkInput('number', '', '€ al mese'); const s = el('button', 'btn pri', 'Salva');
    f.append(field('Categoria', cs), field('Importo mensile', im), s);
    cs.onchange = () => { im.placeholder = `media ultimi 3 mesi ${EUR0.format(avgLast3(cs.value))}`; }; cs.onchange();
    s.onclick = async () => { if (!Number(im.value)) return toast('Inserisci un importo'); try { await q(sb.from('budget').upsert({ conto_id: S.conto.id, categoria_id: cs.value, importo_mensile: Number(im.value) }, { onConflict: 'conto_id,categoria_id' }).select()); } catch (x) { const ex = S.budget.find((b) => b.categoria_id === cs.value); try { if (ex) await q(sb.from('budget').update({ importo_mensile: Number(im.value) }).eq('id', ex.id)); else await q(sb.from('budget').insert({ conto_id: S.conto.id, categoria_id: cs.value, importo_mensile: Number(im.value) })); } catch (y) { return err(y); } } S.budget = await q(sb.from('budget').select('*').eq('conto_id', S.conto.id)); close(); render(); };
  });
  bl.append(ab); cb.append(bl); v.append(cb);

  // --- spese fisse
  const cr = el('div', 'card'); cr.append(el('div', 'h2', '🔁 Spese e entrate fisse'), el('p', 'hint', 'Affitto, bollette, assicurazione, stipendio… vengono registrati da soli alla scadenza, con un promemoria qualche giorno prima.'));
  const rl = el('div', 'list-plain');
  S.ricorrenti.forEach((r) => { const c = cat(r.categoria_id); const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', `${r.descrizione} · ${EUR.format(r.importo)}`), el('span', '', `${r.frequenza} · prossima ${fDay(r.prossima)}${r.attiva ? '' : ' · in pausa'}`)); const e = el('button', 'btn sm', 'Modifica'); e.onclick = () => editRic(r); it.append(emo(c), t, e); rl.append(it); });
  if (!S.ricorrenti.length) rl.append(el('div', 'empty', 'Nessuna spesa fissa.'));
  const ar = el('button', 'btn', '+ Aggiungi spesa o entrata fissa'); ar.style.marginTop = '10px'; ar.onclick = () => editRic();
  cr.append(rl, ar); v.append(cr);

  // --- conto e famiglia
  const cc = el('div', 'card'); cc.append(el('div', 'h2', S.conto.tipo === 'condiviso' ? '👥 Conto condiviso' : '👤 Il tuo conto'));
  if (S.conto.tipo === 'condiviso') {
    cc.append(el('p', 'hint', `${S.membri.length} membri. Ognuno vede solo questo conto, non i conti personali degli altri.`));
    S.inviti.forEach((i) => { const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', i.email), el('span', '', 'invito in attesa')); if (own) { const x = el('button', 'x', '×'); x.onclick = async () => { try { await q(sb.from('inviti').update({ stato: 'annullato' }).eq('id', i.id)); S.inviti = S.inviti.filter((y) => y.id !== i.id); render(); } catch (e) { err(e); } }; it.append(t, x); } else it.append(t); cc.append(it); });
    if (own) { const ib = el('button', 'btn pri', '+ Invita una persona'); ib.style.marginTop = '10px'; ib.onclick = invita; cc.append(ib); }
    else { const lv = el('button', 'btn dan', 'Esci da questo conto'); lv.style.marginTop = '10px'; lv.onclick = async (e) => { if (!confirm2(e.currentTarget)) return; try { await q(sb.from('membri_conto').delete().eq('conto_id', S.conto.id).eq('utente_id', S.user.id)); await loadConti(); await selectConto(S.conti[0] && S.conti[0].id); } catch (x) { err(x); } }; cc.append(lv); }
  } else cc.append(el('p', 'hint', 'Questo conto è solo tuo. Per le spese di casa o di famiglia crea un conto condiviso e invita chi vuoi.'));
  const nc = el('button', 'btn', '+ Crea conto condiviso'); nc.style.marginTop = '10px'; nc.style.marginLeft = '6px';
  nc.onclick = () => sheet('Nuovo conto condiviso', (f, close) => { const n = mkInput('text', '', 'Es. Casa famiglia'); const s = el('button', 'btn pri', 'Crea'); f.append(field('Nome', n), s); s.onclick = async () => { if (!n.value.trim()) return; try { const [c] = await q(sb.from('conti').insert({ nome: n.value.trim(), tipo: 'condiviso' }).select()); close(); await loadConti(); await selectConto(c.id); toast('Conto creato: ora invita qualcuno 👥'); } catch (x) { err(x); } }; });
  cc.append(nc); v.append(cc);

  // --- regole imparate
  const cg = el('div', 'card'); cg.append(el('div', 'h2', '🧠 Regole imparate'), el('p', 'hint', 'Nascono quando correggi una categoria con «usa per tutti».'));
  const gl = el('div', 'list-plain'); S.regole.forEach((r) => { const c = cat(r.categoria_id); const it = el('div', 'item'); const t = el('div', 't'); t.append(el('b', '', r.chiave), el('span', '', c.nome)); const x = el('button', 'x', '×'); x.onclick = async () => { try { await q(sb.from('regole').delete().eq('id', r.id)); S.regole = S.regole.filter((y) => y.id !== r.id); render(); } catch (e) { err(e); } }; it.append(emo(c), t, x); gl.append(it); });
  if (!S.regole.length) gl.append(el('div', 'empty', 'Ancora nessuna.')); cg.append(gl); v.append(cg);

  // --- profilo
  const cp = el('div', 'card'); cp.append(el('div', 'h2', '🙂 Profilo'), el('p', 'hint', S.user.email));
  const nm = mkInput('text', (S.profilo && S.profilo.nome) || '', 'Il tuo nome'); const sn = el('button', 'btn', 'Salva nome');
  sn.onclick = async () => { try { await q(sb.from('profili').update({ nome: nm.value }).eq('id', S.user.id)); toast('Salvato'); } catch (x) { err(x); } };
  const ex = el('button', 'btn', '📄 Esporta CSV'); ex.onclick = exportCsv;
  const pw = el('button', 'btn', '🔑 Cambia password'); pw.onclick = askNewPassword;
  const lo = el('button', 'btn dan', 'Esci'); lo.onclick = async () => { await sb.auth.signOut(); };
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
        f.replaceChildren(el('div', 'msg ok', 'Invito creato. Ora mandale questo messaggio:'), Object.assign(el('textarea', 'inp'), { value: txt, rows: 4, readOnly: true }));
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
    if (!isNew) { const d = el('button', 'btn dan', 'Elimina'); d.onclick = async (e) => { if (!confirm2(e.currentTarget)) return; try { await q(sb.from('ricorrenti').delete().eq('id', r.id)); S.ricorrenti = S.ricorrenti.filter((x) => x.id !== r.id); close(); render(); } catch (x) { err(x); } }; row.append(d); }
    const s = el('button', 'btn pri', 'Salva'); row.append(el('span', 'sp'), s); f.append(row);
    s.onclick = async () => {
      const val = Number(im.value); if (!val || !de.value.trim()) return toast('Descrizione e importo');
      const rec = { conto_id: S.conto.id, descrizione: de.value.trim(), importo: round2(tipo === 'spesa' ? -Math.abs(val) : Math.abs(val)), categoria_id: cs.value || null, frequenza: fr.value, prossima: pr.value || today(), promemoria_giorni: Number(pg.value) || 0, attiva: ac.checked };
      try {
        if (isNew) await q(sb.from('ricorrenti').insert(rec)); else await q(sb.from('ricorrenti').update(rec).eq('id', r.id));
        S.ricorrenti = await q(sb.from('ricorrenti').select('*').eq('conto_id', S.conto.id).order('prossima'));
        close(); await processRicorrenti(); render(); toast('Salvato ✅');
      } catch (x) { err(x); }
    };
  });
}

/* ---------- import estratti ---------- */
async function importFiles(files, out) {
  out.replaceChildren();
  for (const f of files) {
    const msg = el('div', 'msg'); out.append(msg); msg.textContent = `⏳ ${f.name}…`;
    try {
      const inc = Parser.toTransactions(await Parser.parseAny(await f.arrayBuffer()));
      const key = (t) => `${t.d}|${t.desc.toUpperCase().replace(/\s+/g, ' ')}|${Number(t.amt).toFixed(2)}`;
      const dmin = inc.reduce((m, t) => (t.d < m ? t.d : m), '9999'), dmax = inc.reduce((m, t) => (t.d > m ? t.d : m), '0000');
      const pending = S.movs.filter((m) => m.stato === 'in_attesa' && m.fonte === 'import' && m.data >= dmin && m.data <= dmax);
      const keep = S.movs.filter((m) => !pending.includes(m));
      const have = new Map(); keep.forEach((m) => { const k = key({ d: m.data, desc: m.descrizione, amt: m.importo }); have.set(k, (have.get(k) || 0) + 1); });
      const seen = new Map(); const rows = []; let dup = 0;
      for (const t of inc) {
        const k = key(t); const n = (seen.get(k) || 0) + 1; seen.set(k, n); if (n <= (have.get(k) || 0)) { dup++; continue; }
        const st = /contabil/i.test(t.st) && !/da contabil/i.test(t.st) ? 'contabilizzato' : /attesa|da contabil|pending/i.test(t.st) ? 'in_attesa' : 'contabilizzato';
        const r = { conto_id: S.conto.id, data: t.d, descrizione: t.desc, esercente: merchant(t.desc), importo: t.amt, categoria_id: autoCatId(t.desc, t.amt), categoria_manuale: false, stato: st, fonte: 'import' };
        const old = pending.find((p) => p.categoria_manuale && Math.abs(p.importo - t.amt) < 0.005 && Math.abs(new Date(p.data) - new Date(t.d)) <= 5 * 86400000);
        if (old) { r.categoria_id = old.categoria_id; r.categoria_manuale = true; pending.splice(pending.indexOf(old), 1, { ...old, _used: true }); }
        rows.push(r);
      }
      const [imp] = await q(sb.from('importazioni').insert({ conto_id: S.conto.id, nome_file: f.name, righe_lette: inc.length, nuove: rows.length, aggiornate: pending.length }).select());
      const pIds = S.movs.filter((m) => m.stato === 'in_attesa' && m.fonte === 'import' && m.data >= dmin && m.data <= dmax).map((m) => m.id);
      for (let i = 0; i < pIds.length; i += 200) await q(sb.from('movimenti').delete().in('id', pIds.slice(i, i + 200)));
      for (let i = 0; i < rows.length; i += 500) { msg.textContent = `⏳ ${f.name}: salvo ${Math.min(i + 500, rows.length)} di ${rows.length}…`; await q(sb.from('movimenti').insert(rows.slice(i, i + 500).map((r) => ({ ...r, importazione_id: imp.id })))); }
      await reloadMovs(); S.imports.unshift(imp);
      const altro = catByName('Altro'); const da = rows.filter((r) => altro && r.categoria_id === altro.id).length;
      msg.className = 'msg ok'; msg.textContent = `✅ ${f.name}: ${inc.length} letti · ${Math.max(0, rows.length - pIds.length)} nuovi · ${Math.min(rows.length, pIds.length)} aggiornati · ${dup} già presenti${da ? ` · ${da} da sistemare in «Altro»` : ''}.`;
    } catch (e) { msg.className = 'msg err'; msg.textContent = `❌ ${f.name}: ${e.message || e}`; console.error(e); }
  }
}
function exportCsv() {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['Data;Esercente;Descrizione;Categoria;Macro;Importo;Stato;Note', ...S.movs.map((m) => { const c = cat(m.categoria_id); return [m.data, m.esercente, m.descrizione, c.nome, c.macro, String(m.importo).replace('.', ','), m.stato, m.note].map(esc).join(';'); })];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' })); a.download = `movimenti-${S.conto.nome}-${today()}.csv`; document.body.append(a); a.click(); setTimeout(() => a.remove(), 500);
}

/* =====================================================================
   AVVIO
   ===================================================================== */
buildNav();
$('fab').onclick = () => editMov(null);
let booted = false;
sb.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') { setTimeout(askNewPassword, 300); }
  if (session && !booted) { booted = true; boot(); }
  if (!session) { booted = false; S.user = null; showAuth(); }
});
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
