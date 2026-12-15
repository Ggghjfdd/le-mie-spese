/* ---------- Lettura file: .xls (BIFF8), .xlsx, HTML, CSV ---------- */
const Parser = (() => {
  const END = 0xFFFFFFFA;

  function cfbStream(buf, names) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0xE011CFD0) throw new Error('Il file non è un .xls valido.');
    const ss = 1 << dv.getUint16(0x1E, true);
    const mss = 1 << dv.getUint16(0x20, true);
    const nFat = dv.getUint32(0x2C, true);
    const dirStart = dv.getUint32(0x30, true);
    const cutoff = dv.getUint32(0x38, true);
    const mfStart = dv.getUint32(0x3C, true);
    const difStart = dv.getUint32(0x44, true);
    const nDif = dv.getUint32(0x48, true);
    const off = (s) => (s + 1) * ss;
    const fatSecs = [];
    for (let i = 0; i < 109 && fatSecs.length < nFat; i++) {
      const s = dv.getUint32(0x4C + i * 4, true);
      if (s < END) fatSecs.push(s);
    }
    let d = difStart;
    for (let k = 0; k < nDif && d < END; k++) {
      const per = ss / 4 - 1;
      for (let i = 0; i < per && fatSecs.length < nFat; i++) {
        const s = dv.getUint32(off(d) + i * 4, true);
        if (s < END) fatSecs.push(s);
      }
      d = dv.getUint32(off(d) + per * 4, true);
    }
    const fat = [];
    for (const s of fatSecs) for (let i = 0; i < ss / 4; i++) fat.push(dv.getUint32(off(s) + i * 4, true));
    const chain = (s, f) => {
      const r = []; const seen = new Set();
      while (s < END && !seen.has(s) && s < f.length) { seen.add(s); r.push(s); s = f[s]; }
      return r;
    };
    const readChain = (s, size) => {
      const c = chain(s, fat);
      const out = new Uint8Array(c.length * ss);
      c.forEach((x, i) => out.set(u8.subarray(off(x), off(x) + ss), i * ss));
      return size == null ? out : out.subarray(0, size);
    };
    const dir = readChain(dirStart);
    const ents = [];
    for (let p = 0; p + 128 <= dir.length; p += 128) {
      const nl = dir[p + 0x40] | (dir[p + 0x41] << 8);
      let name = '';
      for (let i = 0; i < Math.max(0, nl / 2 - 1); i++) name += String.fromCharCode(dir[p + i * 2] | (dir[p + i * 2 + 1] << 8));
      const dd = new DataView(dir.buffer, dir.byteOffset + p, 128);
      ents.push({name, type: dir[p + 0x42], start: dd.getUint32(0x74, true), size: dd.getUint32(0x78, true)});
    }
    const root = ents.find((e) => e.type === 5);
    const e = ents.find((x) => names.includes(x.name));
    if (!e) throw new Error('Nel file non c\'è un foglio di calcolo.');
    if (e.size >= cutoff) return readChain(e.start, e.size);
    const ministream = readChain(root.start);
    const mfb = readChain(mfStart);
    const mdv = new DataView(mfb.buffer, mfb.byteOffset, mfb.byteLength);
    const mfat = [];
    for (let i = 0; i < mfb.length / 4; i++) mfat.push(mdv.getUint32(i * 4, true));
    const c = chain(e.start, mfat);
    const out = new Uint8Array(c.length * mss);
    c.forEach((x, i) => out.set(ministream.subarray(x * mss, x * mss + mss), i * mss));
    return out.subarray(0, e.size);
  }

  function reader(segs) {
    let s = 0, p = 0;
    const R = {
      byte() { while (s < segs.length && p >= segs[s].length) { s++; p = 0; } if (s >= segs.length) throw new Error('eof'); return segs[s][p++]; },
      u16() { return R.byte() | (R.byte() << 8); },
      u32() { return (R.u16() | (R.u16() << 16)) >>> 0; },
      skip(n) {
        while (n > 0) {
          if (s >= segs.length) return;
          if (p >= segs[s].length) { s++; p = 0; continue; }
          const k = Math.min(n, segs[s].length - p); p += k; n -= k;
        }
      },
      chars(cch, hi) {
        let out = '';
        while (cch > 0) {
          if (s >= segs.length) throw new Error('eof');
          if (p >= segs[s].length) { s++; p = 0; if (s >= segs.length) throw new Error('eof'); hi = segs[s][p++] & 1; continue; }
          const seg = segs[s];
          const avail = seg.length - p;
          const k = Math.min(cch, hi ? Math.floor(avail / 2) : avail);
          if (k === 0) { p = seg.length; continue; }
          for (let i = 0; i < k; i++) {
            out += String.fromCharCode(hi ? seg[p] | (seg[p + 1] << 8) : seg[p]);
            p += hi ? 2 : 1;
          }
          cch -= k;
        }
        return out;
      },
    };
    return R;
  }
  function readStr(R) {
    const cch = R.u16(); const f = R.byte();
    let runs = 0, ext = 0;
    if (f & 8) runs = R.u16();
    if (f & 4) ext = R.u32();
    const s = R.chars(cch, f & 1);
    R.skip(runs * 4 + ext);
    return s;
  }
  function rk(v) {
    let n;
    if (v & 2) n = v >> 2;
    else { const b = new DataView(new ArrayBuffer(8)); b.setUint32(4, (v & 0xFFFFFFFC) >>> 0, true); n = b.getFloat64(0, true); }
    return v & 1 ? n / 100 : n;
  }

  function parseXls(buf) {
    const wb = cfbStream(buf, ['Workbook', 'Book', 'WORKBOOK']);
    const dv = new DataView(wb.buffer, wb.byteOffset, wb.byteLength);
    const recs = [];
    for (let p = 0; p + 4 <= wb.length;) {
      const t = dv.getUint16(p, true), l = dv.getUint16(p + 2, true);
      recs.push({t, o: p + 4, l}); p += 4 + l;
    }
    let sst = []; const sheets = [];
    for (let i = 0; i < recs.length; i++) {
      const r = recs[i];
      if (r.t === 0x00FC) {
        const segs = [wb.subarray(r.o, r.o + r.l)];
        for (let j = i + 1; j < recs.length && recs[j].t === 0x003C; j++) segs.push(wb.subarray(recs[j].o, recs[j].o + recs[j].l));
        const R = reader(segs); R.u32(); const n = R.u32();
        for (let k = 0; k < n; k++) { try { sst.push(readStr(R)); } catch (e) { break; } }
      } else if (r.t === 0x0085) {
        sheets.push({pos: dv.getUint32(r.o, true), hidden: wb[r.o + 4], type: wb[r.o + 5]});
      } else if (r.t === 0x000A) break;
    }
    const u16 = (o) => dv.getUint16(o, true);
    const readSheet = (sh) => {
      let k = recs.findIndex((r) => r.o - 4 === sh.pos);
      if (k < 0) return [];
      const cells = [];
      const set = (row, col, v) => { (cells[row] || (cells[row] = []))[col] = v; };
      let pending = null;
      for (k = k + 1; k < recs.length; k++) {
        const r = recs[k], o = r.o, t = r.t;
        if (t === 0x000A) break;
        if (t === 0x00FD) set(u16(o), u16(o + 2), sst[dv.getUint32(o + 6, true)]);
        else if (t === 0x0203) set(u16(o), u16(o + 2), dv.getFloat64(o + 6, true));
        else if (t === 0x027E) set(u16(o), u16(o + 2), rk(dv.getUint32(o + 6, true)));
        else if (t === 0x00BD) {
          const row = u16(o), c1 = u16(o + 2), n = Math.floor((r.l - 6) / 6);
          for (let q = 0; q < n; q++) set(row, c1 + q, rk(dv.getUint32(o + 4 + q * 6 + 2, true)));
        } else if (t === 0x0204) set(u16(o), u16(o + 2), readStr(reader([wb.subarray(o + 6, o + r.l)])));
        else if (t === 0x0006) {
          const row = u16(o), col = u16(o + 2);
          if (u16(o + 12) === 0xFFFF) { const ty = wb[o + 6]; if (ty === 0) pending = [row, col]; else if (ty === 1) set(row, col, !!wb[o + 8]); }
          else set(row, col, dv.getFloat64(o + 6, true));
        } else if (t === 0x0207 && pending) { set(pending[0], pending[1], readStr(reader([wb.subarray(o, o + r.l)]))); pending = null; }
      }
      return Array.from(cells, (row) => (row ? Array.from(row, (v) => (v === undefined ? null : v)) : []));
    };
    const visible = sheets.filter((s) => s.type === 0 && s.hidden === 0);
    const list = visible.length ? visible : sheets;
    return list.map(readSheet);
  }

  async function inflate(data) {
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([data]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function unzip(buf) {
    const u8 = new Uint8Array(buf); const dv = new DataView(buf);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Il file .xlsx sembra danneggiato.');
    const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const files = {};
    for (let i = 0; i < n; i++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      const lho = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = {method, csize, lho};
      p += 46 + nl + xl + cl;
    }
    return async (name) => {
      const f = files[name]; if (!f) return null;
      const start = f.lho + 30 + dv.getUint16(f.lho + 26, true) + dv.getUint16(f.lho + 28, true);
      const raw = u8.subarray(start, start + f.csize);
      const data = f.method === 0 ? raw : await inflate(raw);
      return new TextDecoder().decode(data);
    };
  }
  async function parseXlsx(buf) {
    const get = await unzip(buf);
    const xml = (t) => new DOMParser().parseFromString(t, 'application/xml');
    const ssT = await get('xl/sharedStrings.xml');
    const ss = ssT ? [...xml(ssT).getElementsByTagName('si')].map((si) => [...si.getElementsByTagName('t')].map((t) => t.textContent).join('')) : [];
    const out = [];
    for (let i = 1; i < 30; i++) {
      const t = await get(`xl/worksheets/sheet${i}.xml`);
      if (!t) break;
      const rows = [];
      for (const c of xml(t).getElementsByTagName('c')) {
        const ref = c.getAttribute('r') || ''; const m = /^([A-Z]+)(\d+)$/.exec(ref); if (!m) continue;
        let col = 0; for (const ch of m[1]) col = col * 26 + ch.charCodeAt(0) - 64;
        const row = +m[2] - 1; col -= 1;
        const ty = c.getAttribute('t'); const v = c.getElementsByTagName('v')[0];
        let val = null;
        if (ty === 's') val = v ? ss[+v.textContent] : null;
        else if (ty === 'inlineStr') val = [...c.getElementsByTagName('t')].map((x) => x.textContent).join('');
        else if (ty === 'str') val = v ? v.textContent : null;
        else if (v) val = Number(v.textContent);
        (rows[row] || (rows[row] = []))[col] = val;
      }
      out.push(Array.from(rows, (r) => (r ? Array.from(r, (x) => (x === undefined ? null : x)) : [])));
    }
    return out;
  }
  function parseHtml(text) {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    return [...doc.querySelectorAll('table')].map((tb) => [...tb.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('td,th')].map((c) => c.textContent.trim())));
  }
  function parseCsv(text) {
    const first = text.split(/\r?\n/).find((l) => l.trim()) || '';
    const sep = [';', ',', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return [rows];
  }
  function decodeText(buf) {
    let t = new TextDecoder('utf-8').decode(buf);
    if (t.includes('�')) t = new TextDecoder('windows-1252').decode(buf);
    return t.replace(/^﻿/, '');
  }

  /* Ritorna un elenco di fogli, ognuno una tabella di righe */
  async function parseAny(buf) {
    const u8 = new Uint8Array(buf);
    if (u8[0] === 0xD0 && u8[1] === 0xCF && u8[2] === 0x11 && u8[3] === 0xE0) return parseXls(buf);
    if (u8[0] === 0x50 && u8[1] === 0x4B) return parseXlsx(buf);
    const text = decodeText(buf);
    if (/^\s*</.test(text)) return parseHtml(text);
    return parseCsv(text);
  }

  /* ---------- Da tabella a movimenti ---------- */
  const MESI = {gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
    gen: 1, feb: 2, mar: 3, apr: 4, mag: 5, giu: 6, lug: 7, ago: 8, set: 9, ott: 10, nov: 11, dic: 12};
  const pad = (n) => String(n).padStart(2, '0');
  function parseDate(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number' && v > 20000 && v < 80000) {
      const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000);
      return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    }
    const s = String(v).trim().toLowerCase();
    let m = /^(\d{1,2})\s+([a-zà]+)\.?\s+(\d{4})/.exec(s);
    if (m && MESI[m[2]]) return `${m[3]}-${pad(MESI[m[2]])}-${pad(+m[1])}`;
    m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/.exec(s);
    if (m) { const y = m[3].length === 2 ? 2000 + +m[3] : +m[3]; return `${y}-${pad(+m[2])}-${pad(+m[1])}`; }
    m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    return null;
  }
  function parseAmount(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') return v;
    let s = String(v).replace(/[€\s"]/g, '').replace(/[−–]/g, '-');
    if (!/\d/.test(s)) return null;
    if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  const norm = (c) => String(c == null ? '' : c).trim().toLowerCase();

  function findTable(rows) {
    for (let i = 0; i < Math.min(rows.length, 80); i++) {
      const h = (rows[i] || []).map(norm);
      const iDate = h.findIndex((c) => /^data( operazione| contabile| valuta)?$/.test(c) || c.startsWith('data op'));
      const iDesc = h.findIndex((c) => /descrizione|esercente|causale|dettagli/.test(c));
      const amountCols = h.map((c, k) => [c, k]).filter(([c]) => /importo/.test(c) && !/valuta|estera|origin/.test(c));
      const iOut = h.findIndex((c) => /uscite|addebit|dare/.test(c));
      const iIn = h.findIndex((c) => /entrate|accredit|avere/.test(c));
      if (iDate >= 0 && iDesc >= 0 && (amountCols.length || iOut >= 0)) {
        const eur = amountCols.find(([c]) => /€|eur/.test(c));
        return {row: i, iDate, iDesc, iAmt: amountCols.length ? (eur || amountCols[0])[1] : -1, iOut, iIn,
          iStato: h.findIndex((c) => /^stato/.test(c))};
      }
    }
    return null;
  }

  function toTransactions(sheets) {
    for (const rows of sheets) {
      const t = findTable(rows);
      if (!t) continue;
      const out = [];
      for (let i = t.row + 1; i < rows.length; i++) {
        const r = rows[i] || [];
        const d = parseDate(r[t.iDate]);
        const desc = String(r[t.iDesc] == null ? '' : r[t.iDesc]).replace(/\s+/g, ' ').trim();
        let amt = t.iAmt >= 0 ? parseAmount(r[t.iAmt]) : null;
        if (amt == null && t.iOut >= 0) {
          const o = parseAmount(r[t.iOut]), n = t.iIn >= 0 ? parseAmount(r[t.iIn]) : null;
          if (o != null || n != null) amt = (n || 0) - Math.abs(o || 0);
        }
        if (!d || !desc || amt == null) continue;
        const st = t.iStato >= 0 ? String(r[t.iStato] || '').trim() : '';
        out.push({d, desc, amt: Math.round(amt * 100) / 100, st: st || 'Contabilizzato'});
      }
      if (out.length) return out;
    }
    throw new Error('Non ho trovato la tabella dei movimenti (servono almeno le colonne Data, Descrizione e Importo).');
  }

  return {parseAny, toTransactions, parseDate, parseAmount};
})();
