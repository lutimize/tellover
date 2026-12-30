// Every sentence of the interface, English and Korean.
import { READING } from './cases.js';

export const T = {
  en: {
    title: 'Give the handover. The chart marks it.',
    lead: 'Read the chart, hand the patient over in your own words, and see on the chart what you left out or got wrong.',
    fiction: 'All five patients are invented. For practice in class, not for patient care.',
    beds: 'Choose a patient', bed: 'Bed',
    chart: 'Chart', handoverAt: (time) => `Handover at ${time}. Invented patient`,
    vitals: 'Vital signs', labs: 'Blood results', meds: 'Medicines', notes: 'Nursing notes', orders: 'Orders for the next shift',
    cover: 'Cover the chart', uncover: 'Uncover the chart', covered: 'The chart is covered. Hand over from memory.',
    yours: 'Your handover', hint: (bed) => `Tell the nurse on the next shift about bed ${bed}. The order of SBAR helps: situation, background, assessment, recommendation.`,
    speak: 'Speak', stopSpeaking: 'Stop', noSpeech: 'This browser has no speech input. Typing works the same way.',
    speechNote: 'Tellover sends nothing. Your browser may send the sound to its own speech service.',
    speechError: 'The microphone did not work. Check the permission, or type instead.', listening: 'Listening',
    check: 'Check against the chart', again: 'Check again', sample: 'Try an example with mistakes', empty: 'Write or say something first.',
    summary: (n, all) => `${n} of ${all} must-say facts right`,
    status: { right: 'right', wrong: 'wrong', missing: 'left out', unclear: 'could not tell' },
    fix: 'Fix these first', nothing: 'Every must-say fact is there and matches the chart.',
    should: 'Also worth saying', done: 'Already right', where: 'Show on the chart',
    offChart: (list) => `You named something that is not on this chart: ${list}.`, notChecked: (list) => `Not compared with anything: ${list}.`,
    heard: 'What was recognised', attempts: 'Your attempts', attempt: (i) => `Attempt ${i}`, retry: 'Try again with the chart covered',
    complete: 'Read one complete handover', source: 'Source',
    parts: { S: 'Situation', B: 'Background', A: 'Assessment', R: 'Recommendation' },
    say: {
      conflict: (said, chart) => `You said “${said}”. The chart says ${chart}.`,
      stale: (said, chart, at) => `You said “${said}”. That was the ${at ? `${at} value` : 'earlier one'}. Now it is ${chart}.`,
      staleUnclear: (said, chart) => `“${said}” may be the earlier value. The latest is ${chart}.`,
      opposite: (said, label) => `You said “${said}”. The chart says the opposite: ${label}.`,
      missing: () => 'You did not say this.',
      vague: (said, chart) => `“${said}” leaves room. The chart says ${chart}.`, rounded: (said, chart) => `“${said}” is rounded. The chart says ${chart}.`,
      both: (said, chart, also) => `I found both “${also}” and “${said}” and could not tell which one you meant. The chart says ${chart}.`,
      weak: (said, chart) => `I found “${said}” but could not tell what it belongs to. The chart says ${chart}.`,
      novalue: (chart) => `You mentioned it, but I did not find: ${chart}.`,
      addslot: (chart) => `Right. Better still with: ${chart}.`, addtrend: (past, at) => `Right. Better still with where it came from: ${past} at ${at}.`,
    },
    slot: { below: 'below', above: 'above', every: (m) => (m % 60 ? `every ${m} minutes` : m === 60 ? 'every hour' : `every ${m / 60} hours`), left: 'left', right: 'right', held: 'held', given: 'given', due: 'due', out: 'out', fail: 'failed' },
    how: 'How the checking works',
    howText: 'There is no AI model and no score. Tellover finds the chart words in your sentences, gives each number, time and side to the word it belongs to, and compares the two. When it cannot be sure, it says so. These lines are checked by the same code while you read them:',
    demo: { said: 'Said', verdict: 'Verdict', chart: 'Chart of bed 9' },
    demoLines: ['Blood pressure is 92 over 54.', 'Blood pressure is 118 over 70.', 'Blood pressure is in the 90s.', 'The 5 pm Lasix was given.', 'Potassium 3.1, repeat it at 9 tonight.'],
    numbers: 'How often it is right',
    limits: 'What it cannot do',
    limitList: [
      'It checks facts, not tone, order or bedside manner. A teacher still has to hear you.',
      'Words outside its list are missed. “Her urine output has been good” is not yet read as “she passed urine”.',
      'It knows only these five charts. It cannot check a handover about a real patient, and must not be used for one.',
      'Speech input depends on your browser. Wrongly heard numbers are marked as wrong, so read the text before you check it.',
    ],
    sources: 'Where the reasons come from',
    sourcesText: 'The patients are invented. The “why” notes follow these public documents. Local rules differ, so your school or ward comes first.',
    foot: 'Nothing you write or say here is stored or sent by Tellover.',
  },
  ko: {
    title: '인계하세요. 차트가 채점합니다.',
    lead: '차트를 읽고, 자기 말로 환자를 인계한 뒤, 빠뜨리거나 틀린 것을 차트 위에서 확인합니다.',
    fiction: '환자 다섯 명은 모두 지어낸 인물입니다. 수업 연습용이며 실제 환자에게 쓰지 않습니다.',
    beds: '환자 고르기', bed: '침대',
    chart: '차트', handoverAt: (time) => `인계 시각 ${time}, 가상의 환자`,
    vitals: '활력징후', labs: '혈액검사', meds: '약', notes: '간호 기록', orders: '다음 근무 지시',
    cover: '차트 가리기', uncover: '차트 보기', covered: '차트를 가렸습니다. 기억해서 인계해 보세요.',
    yours: '내 인계', hint: (bed) => `다음 근무 간호사에게 ${bed}번 침대 환자를 인계하세요. SBAR 순서(상황, 배경, 평가, 제안)를 따르면 쉽습니다.`,
    speak: '말하기', stopSpeaking: '멈추기', noSpeech: '이 브라우저는 음성 입력을 지원하지 않습니다. 글로 써도 똑같이 확인합니다.',
    speechNote: 'Tellover는 아무것도 보내지 않습니다. 브라우저가 음성을 자체 인식 서비스로 보낼 수 있습니다.',
    speechError: '마이크를 쓰지 못했습니다. 권한을 확인하거나 글로 써 주세요.', listening: '듣는 중',
    check: '차트와 비교하기', again: '다시 비교하기', sample: '실수가 있는 예시 넣기', empty: '먼저 쓰거나 말해 주세요.',
    summary: (n, all) => `꼭 말할 사실 ${all}개 중 ${n}개 맞음`,
    status: { right: '맞음', wrong: '틀림', missing: '빠뜨림', unclear: '판단 못 함' },
    fix: '먼저 고칠 것', nothing: '꼭 말할 사실이 모두 있고 차트와 같습니다.',
    should: '함께 말하면 좋은 것', done: '이미 맞은 것', where: '차트에서 보기',
    offChart: (list) => `이 차트에 없는 것을 말했습니다: ${list}`, notChecked: (list) => `비교할 대상이 없던 숫자: ${list}`,
    heard: '이렇게 알아들었습니다', attempts: '시도 기록', attempt: (i) => `${i}번째`, retry: '차트를 가리고 다시 하기',
    complete: '빠짐없는 인계 예시 읽기', source: '출처',
    parts: { S: '상황', B: '배경', A: '평가', R: '제안' },
    say: {
      conflict: (said, chart) => `말한 것은 “${said}”, 차트에는 ${chart}입니다.`,
      stale: (said, chart, at) => `말한 것은 “${said}”, ${at ? `${at}의 값` : '바뀌기 전 값'}입니다. 지금은 ${chart}입니다.`,
      staleUnclear: (said, chart) => `“${said}”: 이전 값일 수 있습니다. 최신 값은 ${chart}입니다.`,
      opposite: (said, label) => `말한 것은 “${said}”, 차트는 반대입니다: ${label}`,
      missing: () => '말하지 않았습니다.',
      vague: (said, chart) => `“${said}”: 범위가 넓습니다. 차트에는 ${chart}입니다.`, rounded: (said, chart) => `“${said}”: 반올림한 값입니다. 차트에는 ${chart}입니다.`,
      both: (said, chart, also) => `“${also}”, “${said}” 둘 다 있어 무엇을 뜻했는지 판단하지 못했습니다. 차트에는 ${chart}입니다.`,
      weak: (said, chart) => `“${said}”: 무엇에 대한 값인지 판단하지 못했습니다. 차트에는 ${chart}입니다.`,
      novalue: (chart) => `언급은 했지만 이 내용을 찾지 못했습니다: ${chart}`,
      addslot: (chart) => `맞습니다. 이것까지 말하면 더 좋습니다: ${chart}`, addtrend: (past, at) => `맞습니다. 이전 값도 말하면 더 좋습니다: ${at}에 ${past}`,
    },
    slot: { below: '미만', above: '초과', every: (m) => (m % 60 ? `${m}분마다` : `${m / 60}시간마다`), left: '왼쪽', right: '오른쪽', held: '보류', given: '투여', due: '투여 예정', out: '제거', fail: '실패' },
    how: '비교하는 방법',
    howText: 'AI 모델도 점수도 쓰지 않습니다. 문장에서 차트에 있는 단어를 찾고, 숫자·시간·좌우를 가장 가까운 단어에 붙인 다음 차트와 비교합니다. 확실하지 않으면 판단하지 못했다고 말합니다. 아래 문장은 지금 이 화면에서 같은 코드로 비교한 결과입니다.',
    demo: { said: '말한 것', verdict: '결과', chart: '9번 침대 차트' },
    demoLines: ['혈압은 92에 54입니다.', '혈압은 118/70입니다.', '혈압은 90대입니다.', '오후 5시 라식스 투여했습니다.', '칼륨 3.1이고 밤 9시에 재검입니다.'],
    numbers: '얼마나 정확한가',
    limits: '하지 못하는 것',
    limitList: [
      '사실만 확인합니다. 말투, 순서, 태도는 보지 않으므로 교수자가 직접 들어야 합니다.',
      '단어 목록에 없는 표현은 놓칩니다. 예를 들어 영어로 “Her urine output has been good”은 아직 소변을 봤다는 뜻으로 읽지 못합니다.',
      '이 다섯 차트만 압니다. 실제 환자의 인계는 확인할 수 없고, 써서도 안 됩니다.',
      '음성 입력은 브라우저에 달려 있습니다. 잘못 알아들은 숫자도 틀림으로 표시되니 비교하기 전에 글을 확인하세요.',
    ],
    sources: '이유의 근거',
    sourcesText: '환자는 지어냈지만 “왜 중요한가”는 아래 공개 문서를 따랐습니다. 기관마다 지침이 다르므로 학교와 병동의 지침이 먼저입니다.',
    foot: '여기에 쓰거나 말한 내용을 Tellover는 저장하거나 보내지 않습니다.',
  },
};

