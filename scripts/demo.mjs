// Records the demo video from the real page, headless. Uses a recorder that is not part of this repository
// (TELLOVER_RECORDER = path to it), so this file documents what the video shows rather than being a general tool.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { serve } from './serve.mjs';
import { EXAMPLES } from '../src/examples.js';

const { record } = await import(pathToFileURL(process.env.TELLOVER_RECORDER).href);
const app = path.resolve(import.meta.dirname, '..');
const PORT = 8928, base = `http://127.0.0.1:${PORT}`;
const blue = '#20419a', red = '#bd2323', ink = '#1b2233';
const font = "'LF','KO',sans-serif";
// inlined, because the title cards have no origin and may not load a font over http
const data = (f) => `url(data:font/woff2;base64,${readFileSync(path.join(app, 'assets/fonts', f)).toString('base64')})`;
const fontCss = `@font-face{font-family:LF;font-weight:100 900;src:${data('libre-franklin.woff2')}}@font-face{font-family:KO;font-weight:45 920;src:${data('tellover-ko.woff2')}}`;

// real output for the numbers scene
const out = spawnSync(process.execPath, ['eval/mutate.mjs'], { cwd: app, encoding: 'utf8', windowsHide: true }).stdout;
const sums = [...out.matchAll(/(\d+) single changes, (\d+) marked wrong, (\d+) "could not tell", \d+ marked left out, (\d+) still/g)].reduce((a, m) => a.map((v, i) => v + Number(m[i + 1])), [0, 0, 0, 0]);

