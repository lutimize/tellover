# Tellover

**Give the handover. The chart marks it.**

Tellover is a practice tool for nursing students. You read the chart of an invented patient, hand the patient over to the next shift in your own words (typed or spoken), and the chart itself is marked: right, wrong, left out, or "could not tell". Then you cover the chart and try again.

It runs completely in the browser. No account, no server, no API key, no AI service. English and Korean.

> All patients are invented. Tellover is for practice in class. It is not a medical device and must not be used for a real patient.

## Try it

```
node scripts/serve.mjs
```

Open http://127.0.0.1:8926/, choose a bed, press **Try an example with mistakes**, then **Check against the chart**.

There is no build step. To host it, publish this folder with any static host, for example GitHub Pages (Settings, Pages, deploy from branch, root).

## Why

At shift change, the next nurse knows only what is said and written. The Joint Commission lists what a hand-off should contain, including allergies, medicines, dated vital signs and lab results, tasks to do and what to do if things change ([Sentinel Event Alert 58](https://digitalassets.jointcommission.org/api/public/content/a05e74ef89484e2084b6511189b73a99)). In a study at two Toronto hospitals, on-call medical trainees left out 40.4% of 141 clinically important overnight issues at morning handover ([Devlin et al., JAMA Intern Med 2014](https://psnet.ahrq.gov/issue/morning-handover-call-issues-opportunities-improvement)). Those were medical trainees, not nursing students, but the task is the same: say the facts that matter, correctly, in a short time.

Students can learn the four letters of SBAR in a minute. What is hard to practise alone is the content, because nobody is there to say "that blood pressure was from this morning".

## What it does

* **Five cases** of rising difficulty: hip replacement, heart failure, low blood sugar, pneumonia getting worse, stroke. Several things change during each shift.
* **The chart is the answer key.** Every verdict is drawn on the line of the chart it belongs to and quotes what you said.
* **It notices old values.** "Blood pressure is 118/70" is a real number from the chart, but it was the 08:00 value. Tellover says so.
* **It checks sides, units, doses, times, held or given, and "not".** 5 mcg is not 5 mg. 8 in the morning is not 20:00.
* **It says "could not tell"** when a value is vague, rounded, contradictory or too far from the word it might belong to.
* **Facts that matter for the next shift come first.** Each one has a short reason and a public source.

## How it works

| File | What it does |
| --- | --- |
| `src/cases.js` | Five charts. Readings take their correct answer from the chart table, so chart and answer key cannot disagree |
| `src/lexicon.js` | The words it knows: synonyms, units, sides, drug status, negation, in English and Korean |
| `src/numbers.js` | Finds numbers in typed or dictated text: `92 over 54`, `half past four`, `every 30 minutes`, `below 90`, `one eighteen` |
| `src/match.js` | Gives every value to the closest word that can take it, then compares with the chart |
| `app.js`, `styles.css` | The page |

A value is given to a word by distance: words in between, commas, a new clause and a new sentence all make the link weaker. If the link is weak, the verdict is "could not tell" and never "wrong". There is no machine learning in it, so every verdict can be explained.

## How well it works

```
npm run eval      # evaluation sets and the one-change test
npm test          # unit tests
npm run guards    # removes one rule at a time in a copy and expects the tests to fail
```

| Test | Result |
| --- | --- |
| `final` set, first run after the rules were frozen (37 handovers and sentences, 159 expected verdicts) | 147 of 159 verdicts as expected; "wrong" by mistake 2 times, "right" by mistake 0 times |
| `final` set after fixing the rules with those misses | 157 of 159 (no longer a fair test) |
| `round1` set, first run (97 sentences, 138 expected verdicts) | 114 of 138; "wrong" by mistake 3 times, "right" by mistake 0 times |
| One detail changed in a complete handover (131 changes) | 124 marked wrong, 7 "could not tell", 0 still marked right |

The untouched first runs are kept in `eval/round1-first-run.txt` and `eval/final-first-run.txt`.

**Limits.** We wrote these sentences ourselves with the help of an AI tool, so they are easier than real speech. No student, teacher, school or hospital has tested Tellover. Words outside the list are missed. It checks facts, not tone, order or attitude, and it knows only its five charts.

## Privacy

Tellover stores nothing and sends nothing. Speech input uses the speech recognition of your browser, and some browsers send the sound to their own service. Typing avoids that.

## Sources

The public documents behind the "why" notes are in `src/sources.js` and at the bottom of the page. Local rules differ, so your school or ward comes first.

## Credits

Built by a two-person student team during HACKRISE'26 with Claude Code (Anthropic) as the AI coding assistant. Fonts: Libre Franklin and a renamed Hangul subset of Pretendard, both SIL OFL 1.1. Icons: Phosphor, MIT. Code: MIT, see `LICENSE`.
