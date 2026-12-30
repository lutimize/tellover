// The checker. Plain rules, no network, no model.
// 1. findTopics: which chart words were said ("potassium", "right hip", "Foley")
// 2. findValues: which values were said (numbers with units, times, left/right, given/held)
// 3. claimValues: each value goes to the closest chart word that can take that kind of value
// 4. judge: compare with the chart -> right | wrong | missing | unclear
import { TOPICS, UNITS, CHOICES, NEGATORS, STATUS_OK } from './lexicon.js';
import { findNumbers, toMinutes } from './numbers.js';

const MAX_COST = 16; // further away than this, a value belongs to nobody
const WEAK_LINK = 5; // from here on we never say "wrong", only "could not tell"

/* ---------- 1. chart words ---------- */

const compiled = Object.entries(TOPICS).flatMap(([topic, def]) => [
  ...(def.en || []).map((a) => ({ topic, re: new RegExp(`\\b(?:${a})(?:'s|s)?\\b`, 'gi') })),
  ...(def.ko || []).map((a) => ({ topic, re: new RegExp(a, 'g') })),
  ...(def.raw || []).map((a) => ({ topic, re: new RegExp(a, 'gi') })),
  ...(def.none || []).map((a) => ({ topic, re: new RegExp(a, 'gi'), none: true })),
]);

export function findTopics(text) {
  const hits = [];
  for (const { topic, re, none } of compiled) {
    for (const m of text.matchAll(re)) if (m[0]) hits.push({ topic, none, start: m.index, end: m.index + m[0].length });
  }
  return keepLongest(hits).map((h) => ({ ...h, negated: Boolean(h.none) !== isNegated(text, h), claims: [] }));
}

function keepLongest(hits) {
  const kept = [];
  const order = new Map(hits.map((h, i) => [h, i])); // same length: the more specific word is listed later
  for (const h of hits.sort((a, b) => (b.end - b.start) - (a.end - a.start) || order.get(b) - order.get(a))) {
    if (!kept.some((k) => h.start < k.end && k.start < h.end)) kept.push(h);
  }
  return kept.sort((a, b) => a.start - b.start);
}

// English says "no" before the word, Korean after it. Never look past a comma, a stop or "but".
function isNegated(text, { start, end }) {
  const before = text.slice(0, start).split(NEGATORS.stop).at(-1).split(/\s+/).slice(-5).join(' ');
  const after = text.slice(end).split(NEGATORS.stopKo)[0].split(/\s+/).slice(0, 5).join(' ');
  return NEGATORS.en.test(before) || NEGATORS.enAfter.test(after) || NEGATORS.ko.test(after);
}

/* ---------- 2. values ---------- */

export function findValues(text, handover) {
  const values = findNumbers(text, UNITS, toMinutes(handover));
  const words = [];
  for (const [group, options] of Object.entries(CHOICES)) {
    for (const [value, re] of Object.entries(options)) {
      for (const m of text.matchAll(re)) {
        const v = { kind: 'choice', group, value, start: m.index, end: m.index + m[0].length };
        if (group === 'drug' && value === 'given' && isNegated(text, v)) v.value = 'notgiven';
        words.push(v);
      }
    }
  }
  // "14 units, not 18": a value that is denied is not what the student reports
  return [...values, ...keepLongest(words)].filter((v) => !(v.kind !== 'choice' || v.group === 'side')
    || !(NEGATORS.valueBefore.test(text.slice(0, v.start)) || NEGATORS.valueAfter.test(text.slice(v.end)))).sort((a, b) => a.start - b.start);
}

/* ---------- 3. which value belongs to which word ---------- */

function accepts(def, v) {
  if (v.kind === 'time') return true;
  if (v.kind === 'choice') return (def.choices || []).includes(v.group);
  if (v.kind === 'interval') return Boolean(def.interval);
  if (v.kind === 'bp') return Boolean(def.bp);
  if (v.kind === 'limit') return Boolean(def.bp || def.limit);
  if (!def.qty) return false;
  if (v.kind === 'vague') return true;
  if (v.dim) return v.dim in def.qty.dims && (Boolean(def.flag) || plausible(def, v.base * def.qty.dims[v.dim]));
  return plausible(def, v.n);
}

