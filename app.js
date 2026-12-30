import { CASES, READING } from './src/cases.js';
import { EXAMPLES } from './src/examples.js';
import { SOURCES } from './src/sources.js';
import { MEASURED } from './src/measured.js';
import { T, explain } from './src/strings.js';
import { check, tally } from './src/match.js';

/* ---------- state ---------- */

const state = { lang: 'en', caseId: CASES[0].id, covered: false, speech: null, byCase: {} };
const mine = () => (state.byCase[state.caseId] ??= { text: '', result: null, checked: '', attempts: [] });
const kase = () => CASES.find((c) => c.id === state.caseId);
const factOf = (id) => kase().facts.find((f) => f.id === id);

/* ---------- small helpers ---------- */

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (name) => `<svg class="i" aria-hidden="true"><use href="assets/icons.svg#${name}"/></svg>`;
const MARK = { right: 'check', wrong: 'x', missing: 'highlighter', unclear: 'question' };
const mark = (status) => `<span class="mark ${status}">${icon(MARK[status])}<span class="sr">${T[state.lang].status[status]}</span></span>`;
const ORDER = { wrong: 0, missing: 1, unclear: 2, right: 3 };

/* ---------- the chart ---------- */

// A pen loop around a wrong entry
const LOOP = '<span class="loop" aria-hidden="true"></span>';

function marked(html, factId) {
  const r = mine().result?.facts.find((f) => f.id === factId);
  if (!r) return { html, note: '' };
  const fact = factOf(factId);
  const note = r.status === 'wrong' || r.status === 'unclear' ? `<span class="pen ${r.status}">${esc(explain(r, fact, state.lang))}</span>` : '';
  return { html: `<span class="fact ${r.status}">${html}${r.status === 'wrong' ? LOOP : ''}${r.status === 'missing' ? `<span class="sr"> (${T[state.lang].status.missing})</span>` : ''}</span>${r.status === 'missing' ? '' : mark(r.status)}`, note };
}

// One printed line can hold several facts ("Full code. No known drug allergies"): each sentence gets its own mark
function line(text, facts) {
  const parts = facts.length > 1 ? text.split(/(?<=\.)\s+/) : [text];
  const done = parts.map((p, i) => (facts[i] ? { id: facts[i], ...marked(esc(p), facts[i]) } : { html: esc(p), note: '' }));
  return done.map((d) => `<span ${d.id ? `id="chart-${d.id}" tabindex="-1"` : ''}>${d.html}</span>`).join(' ') + done.map((d) => d.note).join('');
}

function table(title, rows, times, cls = '') {
  const cols = times.length;
  const body = rows.map(({ topic, values, at, facts }) => {
    const { name, unit, show, kind, digits } = READING[topic];
    values = values.map((v) => (digits ? v.toFixed(digits) : v));
    const cells = values.map((v, i) => {
      const id = facts[i];
      const m = id ? marked(esc(v), id) : { html: esc(v), note: '' };
      return { id, note: m.note, html: `<td ${id ? `id="chart-${id}" tabindex="-1"` : ''}>${at ? `<small>${at[i]}</small>` : ''}${m.html}</td>` };
    });
    const notes = cells.map((c) => c.note).join('');
    return `<tr><th scope="row">${esc(name[state.lang])}${kind === 'bp' || !unit ? '' : ` <small>${esc(show || unit)}</small>`}</th>${cells.map((c) => c.html).join('')}${'<td></td>'.repeat(cols - cells.length)}</tr>${notes ? `<tr class="noterow"><td colspan="${cols + 1}">${notes}</td></tr>` : ''}`;
  }).join('');
  return `<table class="${cls}"><caption>${title}</caption>${cls ? '' : `<thead><tr><td></td>${times.map((t) => `<th scope="col">${t}</th>`).join('')}</tr></thead>`}<tbody>${body}</tbody></table>`;
}

