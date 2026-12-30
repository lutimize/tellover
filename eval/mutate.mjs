// Takes the complete handover of every case, changes one detail at a time (a number, a side, a status, a "not")
// and counts how often the checker still calls the changed fact right. That is the error a learner must not see.
//   node eval/mutate.mjs [-v]
import { check, findValues } from '../src/match.js';
import { CASES } from '../src/cases.js';
import { EXAMPLES } from '../src/examples.js';

const SWAP = {
  en: [[/\bright\b/gi, 'left'], [/\bleft\b/gi, 'right'], [/\bheld\b/gi, 'given'], [/\bis due\b/gi, 'was given'], [/\bfailed\b/gi, 'passed'], [/\bbelow\b/gi, 'above'], [/\babove\b/gi, 'below'],
    [/\bhas not passed\b/gi, 'has passed'], [/\bis allergic\b/gi, 'is not allergic'], [/\bcame out\b/gi, 'is still in'], [/\bNo known allergies\b/gi, 'Allergic to latex'], [/\bnothing by mouth\b/gi, 'eating and drinking'], [/\bwas dizzy\b/gi, 'was not dizzy'], [/\bnewly confused\b/gi, 'not confused']],
  ko: [[/오른쪽|우측/g, '왼쪽'], [/왼쪽/g, '오른쪽'], [/우하엽/g, '좌하엽'], [/보류/g, '투여'], [/실패/g, '통과'], [/미만/g, '초과'], [/초과/g, '미만'], [/알레르기가 있고/g, '알레르기는 없고'], [/못 봤습니다/g, '봤습니다'], [/금식입니다/g, '식사 가능합니다']],
};

export function mutate(lang) {
  const out = { lang, changed: 0, wrong: 0, unclear: 0, missing: 0, stillRight: [] };
  for (const kase of CASES) {
    const text = EXAMPLES[kase.id].complete[lang];
    const base = check(text, kase).facts;
    const edits = [];
    for (const v of findValues(text, kase.handover)) {
      if (v.kind === 'label' || v.role === 'past') continue;
      const raw = text.slice(v.start, v.end);
      const swap = v.kind === 'time' ? raw.replace(/^(\d\d):/, (_, h) => `${String((Number(h) + 3) % 24).padStart(2, '0')}:`)
        : v.kind === 'choice' ? raw : raw.replace(/\d+(?!.*\d)/, (n) => String(Number(n) + (n.length > 1 ? 10 : 1)));
      if (swap !== raw) edits.push([v.start, v.end, swap]);
    }
    for (const [re, to] of SWAP[lang]) for (const m of text.matchAll(re)) edits.push([m.index, m.index + m[0].length, to]);
    for (const [s, e, to] of edits) {
      // the facts that were marked right because of this very spot
      const hit = base.filter((f) => f.status === 'right' && f.spans.some(([a, b]) => a < e && s < b));
      const changed = text.slice(0, s) + to + text.slice(e);
      const after = Object.fromEntries(check(changed, kase).facts.map((f) => [f.id, f.status]));
      if (!hit.length) continue;
      out.changed++;
      const states = hit.map((f) => after[f.id] ?? 'missing');
      const state = ['wrong', 'unclear', 'missing'].find((x) => states.includes(x));
      if (state) out[state]++;
      else out.stillRight.push(`${kase.id}: "${text.slice(Math.max(0, s - 25), s)}[${text.slice(s, e)} -> ${to}]" ${hit.map((f) => f.id)}`);
    }
  }
  return out;
}

if (import.meta.filename === process.argv[1]) {
  for (const lang of ['en', 'ko']) {
    const r = mutate(lang);
    console.log(`${lang}: ${r.changed} single changes, ${r.wrong} marked wrong, ${r.unclear} "could not tell", ${r.missing} marked left out, ${r.stillRight.length} still marked right`);
    if (process.argv.includes('-v')) r.stillRight.forEach((s) => console.log('  -', s));
  }
}