// A bare number is only taken by a word it could belong to: a potassium of 118 does not exist.
const plausible = ({ qty }, n) => [qty.range, qty.fahrenheit].some((r) => r && n >= r[0] && n <= r[1]);

// "her sugar dropped to 58, we gave juice and it's now 126"
const REFERS_BACK = /\b(?:it|that|this)(?:'s| is| was| came| went)?(?: (?:now|back|up|down|at|to))*\s*$/i;

const countWords = (s) => (s.match(/[\p{L}\p{N}/.]+/gu) || []).length;

function cost(text, topic, v, values = []) {
  const after = v.start >= topic.end;
  const between = after ? text.slice(topic.end, v.start) : text.slice(v.end, topic.start).replace(/^\s*of\b/i, '');
  // words that are themselves values ("40 mg", "due") are not distance
  const inside = values.filter((o) => o !== v && o.start >= Math.min(topic.end, v.end) && o.end <= Math.max(topic.start, v.start))
    .reduce((n, o) => n + countWords(text.slice(o.start, o.end)), 0);
  const steps = Math.max(0, countWords(between) - inside);
  const newSentence = /[;!?\n]|[.](?!\d)/.test(between.replace(/\b([ap])\.m\./gi, '$1m'));
  if (!after && newSentence) return Infinity; // a word never reaches back into the sentence before it
  // "he's had both his doses of Lasix", "pressure has come down through the shift to 92/54": hard to misplace
  const words = v.kind === 'bp' || (v.kind === 'choice' && v.group !== 'side') ? steps / 2 : steps;
  const sum = words + 2 * (between.match(/,/g) || []).length + (/\b(?:and|but|then)\b|그리고/i.test(between) ? 1 : 0)
    + (/[가-힣](?:고|며|(?<!에)서|만|데)\s/.test(between) ? 2 : 0) // Korean ends a clause with the verb
    + (newSentence ? 8 : 0) + (after || steps === 0 ? 0 : v.kind === 'qty' && !v.unit ? 4 : 1.5);
  return after && REFERS_BACK.test(between) ? sum / 2 : sum;
}

// "pain is at 6": looks like a clock time, but next to a 0-10 scale it is a score
function scoreNotTime(text, topics, v) {
  if (v.kind !== 'time' || !v.bare) return v;
  const t = topics.find((x) => TOPICS[x.topic].small && v.start > x.end && cost(text, x, v) <= 2);
  return t && !t.claims.length ? Object.assign(v, { kind: 'qty' }) : v;
}

function claimValues(text, topics, values, timesOf) {
  for (const v of values) {
    scoreNotTime(text, topics, v);
    // "resps 118": an impossible reading stays with its word, it must not be handed to the word before it
    if (v.kind === 'qty' && !v.unit && topics.some((t) => TOPICS[t.topic].qty && !plausible(TOPICS[t.topic], v.n)
      && t.end <= v.start && /^\s*(?:(?:is|was|of|at)\s+)?$/i.test(text.slice(t.end, v.start)))) continue;
    const options = topics.filter((t) => accepts(TOPICS[t.topic], v)).map((t) => {
      let c = cost(text, t, v, values);
      // "oxycodone 5 mg for pain at 16:10": in one breath, a time may skip back to the word it fits
      const between = v.start > t.end ? text.slice(t.end, v.start) : text.slice(v.end, t.start);
      if (v.kind === 'time' && !/[,.;\n]/.test(between) && timesOf(t.topic).some((x) => sameTime(x, v))) c -= 4;
      if (v.kind === 'time' && !timesOf(t.topic).length) c += 3; // this word needs no time, leave it for one that does
      return { t, c };
    }).filter((o) => o.c <= MAX_COST).sort((a, b) => a.c - b.c || a.t.start - b.t.start);
    if (options[0]) { options[0].t.claims.push({ ...v, cost: Math.max(0, options[0].c) }); v.claimed = true; }
  }
}

/* ---------- 4. compare with the chart ---------- */

const sameTime = (chart, v) => {
  const c = toMinutes(chart);
  return c === v.min || (v.ambiguous && c % 720 === v.min % 720);
};

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

function compareQty(slot, def, v) {
  if (v.kind === 'vague') return 'vague';
  if (v.kind === 'bp' || slot.kind === 'bp') {
    const [sys, dia] = String(slot.value).split('/').map(Number);
    return v.kind === 'bp' ? (v.sys === sys && v.dia === dia ? 'match' : 'conflict') : (v.n === sys ? 'match' : 'conflict');
  }
  if (!v.dim && def.qty.fahrenheit && v.n > 60) v = { ...v, dim: 'temp', base: UNITS['°F'].convert(v.n) };
  const scale = v.dim ? def.qty.dims[v.dim] : null;
  const want = slot.unit ? slot.value * UNITS[slot.unit].factor * (def.qty.dims[UNITS[slot.unit].dim] ?? 1) : slot.value;
  const said = v.dim ? v.base * scale : v.n;
  const chart = v.dim ? want : slot.value;
  if (v.dim && slot.unit && UNITS[slot.unit].dim !== v.dim && def.flag === 'drug') return 'conflict'; // 5 mL is not 5 mg
  if (near(said, chart, v.dim === 'temp' ? 0.06 : 1e-6)) return 'match';
  if (Number.isInteger(v.n) && !Number.isInteger(slot.value) && Math.abs(said - chart) <= 0.5) return 'rounded';
  return 'conflict';
}

function compare(slot, def, v) {
  if (slot.kind === 'time') return sameTime(slot.value, v) ? 'match' : 'conflict';
  if (slot.kind === 'interval') return v.min === slot.value ? 'match' : 'conflict';
  if (slot.kind === 'limit') return v.n === slot.value && v.dir === slot.dir ? 'match' : 'conflict';
  if (slot.kind === 'choice') return (STATUS_OK[slot.value] || [slot.value]).includes(v.value) ? 'match' : 'conflict';
  return compareQty(slot, def, v);
}

const fits = (slot, v) => (slot.kind === 'qty' || slot.kind === 'bp' ? ['qty', 'bp', 'vague'].includes(v.kind)
  : slot.kind === v.kind && (slot.kind !== 'choice' || slot.group === v.group));

const isNumber = (slot) => slot.kind === 'qty' || slot.kind === 'bp';
const gapTo = (slot, v) => Math.abs(parseFloat(slot.value) - (v.sys ?? v.n));

// "left, sorry, right hip": what came before the correction no longer counts
const afterCorrection = (text, claims) => claims.filter((v) => !claims.some((w) => w.start > v.end
  && NEGATORS.correction.test(text.slice(v.end, w.start))));

// "the 9 am dose was given, the 5 pm one was held": only the status next to the dose we ask about counts
function sameDose(text, slot, slots, claims) {
  const status = claims.filter((v) => fits(slot, v));
  const time = slots.find((s) => s.kind === 'time');
  if (slot.group !== 'drug' || !time || new Set(status.map((v) => v.value)).size < 2) return status;
  const clause = (v) => text.slice(0, v.start).split(/[,.;]\s|\b(?:and|but|then)\b|[고만데]\s/).length;
  const at = claims.find((v) => v.kind === 'time' && sameTime(time.value, v));
  const here = at ? status.filter((v) => clause(v) === clause(at)) : [];
  return here.length ? here : status;
}

function judgeSlot(text, slot, def, claims, siblings, slots) {
  const mine = afterCorrection(text, sameDose(text, slot, slots, claims));
  const seen = mine.map((v) => {
    let r = compare(slot, def, v);
    const pastHit = (slot.past || []).find((p) => compare({ ...slot, value: p.value }, def, v) === 'match');
    if (r === 'match' && v.role === 'past' && slot.past?.length && !pastHit) r = 'conflict'; // "from 92 to 118" backwards
    if (r === 'conflict' && pastHit) r = v.role === 'now' ? 'stale' : 'history';
    if (r !== 'match' && siblings.some((s) => fits(s, v) && [s, ...(s.past || []).map((p) => ({ ...s, value: p.value }))].some((x) => compare(x, def, v) === 'match'))) r = 'other';
    // a wrong number next to two facts about the same thing counts against the nearer one only
    if (r === 'conflict' && isNumber(slot) && siblings.some((s) => isNumber(s) && gapTo(s, v) < gapTo(slot, v))) r = 'other';
    return { r, v, past: pastHit };
  });
  const has = (r) => seen.find((s) => s.r === r);
  if (has('stale')) return { r: 'stale', ...has('stale') };
  const clash = has('conflict');
  if (has('match')) {
    if (clash && (isNumber(slot) || slot.group === 'side')) return { ...clash, r: 'both', other: has('match').v };
    return { ...has('match'), history: has('history')?.v };
  }
  if (clash) return clash;
  if (has('history')) return { ...has('history'), r: 'stale' };
  return has('rounded') || has('vague') || { r: 'none' };
}

function judgeFact(text, fact, kase, topics) {
  const def = TOPICS[fact.topic];
  const slots = fact.slots || [];
  const siblings = kase.facts.filter((f) => f !== fact && f.topic === fact.topic && !f.near).flatMap((f) => f.slots || []);
  let mentions = topics.filter((t) => t.topic === fact.topic);
  // "let the doctor know if she goes under 70": the limit is said without naming the reading
  if (slots.some((s) => s.kind === 'limit')) mentions = mentions.concat(topics.filter((t) => t.topic === 'escalate' && t.claims.some((v) => v.kind === 'limit')));
  if (fact.near) mentions = mentions.filter((m) => topics.some((t) => fact.near.includes(t.topic) && sentenceGap(text, m, t) <= 1));
  const out = (status, reason, extra = {}) => ({ id: fact.id, status, reason, spans: mentions.map((m) => [m.start, m.end]), ...extra });

  // the opposite was said with another word: "no known allergies", "she can eat and drink"
  const denial = fact.deniedBy && topics.find((t) => t.topic === fact.deniedBy.topic && t.negated === fact.deniedBy.negated);
  if (denial && !mentions.some((m) => !m.negated)) return out('wrong', 'opposite', { said: text.slice(denial.start, denial.end), spans: [[denial.start, denial.end]] });
  if (!mentions.length) return out('missing', 'notsaid');

  if ('present' in fact) {
    const agree = mentions.filter((m) => m.negated !== fact.present);
    if (!agree.length) return out('wrong', 'opposite', { said: around(text, mentions[0]) });
    mentions = agree;
  }

  const claims = mentions.flatMap((m) => m.claims);
  const dontCall = slots.some((s) => s.kind === 'limit') && topics.find((t) => t.topic === 'escalate' && NEGATORS.dontCall.test(text.slice(0, t.start))
    && mentions.some((m) => sentenceGap(text, m, t) === 0));
  if (dontCall) return out('wrong', 'opposite', { said: around(text, dontCall) });
  const results = slots.map((slot) => ({ slot, ...judgeSlot(text, slot, def, claims, siblings, slots) }));
  const spans = [...mentions.map((m) => [m.start, m.end]), ...results.flatMap((x) => [x.v, x.history]).filter(Boolean).map((v) => [v.start, v.end])];
  const said = (x) => text.slice(x.v.start, x.v.end);
  const done = (status, reason, extra) => out(status, reason, { spans, ...extra });

  const stale = results.find((x) => x.r === 'stale');
  if (stale) return done(stale.v.cost >= WEAK_LINK ? 'unclear' : 'wrong', 'stale', { said: said(stale), slot: stale.slot, past: stale.past });
  const both = results.find((x) => x.r === 'both');
  if (both) return done('unclear', 'both', { said: said(both), slot: both.slot, also: text.slice(both.other.start, both.other.end) });
  const needed = results.filter((x) => !x.slot.optional);
  const empty = needed.find((x) => x.r === 'none' || x.r === 'other');
  // a wrong time only counts once we know the sentence was about this fact at all
  const bad = results.find((x) => x.r === 'conflict' && (!x.slot.optional || x.slot.kind === 'choice' || !empty));
  if (bad) return done(bad.v.cost >= WEAK_LINK ? 'unclear' : 'wrong', bad.v.cost >= WEAK_LINK ? 'weak' : 'conflict', { said: said(bad), slot: bad.slot });
  const fuzzy = results.find((x) => x.r === 'rounded' || x.r === 'vague');
  if (fuzzy) return done('unclear', fuzzy.r, { said: said(fuzzy), slot: fuzzy.slot });
  if (empty) {
    // the word was only used for its sibling ("call if systolic drops below 90" does not report the pressure)
    const usedElsewhere = needed.every((x) => x === empty || x.r === 'none') && siblings.some((s) => claims.some((v) => fits(s, v)));
    const noPlan = empty.slot.kind === 'limit' && !topics.some((t) => t.topic === 'escalate');
    return usedElsewhere || noPlan ? out('missing', 'notsaid', { spans: [] }) : done('unclear', 'novalue', { slot: empty.slot });
  }
  const skipped = results.find((x) => x.r === 'none');
  const trend = fact.trend && !results.some((x) => x.history) && !NEGATORS.trend.test(text);
  return done('right', skipped ? 'addslot' : trend ? 'addtrend' : 'ok', { slot: skipped?.slot || slots[0] });
}

function sentenceGap(text, a, b) {
  const [x, y] = a.start < b.start ? [a.end, b.start] : [b.end, a.start];
  return (text.slice(x, y).match(/[;!?\n]|[.](?!\d)/g) || []).length;
}

const around = (text, m) => text.slice(Math.max(0, text.slice(0, m.start).trimEnd().lastIndexOf(' ', m.start - 5)), m.end).trim();

/* ---------- public ---------- */

export function check(text, kase) {
  const topics = findTopics(text);
  const values = findValues(text, kase.handover);
  const timesOf = (topic) => kase.facts.filter((f) => f.topic === topic).flatMap((f) => (f.slots || []).filter((s) => s.kind === 'time').map((s) => s.value));
  claimValues(text, topics, values, timesOf);

  const facts = kase.facts.map((f) => ({ ...judgeFact(text, f, kase, topics), level: f.level }))
    .filter((r) => r.level !== 'extra' || r.status !== 'missing');

  // drugs, conditions and body parts that this chart does not contain
  const known = new Set([...kase.facts.flatMap((f) => [f.topic, ...(f.near || []), f.deniedBy?.topic]), ...(kase.alsoOnChart || [])]);
  const notOnChart = topics.filter((t) => TOPICS[t.topic].flag && !known.has(t.topic) && !t.negated
    && (TOPICS[t.topic].flag !== 'body' || t.claims.some((v) => v.group === 'side')))
    .map((t) => ({ topic: t.topic, said: text.slice(t.start, t.end), span: [t.start, t.end] }));

  // numbers nobody claimed, or claimed by a word that has nothing to compare them with
  const used = facts.flatMap((f) => f.spans);
  const notChecked = values.filter((v) => v.kind !== 'choice' && v.kind !== 'label' && !used.some(([s, e]) => s <= v.start && v.end <= e))
    .map((v) => ({ said: text.slice(v.start, v.end), span: [v.start, v.end] }));
  return { facts, notOnChart, notChecked };
}

export function tally(result, level = 'must') {
  const n = { right: 0, wrong: 0, missing: 0, unclear: 0, total: 0 };
  for (const f of result.facts) if (f.level === level) { n[f.status]++; n.total++; }
  return n;
}
