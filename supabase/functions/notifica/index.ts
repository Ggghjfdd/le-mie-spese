// Edge function "notifica": riceve il testo di una notifica (banca, Postepay, PayPal)
// e lo trasforma in un movimento. Autenticazione: chiave segreta ?k=... creata dall'app.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, 'Content-Type': 'application/json' } });
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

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
const merchantOf = (d: string) => d.replace(/^(SumUp \*|Sum\*|BF \*|MGP\*|PAYPAL \*|PP\*|SQ \*|ZTL\*)/i, '').trim();
const keyOf = (m: string) => String(m).toUpperCase().replace(/[^A-Z0-9À-Ü&' ]/g, ' ').replace(/\s+/g, ' ').trim();
const oggi = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date());

function canaleDi(app: string, txt: string) {
  const a = (app + ' ' + txt).toLowerCase();
  if (/paypal/.test(app.toLowerCase())) return 'paypal';
  if (/postepay|poste|bancoposte/.test(a)) return 'postepay';
  if (/bper|smart mobile|banco di sardegna/.test(a)) return 'bper';
  if (/paypal/.test(a)) return 'paypal';
  return 'altro';
}
function numero(s: string) {
  s = s.replace(/\s/g, '');
  if (s.includes(',')) return Number(s.replace(/\./g, '').replace(',', '.'));
  if (/\.\d{3}$/.test(s)) return Number(s.replace(/\./g, ''));
  return Number(s);
}
function importoDi(t: string) {
  const N = '(\\d{1,3}(?:[.\\s]\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  const re = [new RegExp('(?:€|EUR|euro)\\s*' + N, 'i'), new RegExp(N + '\\s*(?:€|EUR\\b|euro\\b)', 'i')];
  let best: { v: number; i: number } | null = null;
  for (const r of re) { const m = r.exec(t); if (m && (!best || m.index < best.i)) best = { v: numero(m[1]), i: m.index }; }
  return best && best.v > 0 && best.v < 100000 ? best : null;
}
function esercenteDi(t: string, dopo: number) {
  const coda = t.slice(Math.max(0, dopo));
  const fine = '(?=\\s+(?:il|in data|del|alle|con|tramite|carta|su)\\b|[,;\\n]|\\.\\s|\\.?$)';
  const pats = [new RegExp('\\b(?:presso|c\\/o|at|esercente:?|beneficiario:?)\\s+([^,;\\n]{2,40}?)' + fine, 'i'),
    new RegExp('\\b(?:a|verso|ad)\\s+([A-ZÀ-Ü0-9][^,;\\n]{1,40}?)' + fine),
    new RegExp('\\b(?:da|da parte di)\\s+([A-ZÀ-Ü0-9][^,;\\n]{1,40}?)' + fine),
    new RegExp('^(?:€|EUR|euro)?\\s*[\\d.,]+\\s*(?:€|EUR|euro)?\\s+([A-Z][A-Z0-9 *&\'.\\-]{2,40}?)' + fine)];
  for (const src of [coda, t]) for (const p of pats) { const m = p.exec(src); if (m && !/^\d/.test(m[1].trim())) return m[1].trim().replace(/\s+/g, ' ').replace(/\.$/, ''); }
  return '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const u = new URL(req.url); const p: Record<string, string> = Object.fromEntries(u.searchParams);
  if (req.method === 'POST') {
    const ct = req.headers.get('content-type') || ''; const raw = await req.text();
    try {
      if (ct.includes('json') || raw.trim().startsWith('{')) Object.assign(p, JSON.parse(raw));
      else if (raw.includes('=')) Object.assign(p, Object.fromEntries(new URLSearchParams(raw)));
      else if (raw.trim()) p.testo = raw;
    } catch { if (raw.trim()) p.testo = raw; }
  }
  const k = String(p.k || '').trim(); if (k.length < 40) return json({ ok: false, errore: 'chiave mancante' }, 401);
  const { data: chiave } = await sb.from('chiavi_notifiche').select('*').eq('token', k).maybeSingle();
  if (!chiave) return json({ ok: false, errore: 'chiave non valida' }, 401);
  const app = String(p.app || '').slice(0, 80), titolo = String(p.titolo || p.title || '').slice(0, 300), testo = String(p.testo || p.text || '').slice(0, 1000);
  const prova = p.prova === '1' || p.prova === 'true';
  const t = `${titolo} ${testo}`.replace(/\s+/g, ' ').trim();
  const log = async (esito: string, movimento_id: string | null = null) => {
    if (!prova) {
      await sb.from('notifiche_ricevute').insert({ chiave_id: chiave.id, app, titolo, testo, esito, movimento_id });
      await sb.from('chiavi_notifiche').update({ ultimo_uso: new Date().toISOString(), ricevute: (chiave.ricevute || 0) + 1 }).eq('id', chiave.id);
    }
  };
  if (!t) { await log('vuota'); return json({ ok: true, esito: 'vuota' }); }

  // notifiche che non sono movimenti
  if (/\b(otp|codice di sicurezza|codice di verifica|accesso effettuato|nuovo accesso|autorizza il|richiesta di autorizzazione|da autorizzare|conferma l'operazione)\b/i.test(t) || /(rifiutat|negat|non (?:è )?andat|annullat|stornat|non riuscit)/i.test(t)) {
    await log('ignorata: non è un movimento'); return json({ ok: true, esito: 'ignorata' });
  }
  const imp = importoDi(t); if (!imp) { await log('ignorata: nessun importo'); return json({ ok: true, esito: 'ignorata: nessun importo' }); }

  // doppioni (la stessa notifica può arrivare due volte)
  const dieciMin = new Date(Date.now() - 10 * 60000).toISOString();
  const { data: rec } = await sb.from('notifiche_ricevute').select('id').eq('chiave_id', chiave.id).eq('testo', testo).eq('titolo', titolo).gte('ricevuta_il', dieciMin).limit(1);
  if (rec && rec.length) { await log('doppione'); return json({ ok: true, esito: 'doppione' }); }

  const canale = canaleDi(app, t);
  const entrata = /(accredit|ricevut|hai ricevuto|ti ha inviato|ti ha mandato|in entrata|rimborsat|rimborso|stipendio|ricarica ricevuta)/i.test(t);
  const giro = /(ricaric|giroconto|trasferimento tra|trasferito sul tuo|al tuo conto|dal tuo conto|prelievo|prelevat)/i.test(t) && !/ricarica telefonica|ricarica (?:sim|cellulare)/i.test(t);
  let eserc = merchantOf(esercenteDi(t, imp.i)) || ({ paypal: 'PayPal', postepay: 'Postepay', bper: 'BPER' } as Record<string, string>)[canale] || app || 'Notifica';
  eserc = eserc.slice(0, 60);
  const importo = Math.round((entrata ? imp.v : -imp.v) * 100) / 100;

  // categoria: regole imparate → parole chiave → ripiego
  const { data: cats } = await sb.from('categorie').select('id,nome,tipo,conto_id').or(`conto_id.is.null,conto_id.eq.${chiave.conto_id}`);
  const byName = (n: string) => (cats || []).find((c) => c.nome === n && !c.conto_id) || (cats || []).find((c) => c.nome === n);
  let catId: string | null = null;
  if (giro) catId = byName('Giroconti')?.id || null;
  if (!catId) {
    const { data: reg } = await sb.from('regole').select('chiave,categoria_id').eq('conto_id', chiave.conto_id);
    const key = keyOf(eserc); let best: { chiave: string; categoria_id: string } | null = null;
    for (const r of reg || []) { if (r.chiave === key) { best = r; break; } if (r.chiave.length >= 5 && key.length >= 5 && (key.startsWith(r.chiave) || r.chiave.startsWith(key)) && (!best || r.chiave.length > best.chiave.length)) best = r; }
    if (best) catId = best.categoria_id;
  }
  if (!catId) { const U = (eserc + ' ' + t).toUpperCase().replace(/POSTEPAY|POSTE ?ID|BANCOPOSTE|POSTE ITALIANE|PAYPAL|BPER|APPLE PAY|GOOGLE PAY|GOOGLE WALLET|SAMSUNG PAY/g, ' '); for (const [n, re] of KEYWORDS as [string, RegExp][]) if (re.test(U)) { const c = byName(n); if (c && (importo < 0 ? c.tipo !== 'entrata' : c.tipo !== 'spesa')) { catId = c.id; break; } } }
  if (!catId) catId = byName(importo > 0 ? 'Altre entrate' : 'Altro')?.id || null;

  const data = oggi();
  const mov = { conto_id: chiave.conto_id, data, descrizione: (canale === 'paypal' || /PAYPAL/i.test(t) ? 'PAYPAL ' : '') + eserc.toUpperCase(), esercente: eserc, importo, categoria_id: catId,
    categoria_manuale: false, stato: 'in_attesa', fonte: 'notifica', canale, testo_originale: t.slice(0, 500), note: null as string | null, creato_da: chiave.utente_id };

  // PayPal pagato con carta: la spesa vera è quella PayPal, l'addebito "PAYPAL" sulla carta diventa giroconto
  const giroId = byName('Giroconti')?.id || null;
  if (giroId && !giro && importo < 0) {
    const d0 = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10);
    const { data: cand } = await sb.from('movimenti').select('id,canale,descrizione,importo,categoria_id,note').eq('conto_id', chiave.conto_id).eq('fonte', 'notifica').gte('data', d0).eq('importo', importo).limit(20);
    if (canale === 'paypal') {
      const carta = (cand || []).find((m) => m.canale !== 'paypal' && /PAYPAL/i.test(m.descrizione) && m.categoria_id !== giroId);
      if (carta) await sb.from('movimenti').update({ categoria_id: giroId, note: 'Pagamento PayPal: la spesa è registrata dalla notifica PayPal' }).eq('id', carta.id);
    } else if (/PAYPAL/i.test(t) && (cand || []).some((m) => m.canale === 'paypal')) {
      mov.categoria_id = giroId; mov.note = 'Pagamento PayPal: la spesa è registrata dalla notifica PayPal';
    }
  }

  if (prova) return json({ ok: true, esito: 'prova', movimento: { data, esercente: eserc, importo, canale, categoria: (cats || []).find((c) => c.id === mov.categoria_id)?.nome } });
  const { data: ins, error } = await sb.from('movimenti').insert(mov).select('id').single();
  if (error) { await log('errore: ' + error.message); return json({ ok: false, errore: error.message }, 500); }
  await log('registrata', ins.id);
  return json({ ok: true, esito: 'registrata', importo, esercente: eserc, canale });
});