const server = await serve(PORT);
await record({
  name: 'tellover', url: `${base}/`, out: 'out/hackrise-26/submit/tellover_demo.mp4',
  theme: { fontCss, font, cardBg: '#e4eaf3', cardInk: ink, stripBg: '#17212f', labelInk: '#b7c2d6', dot: '#ffe45c', label: 'Screen recording of Tellover. All patients are invented.' },
  run: async (R) => {
    const { page } = R;
    const wide = [640, 300, 1280];
    // camera on something at its present place in the window (the handover sheet is sticky)
    const look = async (sels, sec = 1.1, max = 1.7, pad = 28) => {
      const b = await page.evaluate((list) => list.map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }), sels);
      const [l, t, r, d] = [Math.min(...b.map((x) => x[0])), Math.max(0, Math.min(...b.map((x) => x[1]))), Math.max(...b.map((x) => x[2])), Math.min(600, Math.max(...b.map((x) => x[3])))];
      const w = Math.min(1280, Math.max(r - l + pad * 2, ((d - t) + pad * 2) * 1280 / 600, 1280 / max)), h = w * 600 / 1280;
      const c = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
      await R.go({ cam: [c((l + r) / 2, w / 2, 1280 - w / 2), c((t + d) / 2, h / 2, 600 - h / 2), w] }, sec);
    };
    const deskTop = async () => Math.round((await R.rect('.desk')).y) - 8;

    await R.card(`<div style="position:absolute;left:150px;top:270px;width:1620px">
      <div style="font-weight:800;font-size:170px;line-height:1;letter-spacing:-.035em;color:${blue}">Tellover</div>
      <div style="font-size:62px;font-weight:600;line-height:1.25;margin-top:44px">Give the handover. The chart marks it.</div>
      <div style="font-size:36px;color:#4d5870;margin-top:60px">Shift handover practice for nursing students</div></div>`, 4.2);
    await R.card(`<div style="position:absolute;left:150px;top:200px;width:1620px">
      <div style="font-weight:800;font-size:78px;line-height:1.12;letter-spacing:-.025em;max-width:1500px">The next nurse starts from what you say.</div>
      <div style="font-size:46px;line-height:1.4;margin-top:56px;max-width:1500px">SBAR gives students four headings. Practising alone is hard: nobody is there to say <b style="color:${red}">“that blood pressure was from this morning.”</b></div></div>`, 9);

    R.cap('Five invented patients. One shift each, with things that change during the day.');
    await R.go({ cur: [640, 210] }, 0.9); await R.read(0.6);
    R.cap('Bed 9 has heart failure. Read the chart first.');
    await R.click('[data-case=heart]');
    await R.go({ scroll: await deskTop(), cam: wide }, 1); await R.read(0.6);
    R.cap('Blood pressure falls from 118/70 to 92/54, so the doctor held the 17:00 furosemide.');
    await R.focus('.chart table', { max: 1.6, pad: 20 }, 1.1); await R.read(1);

    R.cap('Now hand over in your own words. Type, or use the microphone.');
    await R.go({ scroll: await deskTop(), cam: wide }, 0.9);
    await R.click('#said', { fx: 0.4, fy: 0.3 });
    await look(['.sheet'], 0.9, 1.7, 10);
    await R.type('Bed 9, heart failure. Blood pressure is 118 over 70. He had his Lasix at five. Potassium is 3.1, repeat it at 9 tonight.', 2);
    await R.hold(0.5);
    R.cap('Check it against the chart.');
    await R.go({ cam: wide }, 0.8);
    await R.click('[data-do=check]', { wait: `document.querySelector('.chart .fact.wrong')` });
    await R.hold(1.2); await R.read(0.8);
    R.cap('118 over 70 is on the chart, but it is the 08:00 value. Tellover knows old from new.');
    await R.focus(await R.union('.chart caption', '.noterow'), { max: 1.8, pad: 18 }, 1.1); await R.read(1.2);
    R.cap('The student said he had his Lasix. Lasix is furosemide, and the 17:00 dose was held.');
    await R.focus('.lists section:nth-child(1)', { max: 1.8, pad: 18 }, 1.1); await R.read(1.2);
    R.cap('Yellow is what was left out, such as when to call the doctor.');
    await R.focus('.lists section:nth-child(3)', { max: 1.8, pad: 18 }, 1.1); await R.read(1);
    R.cap('What matters most for the next shift comes first, each with a reason and a public source.');
    await R.go({ scroll: await deskTop(), cam: wide }, 0.9);
    await page.evaluate(() => { const s = document.querySelector('.sheet'); s.scrollTop = document.querySelector('#result').offsetTop - 12; });
    await look(['.sheet'], 1, 1.7, 8); await R.read(1.4);

    R.cap('Try again, this time with the chart covered.');
    const inner = await page.evaluate(() => document.querySelector('.sheet').scrollHeight - document.querySelector('.sheet').clientHeight);
    await R.go({ inner: { sel: '.sheet', to: inner }, cam: wide }, 1.2);
    await R.click('[data-do=retry]', { wait: `document.querySelector('.coversheet')` });
    await R.go({ scroll: await deskTop() }, 0.5); await R.read(0.6);
    R.cap('A complete handover, pasted here to save time.');
    await page.fill('#said', EXAMPLES.heart.complete.en); await R.shoot(); await R.hold(1.6);
    await R.click('[data-do=check]', { wait: `document.querySelector('.allright')` });
    R.cap('6 of 6 must-say facts right. There is no overall score, only facts you can check.');
    await look(['.sheet'], 1, 1.6, 8); await R.read(1);

    R.cap('Vague or rounded values are “could not tell”. The tool says when it is not sure.');
    await R.focus('.demo', { max: 1.25, pad: 16, cut: true }, 1); await R.read(1.2);

    R.cap('Korean works too: cases, handover and checking.');
    await R.go({ scroll: 0, cam: wide, cut: true }, 0.6);
    await R.click('[data-lang=ko]');
    await R.click('[data-case=stroke]');
    await R.go({ scroll: await deskTop() }, 0.7);
    await R.click('[data-do=sample]');
    await R.click('[data-do=check]', { wait: `document.querySelector('.chart .fact.wrong')` });
    await R.hold(1); await R.read(0.8);
    R.cap('Here the student mixed up left and right. In a stroke that is a classic slip.');
    await R.focus(await R.union('.facts', '.chart thead'), { max: 1.7, pad: 24 }, 1); await R.read(1.2);

    await R.card(`<div style="position:absolute;left:150px;top:130px;width:1620px">
      <div style="font-weight:800;font-size:72px;letter-spacing:-.025em">Rules, not a language model. So we could measure it.</div>
      <div style="display:grid;grid-template-columns:430px 1fr;gap:44px 50px;margin-top:72px;align-items:center;font-size:40px;line-height:1.35">
        <b style="font-size:104px;letter-spacing:-.03em;color:${blue}">147/159</b><span>verdicts as expected on the first run of a test set written after the rules were frozen</span>
        <b style="font-size:104px;letter-spacing:-.03em;color:${blue}">0 of ${sums[0]}</b><span>single changes to a complete handover (a dose, a side, a time) were still called right. 124 were marked wrong, 7 “could not tell”</span></div>
      <div style="font-size:34px;line-height:1.45;color:#4d5870;margin-top:72px">We wrote the sentences ourselves with the help of an AI tool. No student or teacher has tested Tellover yet.</div></div>`, 11);
    await R.card(`<div style="position:absolute;left:150px;top:270px;width:1620px">
      <div style="font-weight:800;font-size:120px;line-height:1;letter-spacing:-.035em;color:${blue}">Tellover</div>
      <div style="font-size:48px;line-height:1.4;margin-top:44px;max-width:1500px">Runs in the browser. No account, no server, no API key. Nothing you say is stored or sent by Tellover.</div>
      <div style="font-size:34px;color:#4d5870;margin-top:60px">For practice in class, not for patient care. Built with Claude Code for HACKRISE'26.</div></div>`, 5.5);
    if (sums.join() !== '131,124,7,0') throw new Error('the numbers on the card are not true');
  },
});
server.close();