function chartHtml() {
  const c = kase(), t = T[state.lang], L = state.lang;
  const idOf = (topic) => c.facts.find((f) => f.topic === topic && f.reading)?.id;
  const vitals = Object.entries(c.obs).map(([topic, values]) => ({ topic, values, facts: { [values.length - 1]: idOf(topic) } }));
  const labs = c.labs.map((l) => ({ ...l, facts: { ...l.facts, [l.values.length - 1]: idOf(l.topic) } }));
  const list = (items, cls) => `<ul class="${cls}">${items.map((x) => `<li>${x.at ? `<time>${x.at}</time>` : ''}<span class="body">${line(x.state ? `${x.text[L]}, ${x.state[L]}` : x.text[L], x.facts)}</span></li>`).join('')}</ul>`;
  return `
    <header class="charthead">
      <div><h2 id="charttitle">${t.bed} ${c.bed}: ${esc(c.who[L])}</h2><p>${t.handoverAt(c.handover)}</p></div>
      <button type="button" class="quiet" data-do="cover" aria-pressed="${state.covered}">${icon(state.covered ? 'eye' : 'eye-slash')}${state.covered ? t.uncover : t.cover}</button>
    </header>
    ${state.covered ? `<p class="coversheet">${t.covered}</p>` : `
    <div class="facts">${c.header.map((h) => `<p class="${h.alert ? 'alert' : ''}">${line(h.text[L], h.facts)}</p>`).join('')}</div>
    ${table(t.vitals, vitals, c.times)}
    ${labs.length ? table(t.labs, labs, labs.reduce((a, l) => (l.at.length > a.length ? l.at : a), []), 'labs') : ''}
    <div class="lists">
      <section><h3>${t.meds}</h3>${list(c.meds, 'plain')}</section>
      <section><h3>${t.notes}</h3>${list(c.notes, 'timed')}</section>
      <section><h3>${t.orders}</h3>${list(c.orders, 'plain')}</section>
    </div>`}`;
}

/* ---------- the handover sheet ---------- */

function sheetHtml() {
  const t = T[state.lang], m = mine();
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  return `
    <h2 id="handover" tabindex="-1">${t.yours}</h2>
    <label for="said">${t.hint(kase().bed)}</label>
    <textarea id="said" rows="7" maxlength="4000" spellcheck="false" autocomplete="off">${esc(m.text)}</textarea>
    <p class="error" id="error" hidden></p>
    <div class="actions">
      <button type="button" class="main" data-do="check">${m.attempts.length ? t.again : t.check}</button>
      <button type="button" data-do="speak" ${Speech ? '' : 'disabled'}>${icon('microphone')}<span>${t.speak}</span></button>
      </div>
    <button type="button" class="link" data-do="sample">${t.sample}</button>
    <p class="small">${Speech ? t.speechNote : t.noSpeech}</p>
    ${m.result ? resultHtml() : ''}`;
}

function resultHtml() {
  const t = T[state.lang], L = state.lang, m = mine(), n = tally(m.result);
  const all = m.result.facts.map((r) => ({ r, fact: factOf(r.id) }));
  const sorted = (level) => all.filter((x) => x.r.level === level && x.r.status !== 'right').sort((a, b) => ORDER[a.r.status] - ORDER[b.r.status]);
  const must = sorted('must'), should = sorted('should');
  const right = all.filter((x) => x.r.status === 'right' && x.r.level !== 'extra'), extraWrong = all.filter((x) => x.r.level === 'extra' && x.r.status === 'wrong');
  const item = ({ r, fact }) => `<li>${mark(r.status)}<div>
      <strong>${esc(fact.label[L])}</strong>
      <p>${esc(explain(r, fact, L))}${fact.why && r.status !== 'right' ? ` ${esc(fact.why[L])}` : ''}</p>
      ${r.status === 'right' ? '' : `<p class="links"><button type="button" class="link" data-show="${r.id}">${t.where}</button>${fact.src ? ` <a href="#src-${fact.src}">${t.source}</a>` : ''}</p>`}</div></li>`;
  const parts = Object.entries(t.parts).map(([k, name]) => {
    const inPart = all.filter((x) => x.fact.part === k && x.r.level === 'must');
    return `<li><b>${k}</b> ${name} <span>${inPart.filter((x) => x.r.status === 'right').length}/${inPart.length}</span></li>`;
  }).join('');
  const quote = (list) => list.map((x) => `“${esc(x.said)}”`).join(', ');
  return `
  <section class="result" id="result" tabindex="-1" aria-labelledby="sum">
    <h3 id="sum">${t.summary(n.right, n.total)}</h3>
    <ul class="counts">${['wrong', 'missing', 'unclear', 'right'].map((s) => `<li>${mark(s)}${n[s]} ${t.status[s]}</li>`).join('')}</ul>
    <ul class="parts">${parts}</ul>
    ${must.length ? `<h4>${t.fix}</h4><ol class="todo">${must.map(item).join('')}</ol>` : `<p class="allright">${t.nothing}</p>`}
    ${m.result.notOnChart.length ? `<p class="flag">${icon('warning-circle')}${t.offChart(quote(m.result.notOnChart))}</p>` : ''}
    ${extraWrong.length ? `<ol class="todo">${extraWrong.map(item).join('')}</ol>` : ''}
    ${should.length ? `<details><summary>${t.should} (${should.length})</summary><ol class="todo">${should.map(item).join('')}</ol></details>` : ''}
    ${right.length ? `<details><summary>${t.done} (${right.length})</summary><ol class="todo">${right.map(item).join('')}</ol></details>` : ''}
    <details><summary>${t.heard}</summary><p class="heard">${heardHtml()}</p>${m.result.notChecked.length ? `<p class="small">${t.notChecked(quote(m.result.notChecked))}</p>` : ''}</details>
    <details><summary>${t.complete}</summary><p class="heard">${esc(EXAMPLES[state.caseId].complete[L])}</p></details>
    ${m.attempts.length > 1 ? `<h4>${t.attempts}</h4><table class="attempts"><thead><tr><td></td>${['right', 'wrong', 'missing', 'unclear'].map((s) => `<th scope="col">${t.status[s]}</th>`).join('')}</tr></thead><tbody>${m.attempts.map((a, i) => `<tr><th scope="row">${t.attempt(i + 1)}</th><td>${a.right}</td><td>${a.wrong}</td><td>${a.missing}</td><td>${a.unclear}</td></tr>`).join('')}</tbody></table>` : ''}
    <button type="button" data-do="retry">${icon('arrow-counter-clockwise')}${t.retry}</button>
  </section>`;
}

