// Edge function "banca": collegamento ai conti tramite Enable Banking (open banking PSD2, solo lettura).
// Ogni utente usa la propria applicazione Enable Banking (modalità gratuita per i propri conti).
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, 'Content-Type': 'application/json' } });
const SB_URL = Deno.env.get('SUPABASE_URL')!;
const admin = createClient(SB_URL, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const EB = 'https://api.enablebanking.com';
const REDIRECT = 'https://ggghjfdd.github.io/le-mie-spese/banca.html';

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

class Errore extends Error { constructor(msg: string, public st = 400) { super(msg); } }

/* ---------- firma JWT RS256 con la chiave dell'utente ---------- */
const b64url = (b: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b as ArrayBuffer);
  let s = ''; bytes.forEach((x) => (s += String.fromCharCode(x)));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
async function importaChiave(pem: string) {
  if (/BEGIN RSA PRIVATE KEY/.test(pem)) throw new Errore('Formato chiave non supportato (PKCS#1). Usa il file .pem scaricato da Enable Banking.');
  const m = pem.match(/-----BEGIN PRIVATE KEY-----([\s\S]+?)-----END PRIVATE KEY-----/);
  if (!m) throw new Errore('Il file non sembra una chiave privata .pem valida.');
  const der = Uint8Array.from(atob(m[1].replace(/\s+/g, '')), (c) => c.charCodeAt(0));
  try { return await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']); }
  catch { throw new Errore('Non riesco a leggere la chiave privata.'); }
}
async function jwt(appId: string, pem: string) {
  const key = await importaChiave(pem); const iat = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ typ: 'JWT', alg: 'RS256', kid: appId }));
  const body = b64url(JSON.stringify({ iss: 'enablebanking.com', aud: 'api.enablebanking.com', iat, exp: iat + 3600 }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${head}.${body}`));
  return `${head}.${body}.${b64url(sig)}`;
}
async function eb(token: string, method: string, path: string, body?: unknown) {
  const r = await fetch(EB + path, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text(); let j: any = null; try { j = JSON.parse(txt); } catch { /* */ }
  if (!r.ok) { const msg = j?.message || j?.detail || j?.error || txt.slice(0, 200) || r.statusText; throw new Errore(`Enable Banking: ${msg}`, r.status === 401 || r.status === 403 ? 400 : 502); }
  return j;
}
async function tokenUtente(uid: string) {
  const { data } = await admin.from('banca_app').select('app_id, chiave_privata').eq('utente_id', uid).maybeSingle();
  if (!data) throw new Errore('Prima registra la tua applicazione Enable Banking.');
  return jwt(data.app_id, data.chiave_privata);
}
const canaleDi = (n: string) => /poste|postepay|bancoposta/i.test(n) ? 'postepay' : /bper|sardegna|cesare ponti/i.test(n) ? 'bper' : /paypal/i.test(n) ? 'paypal' : 'altro';
const giorno = (d: Date) => d.toISOString().slice(0, 10);

/* ---------- categorie (stesse regole dell'app) ---------- */
async function categorizzatore(contoId: string) {
  const { data: cats } = await admin.from('categorie').select('id,nome,tipo,conto_id').or(`conto_id.is.null,conto_id.eq.${contoId}`);
  const { data: reg } = await admin.from('regole').select('chiave,categoria_id').eq('conto_id', contoId);
  const byName = (n: string) => (cats || []).find((c) => c.nome === n && !c.conto_id) || (cats || []).find((c) => c.nome === n);
  return (eserc: string, testo: string, importo: number) => {
    const key = keyOf(eserc); let best: any = null;
    for (const r of reg || []) { if (r.chiave === key) { best = r; break; } if (r.chiave.length >= 5 && key.length >= 5 && (key.startsWith(r.chiave) || r.chiave.startsWith(key)) && (!best || r.chiave.length > best.chiave.length)) best = r; }
    if (best) return best.categoria_id;
    const U = (eserc + ' ' + testo).toUpperCase().replace(/POSTEPAY|BANCOPOSTE|POSTE ITALIANE|APPLE PAY|GOOGLE PAY|SAMSUNG PAY/g, ' ');
    if (/GIROCONTO|GIROFONDI|RICARICA (?:CARTA )?POSTEPAY|RICARICA CARTA|TRASFERIMENTO TRA/.test(U)) return byName('Giroconti')?.id || null;
    for (const [n, re] of KEYWORDS as [string, RegExp][]) if (re.test(U)) { const c = byName(n); if (c && (importo < 0 ? c.tipo !== 'entrata' : c.tipo !== 'spesa')) return c.id; }
    return byName(importo > 0 ? 'Altre entrate' : 'Altro')?.id || null;
  };
}

/* ---------- da movimento Enable Banking a movimento dell'app ---------- */
function converti(t: any) {
  const amt = Math.abs(Number(t.transaction_amount?.amount || 0));
  const segno = t.credit_debit_indicator === 'DBIT' ? -1 : t.credit_debit_indicator === 'CRDT' ? 1 : (Number(t.transaction_amount?.amount) < 0 ? -1 : 1);
  const importo = Math.round(segno * amt * 100) / 100;
  const data = (t.booking_date || t.transaction_date || t.value_date || giorno(new Date())).slice(0, 10);
  const contro = segno < 0 ? t.creditor?.name : t.debtor?.name;
  const info = (Array.isArray(t.remittance_information) ? t.remittance_information : [t.remittance_information]).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const descrizione = (contro && !info.toUpperCase().includes(String(contro).toUpperCase()) ? `${contro} · ${info}` : info || contro || 'Movimento').slice(0, 240);
  const esercente = merchantOf(String(contro || info.replace(/^(PAGAMENTO (?:POS|CARTA|CON CARTA)|PAG\.? ?POS|ACQUISTO|OPERAZIONE)\s*/i, '').split(/ {2,}| - |\d{2}\/\d{2}/)[0] || 'Movimento')).slice(0, 60);
  const stato = t.status === 'PDNG' || t.status === 'INFO' ? 'in_attesa' : 'contabilizzato';
  const rif = t.entry_reference || t.transaction_id || null;
  return { importo, data, descrizione, esercente, stato, rif };
}

async function sincronizzaCollegamento(c: any, token: string) {
  const cat = await categorizzatore(c.conto_id);
  const { data: conti } = await admin.from('banca_conti').select('*').eq('collegamento_id', c.id).eq('attivo', true);
  let nuovi = 0, aggiornati = 0;
  for (const bc of conti || []) {
    try {
      const da = bc.ultimo_sync ? new Date(new Date(bc.ultimo_sync).getTime() - 10 * 864e5) : new Date(Date.now() - 89 * 864e5);
      const txs: any[] = []; let cont: string | null = null; let giri = 0;
      do {
        const qs = new URLSearchParams({ date_from: giorno(da) }); if (cont) qs.set('continuation_key', cont);
        const r = await eb(token, 'GET', `/accounts/${encodeURIComponent(bc.uid)}/transactions?${qs}`);
        txs.push(...(r.transactions || [])); cont = r.continuation_key || null;
      } while (cont && ++giri < 30);
      const conv = txs.map(converti).filter((x) => x.importo !== 0).map((t) => ({ ...t, rif: t.rif || `${t.data}|${t.importo.toFixed(2)}|${keyOf(t.descrizione).slice(0, 40)}` }));
      const rifSet = new Set(conv.map((t) => t.rif));
      // movimenti già presenti di questo conto bancario nel periodo
      const { data: esist } = await admin.from('movimenti').select('id,rif_banca,stato,data,importo,categoria_id,categoria_manuale,note').eq('banca_conto_id', bc.id).gte('data', giorno(da));
      const perRif = new Map((esist || []).filter((m) => m.rif_banca).map((m) => [m.rif_banca, m]));
      // i "in attesa" senza riferimento stabile vengono rimpiazzati a ogni giro
      const pendVecchi = (esist || []).filter((m) => m.stato === 'in_attesa' && !rifSet.has(m.rif_banca));
      const usatiPend: string[] = [];
      // altri movimenti dello stesso conto app (import, notifiche) da adottare per non avere doppioni
      const { data: altri } = await admin.from('movimenti').select('id,data,importo,fonte,categoria_id,categoria_manuale,note,canale').eq('conto_id', c.conto_id).is('banca_conto_id', null).in('fonte', ['import', 'notifica']).gte('data', giorno(new Date(da.getTime() - 4 * 864e5)));
      const adottati = new Set<string>();
      const daInserire: any[] = []; let inseriti = 0;
      for (const t of conv) {
        const rif = t.rif;
        const gia = perRif.get(rif);
        if (gia) {
          if (gia.stato !== t.stato) { await admin.from('movimenti').update({ stato: t.stato, data: t.data }).eq('id', gia.id); aggiornati++; }
          continue;
        }
        const base: any = { conto_id: c.conto_id, data: t.data, descrizione: t.descrizione, esercente: t.esercente, importo: t.importo, stato: t.stato, fonte: 'banca', canale: c.canale, banca_conto_id: bc.id, rif_banca: rif, categoria_manuale: false, creato_da: c.utente_id };
        // stesso movimento già arrivato come "in attesa": conserva categoria e note
        const pv = pendVecchi.find((m) => !usatiPend.includes(m.id) && Math.abs(m.importo - t.importo) < 0.005 && Math.abs(new Date(m.data).getTime() - new Date(t.data).getTime()) <= 6 * 864e5);
        if (pv) { usatiPend.push(pv.id); base.categoria_id = pv.categoria_id; base.categoria_manuale = pv.categoria_manuale; base.note = pv.note; }
        // stesso movimento già presente da import o notifica: lo sostituisce
        const al = (altri || []).find((m) => !adottati.has(m.id) && (m.fonte === 'import' || !m.canale || m.canale === c.canale) && Math.abs(m.importo - t.importo) < 0.005 && Math.abs(new Date(m.data).getTime() - new Date(t.data).getTime()) <= 4 * 864e5);
        if (al) { adottati.add(al.id); if (al.categoria_manuale || al.note) { base.categoria_id = al.categoria_id; base.categoria_manuale = al.categoria_manuale; base.note = al.note; } }
        if (!base.categoria_id) base.categoria_id = cat(t.esercente, t.descrizione, t.importo);
        daInserire.push(base);
      }
      // i vecchi "in attesa" spariti dalla banca (contabilizzati con un altro riferimento o annullati) vengono tolti
      const daTogliere = [...pendVecchi.map((m) => m.id), ...adottati];
      // prima inserisce i nuovi, poi toglie quelli sostituiti: se qualcosa va storto non si perde niente
      for (let i = 0; i < daInserire.length; i += 200) {
        const { data: ins, error } = await admin.from('movimenti').upsert(daInserire.slice(i, i + 200), { onConflict: 'banca_conto_id,rif_banca', ignoreDuplicates: true }).select('id');
        if (error) throw new Errore(error.message, 500);
        inseriti += (ins || []).length;
      }
      if (daTogliere.length) await admin.from('movimenti').delete().in('id', [...new Set(daTogliere)]);
      nuovi += Math.max(0, inseriti - usatiPend.length - adottati.size);
      await admin.from('banca_conti').update({ ultimo_sync: new Date().toISOString(), errore: null }).eq('id', bc.id);
    } catch (e) {
      await admin.from('banca_conti').update({ errore: String((e as Error).message).slice(0, 300) }).eq('id', bc.id);
      if (/expired|scadut|revoked|invalid session|401|403/i.test(String((e as Error).message))) await admin.from('banca_collegamenti').update({ stato: 'scaduto' }).eq('id', c.id);
    }
  }
  await admin.from('banca_collegamenti').update({ ultimo_sync: new Date().toISOString() }).eq('id', c.id);
  return { nuovi, aggiornati };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const authH = req.headers.get('Authorization') || '';
    const { data: u } = await admin.auth.getUser(authH.replace(/^Bearer\s+/i, ''));
    const uid = u?.user?.id; if (!uid) throw new Errore('Accesso richiesto', 401);
    const p = await req.json().catch(() => ({}));
    const membro = async (contoId: string) => { const { data } = await admin.from('membri_conto').select('conto_id').eq('conto_id', contoId).eq('utente_id', uid).maybeSingle(); if (!data) throw new Errore('Conto non tuo', 403); };

    switch (p.azione) {
      case 'salva_app': {
        const appId = String(p.app_id || '').trim(), pem = String(p.pem || '').trim();
        if (!/^[0-9a-f-]{20,}$/i.test(appId)) throw new Errore('Il codice applicazione non sembra corretto (è una sequenza tipo 1a2b3c4d-…).');
        const app = await eb(await jwt(appId, pem), 'GET', '/application');
        const redir: string[] = app.redirect_urls || [];
        await admin.from('banca_app').upsert({ utente_id: uid, app_id: appId, chiave_privata: pem, nome_app: app.name || null, verificata_il: new Date().toISOString() });
        return json({ ok: true, nome: app.name, ambiente: app.environment, attiva: app.active, redirect_ok: redir.includes(REDIRECT), redirect: REDIRECT });
      }
      case 'banche': {
        const r = await eb(await tokenUtente(uid), 'GET', `/aspsps?country=${encodeURIComponent(p.paese || 'IT')}&psu_type=personal&service=AIS`);
        return json({ ok: true, banche: (r.aspsps || []).map((a: any) => ({ nome: a.name, paese: a.country, logo: a.logo, max: a.maximum_consent_validity })) });
      }
      case 'avvia': {
        await membro(p.conto_id);
        const token = await tokenUtente(uid);
        const r0 = await eb(token, 'GET', `/aspsps?country=${encodeURIComponent(p.paese || 'IT')}&psu_type=personal&service=AIS`);
        const a = (r0.aspsps || []).find((x: any) => x.name === p.banca);
        if (!a) throw new Errore('Banca non trovata');
        const durata = Math.min(Number(a.maximum_consent_validity) || 90 * 86400, 180 * 86400) - 3600;
        const { data: st, error } = await admin.from('banca_auth').insert({ utente_id: uid, conto_id: p.conto_id, aspsp_nome: a.name, aspsp_paese: a.country }).select('state').single();
        if (error) throw new Errore(error.message, 500);
        const r = await eb(token, 'POST', '/auth', { access: { valid_until: new Date(Date.now() + durata * 1000).toISOString() }, aspsp: { name: a.name, country: a.country }, state: st.state, redirect_url: REDIRECT, psu_type: 'personal', language: 'it' });
        return json({ ok: true, url: r.url });
      }
      case 'completa': {
        const { data: st } = await admin.from('banca_auth').select('*').eq('state', p.state).eq('utente_id', uid).maybeSingle();
        if (!st) throw new Errore('Richiesta di collegamento non trovata o già usata. Riprova da «Collega banca».');
        await admin.from('banca_auth').delete().eq('state', p.state);
        const token = await tokenUtente(uid);
        const s = await eb(token, 'POST', '/sessions', { code: p.code });
        const { data: c, error } = await admin.from('banca_collegamenti').insert({ utente_id: uid, conto_id: st.conto_id, session_id: s.session_id, aspsp_nome: st.aspsp_nome, aspsp_paese: st.aspsp_paese, canale: canaleDi(st.aspsp_nome), valido_fino: s.access?.valid_until || null }).select().single();
        if (error) throw new Errore(error.message, 500);
        const conti = (s.accounts || []).map((a: any) => ({ collegamento_id: c.id, uid: a.uid, iban: a.account_id?.iban || null, nome: a.name || a.product || null, valuta: a.currency || null }));
        if (conti.length) await admin.from('banca_conti').insert(conti);
        const r = await sincronizzaCollegamento(c, token);
        return json({ ok: true, banca: st.aspsp_nome, conti: conti.length, ...r });
      }
      case 'sincronizza': {
        let qy = admin.from('banca_collegamenti').select('*').eq('utente_id', uid).eq('stato', 'attivo');
        if (p.conto_id) qy = qy.eq('conto_id', p.conto_id);
        const { data: cs } = await qy; if (!cs || !cs.length) return json({ ok: true, nuovi: 0, aggiornati: 0, collegamenti: 0 });
        const token = await tokenUtente(uid); let nuovi = 0, aggiornati = 0; const scaduti: string[] = [];
        for (const c of cs) {
          if (c.valido_fino && new Date(c.valido_fino) < new Date()) { await admin.from('banca_collegamenti').update({ stato: 'scaduto' }).eq('id', c.id); scaduti.push(c.aspsp_nome); continue; }
          const r = await sincronizzaCollegamento(c, token); nuovi += r.nuovi; aggiornati += r.aggiornati;
        }
        return json({ ok: true, nuovi, aggiornati, collegamenti: cs.length, scaduti });
      }
      case 'scollega': {
        const { data: c } = await admin.from('banca_collegamenti').select('*').eq('id', p.id).eq('utente_id', uid).maybeSingle();
        if (!c) throw new Errore('Collegamento non trovato', 404);
        try { await eb(await tokenUtente(uid), 'DELETE', `/sessions/${encodeURIComponent(c.session_id)}`); } catch { /* già chiusa */ }
        await admin.from('banca_collegamenti').delete().eq('id', c.id);
        return json({ ok: true });
      }
      default: throw new Errore('Azione sconosciuta');
    }
  } catch (e) {
    const st = e instanceof Errore ? e.st : 500;
    return json({ ok: false, errore: (e as Error).message || String(e) }, st);
  }
});
