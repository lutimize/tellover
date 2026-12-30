// Finds numbers in typed or dictated text and says what kind each one is:
// bp (92/54), time (21:00, 9 pm, in 2 hours), interval (every 30 minutes),
// limit (below 90), vague (in the 80s), label (bed 4) or qty (40 mg, 3.1).

const ONES = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

export const toMinutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// "one eighteen" = 118, "ninety two" = 92, "one oh two" = 102, "three point one" = 3.1
function wordsToNumber(words) {
  let n = 0, last = '', decimals = '';
  for (const w of words) {
    if (last === 'point') { decimals += ONES[w]; continue; }
    if (w === 'and') continue;
    if (w === 'point') { last = 'point'; continue; }
    if (w === 'hundred') n *= 100;
    else if (w === 'oh') n *= 100;
    else {
      const v = ONES[w] ?? TENS[w];
      n = last === 'one' && v >= 10 ? n * 100 + v : n + v;
    }
    last = w in TENS ? 'tens' : w in ONES ? (ONES[w] > 0 && ONES[w] < 10 && n < 10 ? 'one' : 'done') : w;
  }
  return decimals ? Number(`${n}.${decimals}`) : n;
}

// Can word b continue the number that ends in word a?
function continues(a, b, sofar) {
  if (sofar.includes('point')) return b in ONES && ONES[b] < 10;
  if (b === 'point') return a !== 'and';
  if (b === 'hundred') return (a in ONES && ONES[a] > 0) || a in TENS;
  if (b === 'and') return a === 'hundred';
  if (b === 'oh') return a in ONES && ONES[a] > 0 && ONES[a] < 10 && sofar.length === 1;
  if (a === 'hundred' || a === 'and') return b in ONES || b in TENS;
  if (a === 'oh') return b in ONES && ONES[b] < 10;
  if (a in TENS) return b in ONES && ONES[b] > 0 && ONES[b] < 10;
  if (a in ONES && ONES[a] > 0 && ONES[a] < 10 && sofar.length === 1) return b in TENS || (b in ONES && ONES[b] >= 10);
  return false;
}

function atoms(text) {
  const out = [];
  for (const m of text.matchAll(/\d+(?:,\d{3})+|\d+(?:\.\d+)?/g)) {
    if (/\b(?:sp?a?o|pao|co|news)$/i.test(text.slice(0, m.index))) continue; // the 2 in SpO2, O2, CO2, NEWS2
    out.push({ n: Number(m[0].replace(/,/g, '')), raw: m[0], start: m.index, end: m.index + m[0].length });
  }
  const words = [...text.matchAll(/[a-z]+/gi)].map((m) => ({ w: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length }));
  const isStart = (w) => w in ONES || w in TENS;
  for (let i = 0; i < words.length; i++) {
    if (!isStart(words[i].w)) continue;
    let j = i;
    while (words[j + 1] && /^[\s-]+$/.test(text.slice(words[j].end, words[j + 1].start))
      && continues(words[j].w, words[j + 1].w, words.slice(i, j + 1).map((x) => x.w))) j++;
    while (['and', 'point', 'oh'].includes(words[j].w)) j--;
    const list = words.slice(i, j + 1).map((x) => x.w);
    out.push({ n: wordsToNumber(list), raw: list.join(' '), word: true, start: words[i].start, end: words[j].end });
    i = j;
  }
  return out.sort((a, b) => a.start - b.start);
}

const DAYPART = /^\s*(?:tonight|in the (?:morning|afternoon|evening)|this (?:morning|afternoon|evening))/i;
const LIMIT = /(below|under|less than|lower than|beneath|above|greater than|higher than|more than|over|exceeds|<|>)\s*$/i;
const LIMIT_KO = /^\s*(?:mmHg|mg\/dL|이|가|\s)*\s*(미만|이하|아래|밑|보다 낮|이상|초과|넘|보다 높)/i;
const ABOVE = /above|greater|higher|more|over|exceeds|>|이상|초과|넘|높/i;

