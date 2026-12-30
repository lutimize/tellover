// Runs the checker on hand-written sentences and prints how often its verdict is the one we expected.
//   node eval/run.mjs            all sets
//   node eval/run.mjs final -v   one set, listing every miss
import fs from 'node:fs';
import { check } from '../src/match.js';
import { CASES } from '../src/cases.js';

export function run(name) {
  const items = JSON.parse(fs.readFileSync(new URL(`./${name}.json`, import.meta.url), 'utf8'));
  const r = { name, sentences: items.length, verdicts: 0, correct: 0, clean: 0, falseWrong: 0, falseRight: 0, misses: [], byLang: {}, table: {} };
  for (const item of items) {
    const kase = CASES.find((c) => c.id === item.case);
    const res = check(item.text, kase);
    const got = Object.fromEntries(res.facts.map((f) => [f.id, f.status]));
    let ok = true;
    const miss = (what) => { ok = false; r.misses.push(`${item.case} "${item.text}" ${what}`); };
    for (const [id, want] of Object.entries(item.expect)) {
      const have = got[id] ?? 'missing';
      r.verdicts++;
      const cell = `${want} -> ${have}`;
      r.table[cell] = (r.table[cell] || 0) + 1;
      if (have === want) { r.correct++; continue; }
      if (have === 'wrong') r.falseWrong++;
      if (have === 'right') r.falseRight++;
      miss(`${id}: expected ${want}, got ${have}`);
    }
    // anything else reported as wrong or right was not in the sentence
    for (const f of res.facts) if (!(f.id in item.expect) && f.status !== 'missing') {
      if (f.status === 'wrong') { r.falseWrong++; miss(`${f.id}: not said, but reported wrong`); }
      if (f.status === 'right') { r.falseRight++; miss(`${f.id}: not listed, but reported right`); }
    }
    const flags = res.notOnChart.map((x) => x.topic).sort().join();
    if (flags !== (item.flags || []).slice().sort().join()) miss(`not-on-chart: expected [${item.flags || ''}], got [${flags}]`);
    const lang = (r.byLang[item.lang || 'en'] ??= { sentences: 0, clean: 0 });
    lang.sentences++;
    if (ok) { r.clean++; lang.clean++; }
  }
  return r;
}

if (import.meta.filename === process.argv[1]) {
  const names = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  for (const name of names.length ? names : ['dev', 'round1', 'final']) {
    const r = run(name);
    console.log(`\n${name}: ${r.clean}/${r.sentences} sentences fully as expected, ${r.correct}/${r.verdicts} verdicts, said "wrong" by mistake ${r.falseWrong}, said "right" by mistake ${r.falseRight}`);
    console.log('  by language', JSON.stringify(r.byLang), '\n  expected -> got', JSON.stringify(r.table));
    if (process.argv.includes('-v')) for (const m of r.misses) console.log('  -', m);
  }
}
