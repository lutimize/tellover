// Proves that the tests notice when a rule is missing: switches one rule off in a temporary copy,
// runs the tests there and expects them to fail. The real files are never touched.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const RULES = [
  ['sides', 'src/lexicon.js', "choices: ['side'], ...extra", 'choices: [], ...extra'],
  ['units', 'src/match.js', 'const said = v.dim ? v.base * scale : v.n;', 'const said = v.n;'],
  ['negation', 'src/match.js', 'return NEGATORS.en.test(before) || NEGATORS.enAfter.test(after) || NEGATORS.ko.test(after);', 'return false;'],
  ['stale values', 'src/match.js', "if (has('history')) return { ...has('history'), r: 'stale' };", ''],
  ['morning or evening', 'src/match.js', 'return c === v.min || (v.ambiguous && c % 720 === v.min % 720);', 'return c % 720 === v.min % 720;'],
  ['held or given', 'src/match.js', "return (STATUS_OK[slot.value] || [slot.value]).includes(v.value) ? 'match' : 'conflict';", "return slot.group === 'drug' || (STATUS_OK[slot.value] || [slot.value]).includes(v.value) ? 'match' : 'conflict';"],
  ['which dose of the day', 'src/match.js', 'return here.length ? here : status;', 'return status;'],
  ['self-correction', 'src/match.js', 'afterCorrection(text, sameDose(text, slot, slots, claims))', 'sameDose(text, slot, slots, claims)'],
  ['rounded numbers', 'src/match.js', "return 'rounded';", "return 'conflict';"],
  ['weak link', 'src/match.js', 'const WEAK_LINK = 5;', 'const WEAK_LINK = 100;'],
];


let bad = 0;
for (const [name, file, from, to] of RULES) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tellover-'));
  for (const d of ['src', 'test', 'eval', 'package.json']) fs.cpSync(path.join(root, d), path.join(dir, d), { recursive: true });
  const code = fs.readFileSync(path.join(dir, file), 'utf8');
  if (code.split(from).length !== 2) throw new Error(`rule "${name}" not found once in ${file}`);
  fs.writeFileSync(path.join(dir, file), code.replace(from, () => to));
  const r = spawnSync(process.execPath, ['--test', 'test/match.test.js'], { cwd: dir, windowsHide: true, encoding: 'utf8' });
  const failed = Number(r.stdout.match(/fail (\d+)/)?.[1] ?? 0);
  console.log(`${failed ? 'ok  ' : 'MISS'} without "${name}": ${failed} test(s) fail`);
  if (!failed) bad++;
  fs.rmSync(dir, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