export function findNumbers(text, units, now) {
  const list = atoms(text);
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i], b = list[i + 1];
    const before = text.slice(Math.max(0, a.start - 28), a.start);
    const after = text.slice(a.end, a.end + 28);
    const role = /(?:\bfrom|\bearlier|\bpreviously|\binitially)\s*$/i.test(before) || /^\S{0,8}\s*(?:에서|이었다가|였다가)/.test(after) ? 'past'
      : /(?:\bnow|\bcurrently|\blatest|\bat the moment|현재|지금)(?:\s+(?:is|at|on|it's|down to|up to))?\s*$/i.test(before) ? 'now' : undefined;
    const add = (kind, end, props = {}) => out.push({ kind, start: a.start, end, role, ...props });

    if (/(?:out of|\/)\s*$/i.test(before)) continue; // the 10 in "6 out of 10"

    // 92/54, 92 over 54, 92에 54
    if (b && /^\s*(?:\/|over|에)\s*$/i.test(text.slice(a.end, b.start)) && a.n >= 40 && b.n >= 20 && b.n < a.n) {
      add('bp', b.end, { sys: a.n, dia: b.n }); i++; continue;
    }
    if (/^s\b/.test(after) || /^\s*(?:대|점대)(?=\s|[.,]|입|이|로|까|였|에|예|$)/.test(after)) { add('vague', a.end + 1); continue; }
    if (/^[\s-]*(?:years?\b|yo\b|y\/o|살|세(?![가-힣]*트))/i.test(after)) { add('label', a.end); continue; } // age
    if (/\b(?:bed|room|bay|ward|case|type|stage|day|level|후)\s*$/i.test(before) || /^\s*(?:번|호실|병동|형|일(?:차|입|째|\s|$))/.test(after)) { add('label', a.end); continue; }

    // every 30 minutes, q4h, 30분마다
    let m = after.match(/^[\s-]*(hourly|h(?:ou)?rs?|h\b|min(?:ute)?s?|시간|분)(\s*(?:마다|간격|에 한))?/i);
    if (m && (m[2] || /(?:every|each|\bq)\s*$/i.test(before) || /hourly/i.test(m[1]))) {
      add('interval', a.end + m[0].length, { min: a.n * (/^(h|시간)/i.test(m[1]) ? 60 : 1) }); continue;
    }

    // number + unit
    let unit = null, len = 0;
    for (const [name, u] of Object.entries(units)) {
      const hit = after.match(u.re);
      if (hit && hit[0].length > len) { unit = name; len = hit[0].length; }
    }
    const qty = { n: a.n, end: a.end + len, unit, dim: unit && units[unit].dim, base: unit && (units[unit].convert ? units[unit].convert(a.n) : a.n * units[unit].factor) };

    // clock times
    let t = null, end = a.end;
    m = after.match(/^:([0-5]\d)(?:\s*([ap])\.?m\b\.?)?/i);
    if (m && a.n < 24) {
      t = { h: a.n, m: Number(m[1]), ap: m[2] ?? (a.raw[0] === '0' ? '24' : undefined) }; end += m[0].length; i++;
    } else if ((m = after.match(/^\s*(?:(thirty|fifteen|forty.five)\s*)?([ap])\.?\s?m\b\.?/i)) && a.n >= 1 && a.n <= 12 && Number.isInteger(a.n)) {
      t = { h: a.n, m: { thirty: 30, fifteen: 15 }[m[1]?.toLowerCase()] ?? (m[1] ? 45 : 0), ap: m[2] }; end += m[0].length;
    } else if ((m = after.match(/^\s*시(?!간)\s*(?:(\d{1,2})\s*분|(반))?/)) && a.n <= 24) {
      const ap = /(오전|새벽|아침)\s*$/.test(before) ? 'a' : /(오후|저녁|밤|낮)\s*$/.test(before) ? 'p' : undefined;
      t = { h: a.n, m: m[2] ? 30 : Number(m[1] || 0), ap }; end += m[0].length; if (m[1]) i++;
    } else if ((m = after.match(/^\s*o'?clock/i)) && a.n <= 12) {
      t = { h: a.n, m: 0 }; end += m[0].length;
    } else if (Number.isInteger(a.n) && a.n % 100 < 60 && a.n < 2400 && (/^0\d{3}$/.test(a.raw)
      || (a.n >= 100 && (/^\s*(?:hours|hrs|h)\b/i.test(after) || (a.raw.length === 4 && /(?:at|by|due|since|until|around)\s*$/i.test(before)))))) {
      t = { h: Math.floor(a.n / 100), m: a.n % 100, ap: a.n >= 1300 || a.raw[0] === '0' ? '24' : undefined };
    } else if (!unit && Number.isInteger(a.n) && a.n >= 1 && a.n <= 12 && (/\b(?:at|by|until|till|due)\s*$/i.test(before) || DAYPART.test(after))) {
      // "at 9", "by 8", "8 tonight": a bare small number here is a clock time
      t = { h: a.n, m: 0 };
    }
    if (t) {
      const part = text.slice(end).match(DAYPART);
      if (part) t.ap ??= /morning/i.test(part[0]) ? 'a' : 'p';
      const h = t.ap?.toLowerCase() === 'p' && t.h < 12 ? t.h + 12 : t.ap?.toLowerCase() === 'a' && t.h === 12 ? 0 : t.h;
      add('time', end, { min: (h * 60 + t.m) % 1440, ambiguous: !t.ap && t.h >= 1 && t.h <= 12, n: a.n, bare: end === a.end }); continue;
    }
    // in 2 hours, 2시간 뒤 -> counted from the handover time
    m = after.match(/^\s*(hours?|h|min(?:ute)?s?)\b/i);
    if (m && /\bin\s*(?:about\s*)?$/i.test(before) && !/^\s*(?:h|m)\w*\s*(?:of|a)\b/i.test(after)) {
      add('time', a.end + m[0].length, { min: (now + a.n * (/^h/i.test(m[1]) ? 60 : 1)) % 1440 }); continue;
    }
    m = after.match(/^\s*(시간|분)\s*(?:뒤|후)/);
    if (m) { add('time', a.end + m[0].length, { min: (now + a.n * (m[1] === '분' ? 1 : 60)) % 1440 }); continue; }

    const lim = before.match(LIMIT) || text.slice(qty.end).match(LIMIT_KO);
    if (lim) { add('limit', qty.end, { n: a.n, dir: ABOVE.test(lim[1]) ? 'above' : 'below' }); continue; }
    if (a.word && a.n === 1 && !unit) continue; // "the old one"
    add('qty', qty.end, qty);
  }
  for (const m of text.matchAll(/\b(?:every half (?:an )?hour|half.hourly)\b|\b(?:every hour|hourly)\b|매시간|1시간마다/gi)) {
    if (!out.some((v) => v.start < m.index + m[0].length && m.index < v.end)) out.push({ kind: 'interval', start: m.index, end: m.index + m[0].length, min: /half/i.test(m[0]) ? 30 : 60 });
  }
  // half a litre, a litre and a half
  for (const m of text.matchAll(/\bhalf a (lit(?:er|re)|gram)\b|\b(?:a|one) (lit(?:er|re)|gram) and a half\b/gi)) {
    const n = m[1] ? 0.5 : 1.5, unit = /^l/i.test(m[1] || m[2]) ? 'L' : 'g';
    out.push({ kind: 'qty', start: m.index, end: m.index + m[0].length, n, unit, dim: units[unit].dim, base: n * units[unit].factor });
  }
  // half past four, ten to six (but not "pain went from ten to six")
  for (const m of text.matchAll(/(?<!from )\b(half|quarter|five|ten|twenty) (past|to) (\w+)/gi)) {
    const h = ONES[m[3].toLowerCase()] ?? Number(m[3]);
    if (!(h >= 1 && h <= 12)) continue;
    const min = h * 60 + ({ half: 30, quarter: 15 }[m[1].toLowerCase()] ?? ONES[m[1].toLowerCase()] ?? 20) * (m[2].toLowerCase() === 'past' ? 1 : -1);
    const end = m.index + m[0].length;
    for (let i = out.length - 1; i >= 0; i--) if (out[i].start < end && m.index < out[i].end) out.splice(i, 1);
    out.push({ kind: 'time', start: m.index, end, min, ambiguous: true });
  }
  for (const m of text.matchAll(/\bin (half )?an hour\b/gi)) {
    out.push({ kind: 'time', start: m.index, end: m.index + m[0].length, min: (now + (m[1] ? 30 : 60)) % 1440 });
  }
  for (const m of text.matchAll(/\b(noon|midday|midnight)\b|정오|자정/gi)) {
    out.push({ kind: 'time', start: m.index, end: m.index + m[0].length, min: /mid ?night|자정/i.test(m[0]) ? 0 : 720 });
  }
  return out;
}