/* What the chart says, in words: used in every message. */
export function chartValue(slot, topic, lang) {
  const w = T[lang].slot;
  switch (slot.kind) {
    case 'limit': return lang === 'ko' ? `${slot.value} ${w[slot.dir]}` : `${w[slot.dir]} ${slot.value}`;
    case 'interval': return w.every(slot.value);
    case 'choice': return w[slot.value];
    case 'qty': {
      if (slot.unit === 'person') return lang === 'ko' ? `${slot.value}명` : `${slot.value} person`;
      if (slot.unit === 'units') return lang === 'ko' ? `${slot.value}단위` : `${slot.value} units`;
      const unit = slot.at && READING[topic]?.show ? READING[topic].show : slot.unit || '';
      const value = READING[topic]?.digits ? slot.value.toFixed(READING[topic].digits) : slot.value;
      return `${value}${/^[%/]/.test(unit) ? '' : ' '}${unit}`.trim();
    }
    default: return String(slot.value);
  }
}

export function explain(result, fact, lang) {
  const say = T[lang].say;
  const { reason, said, slot, past, status } = result;
  const chart = slot && chartValue(slot, fact.topic, lang);
  if (reason === 'stale') return status === 'unclear' ? say.staleUnclear(said, chart) : say.stale(said, chart, past?.at);
  if (reason === 'opposite') return say.opposite(said, fact.label[lang]);
  if (reason === 'notsaid') return say.missing();
  if (reason === 'both') return say.both(said, chart, result.also);
  if (reason === 'novalue' || reason === 'addslot') return say[reason](chart);
  if (reason === 'addtrend') { const p = slot.past?.at(-1); return p ? say.addtrend(p.value, p.at) : ''; }
  return say[reason]?.(said, chart) ?? '';
}