// The student's own words, with every recognised piece underlined in the colour of its verdict
function heardHtml() {
  const { checked, result } = mine();
  const paint = new Array(checked.length).fill('');
  for (const f of [...result.facts].sort((a, b) => ORDER[b.status] - ORDER[a.status])) {
    if (f.status !== 'missing') for (const [s, e] of f.spans) paint.fill(f.status, s, e);
  }
  for (const x of result.notOnChart) paint.fill('wrong', ...x.span);
  let html = '', i = 0;
  while (i < checked.length) {
    let j = i;
    while (j < checked.length && paint[j] === paint[i]) j++;
    const piece = esc(checked.slice(i, j));
    html += paint[i] ? `<span class="u ${paint[i]}">${piece}</span>` : piece;
    i = j;
  }
  return html;
}

/* ---------- below the desk ---------- */

function aboutHtml() {
  const t = T[state.lang], L = state.lang, c = CASES.find((x) => x.id === 'heart');
  const rows = t.demoLines.map((said) => {
    const hits = check(said, c).facts.filter((f) => f.status !== 'missing');
    return `<tr><td>${esc(said)}</td><td>${hits.map((r) => { const fact = c.facts.find((f) => f.id === r.id); return `<span class="verdict">${mark(r.status)}<span>${esc(r.status === 'right' ? fact.label[L] : explain(r, fact, L))}</span></span>`; }).join('')}</td></tr>`;
  }).join('');
  return `
  <section class="how"><h2>${t.how}</h2><p>${t.howText}</p>
    <table class="demo"><thead><tr><th scope="col">${t.demo.said}</th><th scope="col">${t.demo.verdict} (${t.demo.chart})</th></tr></thead><tbody>${rows}</tbody></table></section>
  <div class="pair">
    <section><h2>${t.numbers}</h2>${MEASURED[L].map((p) => `<p>${p}</p>`).join('')}</section>
    <section><h2>${t.limits}</h2><ul>${t.limitList.map((x) => `<li>${x}</li>`).join('')}</ul></section>
  </div>
  <section class="src"><h2>${t.sources}</h2><p>${t.sourcesText}</p>
    <ul>${Object.entries(SOURCES).map(([id, s]) => `<li id="src-${id}" tabindex="-1"><a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}</ul></section>`;
}

/* ---------- draw ---------- */

function draw() {
  const t = T[state.lang], L = state.lang;
  document.documentElement.lang = L;
  $('#app').innerHTML = `
    <header class="top">
      <a class="brand" href="./">Tellover</a>
      <div class="lang" role="group" aria-label="Language">
        <button type="button" data-lang="en" aria-pressed="${L === 'en'}">English</button><button type="button" lang="ko" data-lang="ko" aria-pressed="${L === 'ko'}">한국어</button>
      </div>
    </header>
    <main>
      <div class="intro"><h1>${t.title}</h1><p>${t.lead}</p></div>
      <nav class="beds" aria-label="${t.beds}">${CASES.map((c) => `<button type="button" data-case="${c.id}" aria-pressed="${c.id === state.caseId}"><b>${t.bed} ${c.bed}</b><span>${esc(c.reason[L])}</span><small>${c.level[L]}</small></button>`).join('')}</nav>
      <div class="desk">
        <section class="chart" aria-labelledby="charttitle">${chartHtml()}</section>
        <section class="sheet" aria-labelledby="handover">${sheetHtml()}</section>
      </div>
      <p class="fiction">${t.fiction}</p>
      ${aboutHtml()}
    </main>
    <footer>${t.foot}</footer>`;
}

const drawChart = () => { $('.chart').innerHTML = chartHtml(); };
const drawSheet = () => { $('.sheet').innerHTML = sheetHtml(); };

/* ---------- actions ---------- */

function runCheck() {
  stopSpeech();
  const m = mine(), t = T[state.lang];
  m.text = $('#said').value;
  if (!m.text.trim()) {
    const e = $('#error');
    e.textContent = t.empty; e.hidden = false;
    $('#said').focus();
    return;
  }
  m.checked = m.text;
  m.result = check(m.text, kase());
  const n = tally(m.result);
  m.attempts.push(n);
  state.covered = false;
  drawChart(); drawSheet();
  $('.chart').classList.add('fresh'); // the pen strokes are drawn once, right after a check
  [...document.querySelectorAll('.chart .fact')].forEach((el, i) => el.style.setProperty('--n', i));
  $('#live').textContent = `${t.summary(n.right, n.total)}. ${n.wrong} ${t.status.wrong}, ${n.missing} ${t.status.missing}, ${n.unclear} ${t.status.unclear}.`;
  $('#result').focus({ preventScroll: true });
  if (matchMedia('(max-width: 900px)').matches) $('#result').scrollIntoView({ block: 'start' });
  else $('.sheet').scrollTo({ top: $('#result').offsetTop - 12 });
}

function stopSpeech() { state.speech?.stop(); state.speech = null; }

function toggleSpeech(button) {
  const t = T[state.lang];
  if (state.speech) return stopSpeech();
  const rec = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  const box = $('#said'), before = box.value ? `${box.value.trimEnd()} ` : '';
  Object.assign(rec, { lang: state.lang === 'ko' ? 'ko-KR' : 'en-US', continuous: true, interimResults: true });
  rec.onresult = (e) => { box.value = before + [...e.results].map((r) => r[0].transcript.trim()).join(' '); mine().text = box.value; };
  rec.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') { $('#error').textContent = t.speechError; $('#error').hidden = false; } };
  rec.onend = () => { state.speech = null; button.classList.remove('on'); button.innerHTML = `${icon('microphone')}<span>${t.speak}</span>`; };
  state.speech = rec;
  rec.start();
  button.classList.add('on');
  button.innerHTML = `${icon('stop')}<span>${t.stopSpeaking}</span>`;
  $('#live').textContent = t.listening;
}

const ACTIONS = {
  check: runCheck,
  speak: toggleSpeech,
  cover() { state.covered = !state.covered; drawChart(); $('[data-do=cover]').focus(); },
  sample() { const m = mine(); m.text = EXAMPLES[state.caseId].slips[state.lang]; $('#said').value = m.text; $('#error').hidden = true; $('#said').focus(); },
  retry() { const m = mine(); m.result = null; m.text = ''; state.covered = true; drawChart(); drawSheet(); $('#said').focus(); $('.sheet').scrollIntoView({ block: 'nearest' }); },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.do) ACTIONS[b.dataset.do](b);
  else if (b.dataset.case) { stopSpeech(); state.caseId = b.dataset.case; state.covered = false; draw(); $(`[data-case=${state.caseId}]`).focus({ preventScroll: true }); }
  else if (b.dataset.lang) {
    stopSpeech(); state.lang = b.dataset.lang; state.byCase = {}; // a Korean handover belongs to the Korean chart
    history.replaceState(null, '', state.lang === 'ko' ? '?lang=ko' : location.pathname);
    draw(); $(`[data-lang=${state.lang}]`).focus({ preventScroll: true });
  } else if (b.dataset.show) {
    if (state.covered) { state.covered = false; drawChart(); }
    const el = $(`#chart-${b.dataset.show}`);
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'said') { mine().text = e.target.value; $('#error').hidden = true; } });
document.addEventListener('keydown', (e) => { if (e.target.id === 'said' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runCheck(); });

if (new URLSearchParams(location.search).get('lang') === 'ko') state.lang = 'ko';
draw();
