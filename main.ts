import fs from 'node:fs';
const I = process.env.MAKEFUN_INPUT_DIR || '/input', O = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const nm = fs.readdirSync(I)[0], buf = fs.readFileSync(I + '/' + nm), n = buf.length;
const b = new Uint8Array(buf.buffer, buf.byteOffset, n), PW = [];
for (let i = 0; i <= 10; i++) PW.push(32 ** i);
const dec = (v, l) => { const a = []; for (; l--;) { a.unshift(v % 32 + 96); v = Math.floor(v / 32); }
 return String.fromCharCode(...a); };
// top entry [lex, lex2, count, word, code, len, key2]: lex = left-aligned
// base-32 code (numeric order = lexicographic order); code+key2 is the exact
// identity key up to 16 letters, longer words counted in a Map by full text
const wordOf = (e) => e[3] || dec(e[4], Math.min(e[5], 10)) + (e[5] > 10 ? dec(Math.floor(e[6] / 32), e[5] - 10) : '');
const cmp = (a, c) => !a[3] && !c[3] ? (Math.sign(a[0] - c[0]) || Math.sign(a[1] - c[1]))
 : (wordOf(a) < wordOf(c) ? -1 : wordOf(a) > wordOf(c) ? 1 : 0);
const top = [];
const consider = (e) => { if (top.length === 10 && (e[2] < top[9][2] || (e[2] === top[9][2] && cmp(e, top[9]) > 0))) return;
 top.push(e); top.sort((a, c) => c[2] - a[2] || cmp(a, c)); if (top.length > 10) top.pop(); };
// sample 16 KiB: long-word text is faster through native split + Map
let sw = 0, sl = 0, sn = 0; const se = Math.min(n, 16384);
for (let i = 0; i <= se; i++) { const c = i < se ? b[i] : 32;
 if (c >= 97 && c <= 122) { sn++; sl++; } else if (sn) { sw++; sn = 0; } }
if (sw && sl / sw >= 18) {
 const m = new Map();
 for (const w of buf.toString('latin1').split(/[^a-z]+/)) if (w) m.set(w, (m.get(w) || 0) + 1);
 for (const [w, c] of m) if (top.length < 10 || c >= top[9][2]) consider([0, 0, c, w, 0, 0, 0]);
} else {
 let cap = 1024; while (cap < n / 32) cap *= 2;
 let mask = cap - 1, sh = 32 - Math.log2(cap), nd = 0, ndd = 0;
 let keys = new Float64Array(cap * 2), cnts = new Int32Array(cap), dist = new Int32Array(cap);
 const dir = new Int32Array(32768), ddist = new Int32Array(32768), long = new Map();
 const hash = (v, k2) => (Math.imul(v | 0, 2654435761) ^ k2) >>> sh;
 const grow = () => { const ok = keys, oc = cnts, od = dist, ond = nd;
  cap *= 2; mask = cap - 1; sh--; nd = 0;
  keys = new Float64Array(cap * 2); cnts = new Int32Array(cap); dist = new Int32Array(cap);
  for (let d = 0; d < ond; d++) { const oh = od[d], v = ok[oh * 2], k2 = ok[oh * 2 + 1];
   let h = hash(v, k2); while (keys[h * 2]) h = (h + 1) & mask;
   keys[h * 2] = v; keys[h * 2 + 1] = k2; cnts[h] = oc[oh]; dist[nd++] = h; } };
 let i = 0;
 while (i < n) {
  let c = b[i]; if (c < 97 || c > 122) { i++; continue; }
  const s = i; let v = 0, v2 = 0, len = 0;
  while (i < n && len < 10) { c = b[i]; if (c < 97 || c > 122) break; v = v * 32 + c - 96; len++; i++; }
  if (len === 10) while (i < n) { c = b[i]; if (c < 97 || c > 122) break;
   if (len < 16) v2 = v2 * 32 + c - 96; len++; i++; }
  if (len <= 3) { if (!dir[v]) ddist[ndd++] = v; dir[v]++; }
  else if (len <= 16) { const k2 = v2 * 32 + len; let h = hash(v, k2);
   while (true) { const k = keys[h * 2];
    if (!k) { keys[h * 2] = v; keys[h * 2 + 1] = k2; cnts[h] = 1;
     dist[nd++] = h; if (nd > cap * 0.7) grow(); break; }
    if (k === v && keys[h * 2 + 1] === k2) { cnts[h]++; break; }
    h = (h + 1) & mask; } }
  else { const w = buf.toString('latin1', s, i); long.set(w, (long.get(w) || 0) + 1); }
 }
 for (let d = 0; d < ndd; d++) { const v = ddist[d], len = PW.findIndex((p) => v < p);
  if (top.length < 10 || dir[v] >= top[9][2]) consider([v * PW[10 - len], 0, dir[v], null, v, len, 0]); }
 for (let d = 0; d < nd; d++) { const h = dist[d];
  if (top.length === 10 && cnts[h] < top[9][2]) continue;
  const v = keys[h * 2], k2 = keys[h * 2 + 1], len = k2 % 32;
  consider([v * PW[10 - Math.min(len, 10)], len > 10 ? Math.floor(k2 / 32) * PW[16 - len] : 0,
   cnts[h], null, v, len, k2]); }
 for (const [w, c] of long) if (top.length < 10 || c >= top[9][2]) consider([0, 0, c, w, 0, 0, 0]);
}
fs.writeFileSync(O + '/' + nm.replace(/\.in$/, '.out'),
 top.map((e) => wordOf(e) + ' ' + e[2]).join('\n') + (top.length ? '\n' : ''));
