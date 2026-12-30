import test from 'node:test';
import assert from 'node:assert/strict';
import { check, tally } from '../src/match.js';
import { CASES } from '../src/cases.js';
import { EXAMPLES } from '../src/examples.js';
import { TOPICS, UNITS } from '../src/lexicon.js';
import { SOURCES } from '../src/sources.js';
import { run } from '../eval/run.mjs';
import { mutate } from '../eval/mutate.mjs';
import fs from 'node:fs';
import { MEASURED } from '../src/measured.js';

const say = (id, text) => Object.fromEntries(check(text, CASES.find((c) => c.id === id)).facts.map((f) => [f.id, f]));
const is = (id, text, fact, status, reason) => {
  const f = say(id, text)[fact];
  assert.equal(f.status, status, `"${text}" -> ${f.status}/${f.reason}`);
  if (reason) assert.equal(f.reason, reason);
};

test('side: left and right', () => {
  is('hip', 'Right hip replacement.', 'hip', 'right');
  is('hip', 'Left hip replacement.', 'hip', 'wrong');
  is('stroke', 'Right-sided stroke with left arm weakness.', 'weak', 'right');
});
test('unit: 5 mcg is not 5 mg', () => is('hip', 'Oxycodone 5 mcg at 16:10.', 'oxy', 'wrong'));
test('time: 8 tonight is 20:00, 8 in the morning is not', () => {
  is('hip', 'Bladder scan at 8 tonight.', 'scan', 'right');
  is('hip', 'Bladder scan at 8 in the morning.', 'scan', 'wrong');
});
test('negation: not allergic', () => is('hip', 'She is not allergic to penicillin.', 'allergy', 'wrong'));
test('stale: a value from earlier in the shift is named as old', () => is('heart', 'Blood pressure is 118/70.', 'bp', 'wrong', 'stale'));
test('status: held is not given, and the right dose of the day counts', () => {
  is('heart', 'The 17:00 furosemide was given.', 'furo', 'wrong');
  is('heart', 'The 9 am furosemide was given, the 5 pm one was held.', 'furo', 'right');
  is('heart', 'Furosemide at 9 was held and at 17:00 was given.', 'furo', 'wrong');
});
test('could not tell: vague, rounded and value-free sentences are never called wrong', () => {
  is('heart', 'Blood pressure is in the 90s.', 'bp', 'unclear', 'vague');
  is('heart', 'Potassium is about 3.', 'k', 'unclear', 'rounded');
  is('hip', 'She had a hip replacement.', 'hip', 'unclear', 'novalue');
});
test('self-correction: the last value counts, a contradiction does not', () => {
  is('hip', 'Left, sorry, right hip replacement.', 'hip', 'right');
  is('hip', 'Right hip replacement. The left hip was done yesterday.', 'hip', 'unclear', 'both');
});
test('a drug that is not on the chart is reported', () => {
  const r = check('She had morphine 5 mg.', CASES[0]);
  assert.deepEqual(r.notOnChart.map((x) => x.topic), ['morphine']);
});
test('nothing said, nothing claimed', () => {
  for (const text of ['', 'Hello there', '5 7 9', '???']) {
    for (const c of CASES) assert.ok(check(text, c).facts.every((f) => f.status === 'missing'), text);
  }
});

test('every complete example is fully right in both languages, every example with slips is not', () => {
  for (const c of CASES) for (const lang of ['en', 'ko']) {
    const full = check(EXAMPLES[c.id].complete[lang], c);
    assert.deepEqual(full.facts.filter((f) => f.level !== 'extra' && f.status !== 'right').map((f) => f.id), [], `${c.id} ${lang}`);
    const n = tally(check(EXAMPLES[c.id].slips[lang], c));
    assert.ok(n.wrong >= 2 && n.missing >= 1, `${c.id} ${lang}`);
  }
});

test('one changed detail in a complete handover is never still called right', () => {
  for (const lang of ['en', 'ko']) assert.deepEqual(mutate(lang).stillRight, []);
});

test('evaluation sets do not get worse', () => {
  assert.ok(run('dev').correct === 73);
  assert.ok(run('round1').correct >= 134);
  assert.ok(run('final').correct >= 157);
});

test('the chart and the answer key agree', () => {
  for (const c of CASES) {
    const ids = c.facts.map((f) => f.id);
    assert.equal(new Set(ids).size, ids.length);
    const lines = [...c.header, ...c.meds, ...c.notes, ...c.orders];
    const printed = new Set([...lines.flatMap((l) => l.facts), ...c.facts.filter((f) => f.reading).map((f) => f.id), ...c.labs.flatMap((l) => Object.values(l.facts || {}))]);
    const places = [...lines.flatMap((l) => l.facts), ...c.facts.filter((f) => f.reading).map((f) => f.id), ...c.labs.flatMap((l) => Object.values(l.facts || {}))];
    assert.equal(new Set(places).size, places.length, `${c.id}: a fact is printed twice`);
    for (const id of ids) assert.ok(printed.has(id), `${c.id}/${id} is not printed on the chart`);
    for (const id of lines.flatMap((l) => l.facts)) assert.ok(ids.includes(id), `${c.id}: line points at unknown fact ${id}`);
    for (const f of c.facts) {
      assert.ok(TOPICS[f.topic], f.topic);
      if (f.src) assert.ok(SOURCES[f.src], `${c.id}/${f.id} source ${f.src}`);
      if (f.level !== 'extra') assert.ok(f.why?.en && f.why?.ko);
      for (const s of f.slots || []) if (s.unit) assert.ok(UNITS[s.unit], s.unit);
      // a number in the answer has to be readable in the chart line it points at
      for (const s of (f.reading ? [] : f.slots || [])) if (['qty', 'time', 'limit'].includes(s.kind)) {
        const where = lines.filter((l) => l.facts.includes(f.id)).map((l) => [l.at, l.text.en, l.state?.en].join(' ')).join(' ') + (c.labs.some((l) => Object.values(l.facts || {}).includes(f.id)) ? JSON.stringify(c.labs) : '');
        assert.ok(where.includes(String(s.value)), `${c.id}/${f.id}: ${s.value} not in "${where}"`);
      }
    }
  }
});

test('the numbers shown in the app are the measured ones', () => {
  const all = MEASURED.en.join(' ') + MEASURED.ko.join(' ');
  const final = run('final'), changes = mutate('en').changed + mutate('ko').changed;
  assert.equal(final.falseRight, 0);
  for (const s of [`${final.sentences} new handovers`, `${final.verdicts} expected verdicts`, `now agrees on ${final.correct} of`, `In ${changes} changes`, `${changes}번 바꿨을 때`]) assert.ok(all.includes(s), s);
  const first = fs.readFileSync(new URL('../eval/final-first-run.txt', import.meta.url), 'utf8');
  assert.match(first, /147\/159 verdicts, said "wrong" by mistake 2, said "right" by mistake 0/);
});

test('a value far from its word is "could not tell", never "wrong"', () => {
  is('heart', 'Potassium is 3.6.', 'k', 'wrong', 'conflict');
  is('heart', 'His potassium was checked again by the lab this afternoon and is 3.6.', 'k', 'unclear', 'weak');
  is('hip', 'She had oxycodone when the pain got worse after her walk, 10 mg.', 'oxy', 'unclear', 'weak');
});
