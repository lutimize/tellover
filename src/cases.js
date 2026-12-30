// Five fictional patients. The chart is the answer key: every fact below points at something
// that is printed on the chart, and readings take their value straight from the chart table.
//
// fact.level   must   = left out -> shown first (items on the Joint Commission hand-off content list,
//                       and anything that changed or is due next shift)
//              should = useful, listed after the must items
// fact.part    S, B, A or R: where it usually goes in an SBAR hand-off
// slot         what has to be said about it: a number, a side, a time, a status

const t = (en, ko) => ({ en, ko });
const qty = (value, unit, extra = {}) => ({ kind: 'qty', value, unit, ...extra });
const time = (value, extra = {}) => ({ kind: 'time', value, ...extra });
const side = (value) => ({ kind: 'choice', group: 'side', value });
const drug = (value, extra = {}) => ({ kind: 'choice', group: 'drug', value, ...extra });
const limit = (dir, value) => ({ kind: 'limit', dir, value });
const opt = { optional: true };

const CASES = [
  {
    id: 'hip', level: t('Start here', '처음'), bed: 4, handover: '19:00',
    who: t('71-year-old woman', '71세 여성'),
    reason: t('Right hip replacement yesterday', '어제 오른쪽 고관절 치환술'),
    header: [
      { text: t('Right total hip replacement, day 1 after surgery', '오른쪽 고관절 전치환술, 수술 후 1일'), facts: ['hip'] },
      { text: t('ALLERGY: penicillin (rash)', '알레르기: 페니실린 (발진)'), facts: ['allergy'], alert: true },
    ],
    times: ['08:00', '12:00', '16:00', '18:00'],
    obs: { bp: ['126/74', '122/70', '118/68', '120/70'], hr: [78, 80, 84, 80], rr: [16, 16, 16, 16], spo2: [97, 97, 96, 97], temp: [36.8, 36.9, 37.0, 36.9], pain: [3, 4, 6, 3] },
    labs: [],
    meds: [
      { text: t('Oxycodone 5 mg by mouth, as needed', '옥시코돈 5 mg 경구, 필요시'), state: t('given 16:10', '16:10 투여'), facts: ['oxy'] },
      { text: t('Acetaminophen 1 g by mouth', '아세트아미노펜 1 g 경구'), state: t('given 12:00', '12:00 투여'), facts: ['apap'] },
      { text: t('Enoxaparin 40 mg under the skin, once a day', '에녹사파린 40 mg 피하, 하루 1회'), state: t('DUE 20:00', '20:00 예정'), facts: ['enox'], due: true },
    ],
    notes: [
      { at: '11:00', text: t('Walked to the door with a frame and 1 person.', '보행기와 1명 보조로 문까지 보행.'), facts: ['walk'] },
      { at: '14:00', text: t('Urinary catheter removed.', '도뇨관 제거함.'), facts: ['catheter'] },
      { at: '15:00', text: t('Dizzy on standing, sat back down. Doctor informed.', '일어설 때 어지럽다고 하여 다시 앉음. 의사에게 알림.'), facts: ['dizzy'] },
      { at: '18:30', text: t('Has not passed urine since the catheter came out.', '도뇨관 제거 후 아직 소변을 보지 못함.'), facts: ['void'] },
    ],
    orders: [
      { text: t('Bladder scan at 20:00 if no urine passed', '소변을 못 보면 20:00에 방광 스캔'), facts: ['scan'] },
    ],
    facts: [
      { id: 'hip', topic: 'hip', part: 'S', level: 'must', slots: [side('right')], label: t('Right hip replacement', '오른쪽 고관절 치환술'), why: t('The side matters for moving, positioning and wound checks.', '체위 변경, 이동, 상처 확인에 어느 쪽인지가 중요합니다.') },
      { id: 'allergy', topic: 'penicillin', near: ['allergy'], deniedBy: { topic: 'allergy', negated: true }, part: 'B', level: 'must', present: true, label: t('Penicillin allergy', '페니실린 알레르기'), why: t('Allergies are on the Joint Commission hand-off list.', '알레르기는 Joint Commission 인수인계 필수 항목입니다.'), src: 'jc58' },
      { id: 'catheter', topic: 'catheter', part: 'A', level: 'must', slots: [{ kind: 'choice', group: 'device', value: 'out' }, time('14:00', opt)], label: t('Catheter out at 14:00', '14:00 도뇨관 제거'), why: t('The clock for passing urine starts here.', '자가 배뇨를 확인할 시간이 여기서 시작됩니다.'), src: 'tov' },
      { id: 'void', topic: 'void', part: 'A', level: 'must', present: false, label: t('No urine passed since then', '그 뒤로 소변을 못 봄'), why: t('Four to six hours without urine calls for a bladder scan.', '제거 후 4~6시간 소변이 없으면 방광 스캔 대상입니다.'), src: 'tov' },
      { id: 'dizzy', topic: 'dizzy', part: 'A', level: 'must', present: true, slots: [time('15:00', opt)], label: t('Dizzy on standing', '일어설 때 어지러움'), why: t('She can fall the next time she gets up.', '다음에 일어날 때 낙상할 수 있습니다.'), src: 'steadi' },
      { id: 'oxy', topic: 'oxycodone', part: 'B', level: 'must', slots: [qty(5, 'mg'), time('16:10', opt)], label: t('Oxycodone 5 mg at 16:10', '16:10 옥시코돈 5 mg'), why: t('The next nurse needs dose and time before giving more.', '다음 투여 전에 용량과 시간을 알아야 합니다.'), src: 'jc58' },
      { id: 'enox', topic: 'enoxaparin', part: 'R', level: 'must', slots: [qty(40, 'mg', opt), time('20:00'), drug('due', opt)], label: t('Enoxaparin 40 mg due 20:00', '20:00 에녹사파린 40 mg 예정'), why: t('It falls in the next shift. A blood thinner must be neither missed nor doubled.', '다음 근무 시간에 있습니다. 항응고제는 빠져도, 두 번 들어가도 안 됩니다.'), src: 'enox' },
      { id: 'scan', topic: 'bladderscan', part: 'R', level: 'must', slots: [time('20:00')], label: t('Bladder scan at 20:00 if no urine', '소변 없으면 20:00 방광 스캔'), why: t('A task with a time on it. Without you nobody knows it exists.', '시간이 정해진 할 일입니다. 말하지 않으면 아무도 모릅니다.'), src: 'tov' },
      { id: 'pain', topic: 'pain', reading: true, part: 'A', level: 'should', trend: true, label: t('Pain now 3', '현재 통증 3'), why: t('It shows whether the 16:10 dose worked.', '16:10 투여가 효과 있었는지 보여 줍니다.') },
      { id: 'walk', topic: 'walk', part: 'A', level: 'should', slots: [qty(1, 'person')], label: t('Walks with 1 person', '1명 보조로 보행'), why: t('Tells the next shift how many hands she needs.', '다음 근무자가 몇 명이 필요한지 알 수 있습니다.') },
      { id: 'apap', topic: 'acetaminophen', part: 'B', level: 'extra', slots: [qty(1, 'g', opt), time('12:00', opt)], label: t('Acetaminophen 1 g at 12:00', '12:00 아세트아미노펜 1 g') },
    ],
  },
  {
    id: 'heart', level: t('Core', '기본'), bed: 9, handover: '19:00',
    who: t('68-year-old man', '68세 남성'),
    reason: t('Heart failure, blood pressure falling', '심부전, 혈압이 떨어지는 중'),
    header: [
      { text: t('Heart failure, admitted 2 days ago with breathlessness and swollen legs', '심부전, 2일 전 호흡곤란과 다리 부종으로 입원'), facts: ['hf'] },
      { text: t('No known drug allergies', '알려진 약물 알레르기 없음'), facts: ['allergy'] },
    ],
    times: ['08:00', '12:00', '16:00', '18:00'],
    obs: { bp: ['118/70', '112/66', '98/58', '92/54'], hr: [88, 90, 96, 98], rr: [20, 20, 20, 20], spo2: [94, 94, 93, 94], oxygen: [2, 2, 2, 2], temp: [36.6, 36.7, 36.6, 36.7] },
    labs: [{ topic: 'potassium', at: ['06:00', '16:30'], values: [3.8, 3.1] }],
    meds: [
      { text: t('Furosemide 40 mg IV, 09:00', '푸로세미드 40 mg 정맥, 09:00'), state: t('given', '투여'), facts: [] },
      { text: t('Furosemide 40 mg IV, 17:00', '푸로세미드 40 mg 정맥, 17:00'), state: t('HELD by doctor, low blood pressure', '의사 지시로 보류, 저혈압'), facts: ['furo'], due: true },
      { text: t('Potassium chloride 40 mmol by mouth', '염화칼륨 40 mmol 경구'), state: t('given 17:30', '17:30 투여'), facts: ['kcl'] },
    ],
    notes: [
      { at: '16:40', text: t('Lab called: potassium low. Doctor informed.', '검사실 전화: 칼륨 낮음. 의사에게 알림.'), facts: [] },
      { at: '18:00', text: t('Has drunk 900 mL so far today.', '오늘 현재까지 900 mL 섭취.'), facts: ['intake'] },
    ],
    orders: [
      { text: t('Repeat potassium at 21:00', '21:00 칼륨 재검'), facts: ['krepeat'] },
      { text: t('Call the doctor if systolic is below 90', '수축기 혈압 90 미만이면 의사에게 보고'), facts: ['call'] },
      { text: t('Fluid limit 1.5 L a day', '수분 제한 하루 1.5 L'), facts: ['fluid'] },
    ],
    alsoOnChart: ['leg'],
    facts: [
      { id: 'hf', topic: 'heartfailure', part: 'S', level: 'must', present: true, label: t('Heart failure', '심부전'), why: t('Why he is here. It frames everything else.', '입원 이유입니다. 나머지 정보의 틀이 됩니다.'), src: 'jc58' },
      { id: 'bp', topic: 'bp', reading: true, part: 'S', level: 'must', trend: true, label: t('Blood pressure now 92/54', '현재 혈압 92/54'), why: t('It fell all shift and is 2 points above the call line.', '근무 내내 떨어졌고 보고 기준보다 2 높을 뿐입니다.'), src: 'news2' },
      { id: 'furo', topic: 'furosemide', part: 'B', level: 'must', slots: [drug('held'), time('17:00', opt)], label: t('17:00 furosemide was held', '17:00 푸로세미드 보류'), why: t('If this is left out, someone may give it to catch up.', '빠뜨리면 누군가 밀린 약으로 알고 줄 수 있습니다.'), src: 'jc58' },
      { id: 'k', topic: 'potassium', reading: true, part: 'A', level: 'must', trend: true, label: t('Potassium 3.1 (was 3.8)', '칼륨 3.1 (이전 3.8)'), why: t('Low potassium can disturb the heart rhythm. Furosemide lowers it.', '저칼륨은 심장 리듬에 영향을 줍니다. 푸로세미드가 칼륨을 낮춥니다.'), src: 'potassium' },
      { id: 'krepeat', topic: 'recheck', near: ['potassium', 'kcl'], part: 'R', level: 'must', slots: [time('21:00')], label: t('Repeat potassium at 21:00', '21:00 칼륨 재검'), why: t('A timed task in the next shift.', '다음 근무 시간에 있는 할 일입니다.'), src: 'jc58' },
      { id: 'call', topic: 'bp', part: 'R', level: 'must', slots: [limit('below', 90)], label: t('Call if systolic is below 90', '수축기 90 미만이면 보고'), why: t('The plan for “what if”: contingency plans are on the hand-off list.', '“만약”에 대한 계획입니다. 대비 계획은 인수인계 필수 항목입니다.'), src: 'jc58' },
      { id: 'kcl', topic: 'kcl', part: 'B', level: 'should', slots: [qty(40, 'mmol'), time('17:30', opt)], label: t('Potassium 40 mmol given 17:30', '17:30 칼륨 40 mmol 투여'), why: t('So nobody gives it twice.', '중복 투여를 막습니다.') },
      { id: 'fluid', topic: 'fluidlimit', part: 'R', level: 'should', slots: [qty(1.5, 'L')], label: t('Fluid limit 1.5 L a day', '수분 제한 하루 1.5 L'), why: t('It still applies overnight.', '밤에도 계속 적용됩니다.') },
      { id: 'intake', topic: 'intake', part: 'A', level: 'should', slots: [qty(900, 'mL')], label: t('900 mL drunk so far', '현재까지 900 mL 섭취'), why: t('Tells the next shift how much is left of the limit.', '제한량이 얼마 남았는지 알 수 있습니다.') },
      { id: 'allergy', topic: 'allergy', part: 'B', level: 'should', present: false, label: t('No known drug allergies', '알려진 약물 알레르기 없음'), why: t('Say “none” out loud. Silence is not the same as none.', '“없음”도 말로 전합니다. 말하지 않은 것과 없는 것은 다릅니다.'), src: 'jc58' },
    ],
  },
  {
    id: 'sugar', level: t('Core', '기본'), bed: 12, handover: '19:00',
    who: t('58-year-old woman', '58세 여성'),
    reason: t('Infected foot ulcer, diabetes on insulin', '발 궤양 감염, 인슐린 쓰는 당뇨병'),
    header: [
      { text: t('Infected ulcer, left foot. Type 2 diabetes on insulin', '왼쪽 발 궤양 감염. 인슐린 치료 중인 2형 당뇨병'), facts: ['foot'] },
      { text: t('ALLERGY: sulfa drugs (hives)', '알레르기: 설파제 (두드러기)'), facts: ['allergy'], alert: true },
    ],
    times: ['08:00', '12:00', '16:00', '18:00'],
    obs: { bp: ['134/80', '130/78', '132/76', '128/78'], hr: [84, 82, 96, 84], rr: [16, 16, 18, 16], spo2: [98, 97, 98, 98], temp: [37.4, 37.2, 37.3, 37.1] },
    labs: [{ topic: 'glucose', at: ['07:30', '11:30', '16:30', '16:45', '18:00'], values: [142, 168, 58, 84, 126], facts: { 2: 'low' } }],
    meds: [
      { text: t('Insulin glargine, tonight 14 units (was 18, changed by doctor)', '인슐린 글라진, 오늘 밤 14단위 (18단위에서 의사가 변경)'), state: t('DUE 21:00', '21:00 예정'), facts: ['glargine'], due: true },
      { text: t('Cefazolin 1 g IV', '세파졸린 1 g 정맥'), state: t('next 22:00', '다음 22:00'), facts: ['cefazolin'], due: true },
    ],
    notes: [
      { at: '12:15', text: t('Ate very little lunch after the 11:45 mealtime insulin.', '11:45 식사 인슐린 후 점심을 거의 먹지 못함.'), facts: [] },
      { at: '16:30', text: t('Shaky and sweating, glucose 58. Gave 15 g glucose by mouth.', '떨림과 식은땀, 혈당 58. 포도당 15 g 경구로 줌.'), facts: ['carbs'] },
      { at: '17:45', text: t('Ate half of dinner. Doctor informed about the low.', '저녁 절반 섭취. 저혈당을 의사에게 알림.'), facts: [] },
    ],
    orders: [
      { text: t('Check glucose at 21:00, before the insulin', '21:00 인슐린 전에 혈당 측정'), facts: ['recheck'] },
      { text: t('Call the doctor if glucose is below 70', '혈당 70 미만이면 의사에게 보고'), facts: ['call'] },
    ],
    alsoOnChart: ['diabetes', 'lispro'],
    facts: [
      { id: 'low', topic: 'glucose', part: 'S', level: 'must', slots: [qty(58, 'mg/dL'), time('16:30', opt)], label: t('Glucose fell to 58 at 16:30', '16:30 혈당 58로 저하'), why: t('Below 70 mg/dL is low. It can happen again tonight.', '70 mg/dL 미만은 저혈당입니다. 밤에 다시 올 수 있습니다.'), src: 'lowsugar' },
      { id: 'glucose', topic: 'glucose', reading: true, part: 'A', level: 'must', label: t('Glucose now 126 (18:00)', '현재 혈당 126 (18:00)'), why: t('The latest value, not the scary one, is where the next shift starts.', '다음 근무는 놀란 값이 아니라 최신 값에서 시작합니다.'), src: 'jc58' },
      { id: 'allergy', topic: 'sulfa', near: ['allergy'], deniedBy: { topic: 'allergy', negated: true }, part: 'B', level: 'must', present: true, label: t('Sulfa allergy', '설파제 알레르기'), why: t('Allergies are on the Joint Commission hand-off list.', '알레르기는 Joint Commission 인수인계 필수 항목입니다.'), src: 'jc58' },
      { id: 'foot', topic: 'foot', part: 'S', level: 'must', slots: [side('left')], label: t('Ulcer on the left foot', '왼쪽 발 궤양'), why: t('The side matters for the dressing and for pressure relief.', '드레싱과 압력 완화에 어느 쪽인지가 중요합니다.') },
      { id: 'glargine', topic: 'glargine', part: 'R', level: 'must', slots: [qty(14, 'units', { past: [{ value: 18 }] }), time('21:00', opt)], label: t('Glargine 14 units at 21:00, not 18', '21:00 글라진 14단위 (18단위 아님)'), why: t('The dose changed today. The old one may cause another low.', '오늘 용량이 바뀌었습니다. 이전 용량은 다시 저혈당을 부를 수 있습니다.'), src: 'jc58' },
      { id: 'recheck', topic: 'recheck', near: ['glucose'], part: 'R', level: 'must', slots: [time('21:00')], label: t('Check glucose at 21:00', '21:00 혈당 측정'), why: t('It has to happen before the insulin.', '인슐린보다 먼저 해야 합니다.'), src: 'jc58' },
      { id: 'call', topic: 'glucose', part: 'R', level: 'must', slots: [limit('below', 70)], label: t('Call if glucose is below 70', '혈당 70 미만이면 보고'), why: t('The plan for “what if”.', '“만약”에 대한 계획입니다.'), src: 'lowsugar' },
      { id: 'carbs', topic: 'carbs', part: 'B', level: 'should', slots: [qty(15, 'g')], label: t('15 g glucose given', '포도당 15 g 투여'), why: t('What was done, so the recovery makes sense.', '무엇을 했는지 알아야 회복이 이해됩니다.'), src: 'lowsugar' },
      { id: 'cefazolin', topic: 'cefazolin', part: 'R', level: 'should', slots: [qty(1, 'g', opt), time('22:00')], label: t('Cefazolin 1 g next at 22:00', '다음 세파졸린 1 g 22:00'), why: t('A dose in the next shift.', '다음 근무 시간의 투약입니다.') },
    ],
  },
  {
    id: 'sepsis', level: t('Hard', '어려움'), bed: 15, handover: '19:00',
    who: t('79-year-old man', '79세 남성'),
    reason: t('Pneumonia, getting worse since 16:00', '폐렴, 16:00부터 악화'),
    header: [
      { text: t('Pneumonia, right lower lobe. Admitted yesterday', '폐렴, 우하엽. 어제 입원'), facts: ['pneumonia'] },
      { text: t('Full code. No known drug allergies', '심폐소생술 시행 대상. 약물 알레르기 없음'), facts: ['code', 'allergy'] },
    ],
    times: ['08:00', '12:00', '16:00', '18:00'],
    obs: { bp: ['128/76', '124/72', '110/64', '98/58'], hr: [88, 92, 106, 118], rr: [18, 20, 24, 26], spo2: [95, 94, 91, 92], oxygen: [2, 2, 2, 4], temp: [37.4, 37.8, 38.6, 38.9] },
    labs: [{ topic: 'lactate', at: ['17:45'], values: [3.2] }],
    meds: [
      { text: t('Ceftriaxone 2 g IV', '세프트리악손 2 g 정맥'), state: t('started 17:55', '17:55 시작'), facts: ['ceftriaxone'] },
      { text: t("Ringer's lactate 500 mL bolus", '하트만 수액 500 mL 볼루스'), state: t('finished 18:30', '18:30 종료'), facts: ['bolus'] },
    ],
    notes: [
      { at: '17:15', text: t('New confusion: does not know where he is. Doctor called.', '새로 생긴 혼돈: 여기가 어디인지 모름. 의사 호출.'), facts: ['confusion'] },
      { at: '17:40', text: t('Blood cultures taken before the antibiotic.', '항생제 투여 전에 혈액배양 채취.'), facts: ['cultures'] },
    ],
    orders: [
      { text: t('Repeat lactate at 19:45', '19:45 젖산 재검'), facts: ['relactate'] },
      { text: t('Vital signs every 30 minutes', '활력징후 30분마다'), facts: ['obs30'] },
      { text: t('Rapid response if systolic is below 90', '수축기 90 미만이면 신속대응팀 호출'), facts: ['call'] },
    ],
    alsoOnChart: ['sepsis'],
    facts: [
      { id: 'pneumonia', topic: 'pneumonia', part: 'S', level: 'must', slots: [side('right')], label: t('Pneumonia, right lower lobe', '우하엽 폐렴'), why: t('Why he is here, and which lung to listen to first.', '입원 이유이고, 어느 쪽 폐를 먼저 들어야 하는지입니다.') },
      { id: 'confusion', topic: 'confusion', part: 'S', level: 'must', present: true, slots: [time('17:15', opt)], label: t('New confusion since 17:15', '17:15부터 새로운 혼돈'), why: t('New confusion alone scores 3 on NEWS2 and calls for urgent review.', '새로운 혼돈만으로 NEWS2 3점이며 긴급 평가 대상입니다.'), src: 'news2' },
      { id: 'bp', topic: 'bp', reading: true, part: 'A', level: 'must', trend: true, label: t('Blood pressure now 98/58', '현재 혈압 98/58'), why: t('It fell from 128/76 in one shift.', '한 근무 동안 128/76에서 떨어졌습니다.'), src: 'news2' },
      { id: 'rr', topic: 'rr', reading: true, part: 'A', level: 'must', trend: true, label: t('Respiratory rate now 26', '현재 호흡수 26'), why: t('25 or more is a red score on NEWS2.', '25회 이상은 NEWS2 위험 점수입니다.'), src: 'news2' },
      { id: 'oxygen', topic: 'oxygen', reading: true, part: 'A', level: 'must', label: t('Oxygen now 4 L/min (was 2)', '현재 산소 4 L/분 (이전 2)'), why: t('92% on 4 litres is worse than 95% on 2.', '4 L에서 92%는 2 L에서 95%보다 나쁩니다.'), src: 'news2' },
      { id: 'lactate', topic: 'lactate', reading: true, part: 'A', level: 'must', label: t('Lactate 3.2', '젖산 3.2'), why: t('Above 2 mmol/L it should be measured again.', '2 mmol/L를 넘으면 다시 측정해야 합니다.'), src: 'ssc' },
      { id: 'ceftriaxone', topic: 'ceftriaxone', part: 'B', level: 'must', slots: [qty(2, 'g'), time('17:55', opt)], label: t('Ceftriaxone 2 g at 17:55', '17:55 세프트리악손 2 g'), why: t('Says that treatment has started, and when.', '치료가 시작됐고 언제인지 알려 줍니다.'), src: 'ssc' },
      { id: 'relactate', topic: 'recheck', near: ['lactate'], part: 'R', level: 'must', slots: [time('19:45')], label: t('Repeat lactate at 19:45', '19:45 젖산 재검'), why: t('Due 45 minutes after you go home.', '퇴근 45분 뒤에 해야 하는 일입니다.'), src: 'ssc' },
      { id: 'call', topic: 'bp', part: 'R', level: 'must', slots: [limit('below', 90)], label: t('Rapid response if systolic is below 90', '수축기 90 미만이면 신속대응팀'), why: t('The plan for “what if”.', '“만약”에 대한 계획입니다.'), src: 'jc58' },
      { id: 'obs30', topic: 'obscheck', part: 'R', level: 'must', slots: [{ kind: 'interval', value: 30 }], label: t('Vital signs every 30 minutes', '활력징후 30분마다'), why: t('The usual round would be far too slow for him.', '평소 측정 간격으로는 너무 늦습니다.'), src: 'news2' },
      { id: 'cultures', topic: 'cultures', part: 'B', level: 'should', slots: [time('17:40', opt)], label: t('Blood cultures taken 17:40', '17:40 혈액배양 채취'), why: t('So nobody repeats them or thinks they were missed.', '중복 채취나 누락 오해를 막습니다.'), src: 'ssc' },
      { id: 'bolus', topic: 'bolus', part: 'B', level: 'should', slots: [qty(500, 'mL')], label: t('500 mL fluid bolus finished', '수액 500 mL 볼루스 종료'), why: t('His pressure is low even after fluid.', '수액을 준 뒤에도 혈압이 낮습니다.') },
      { id: 'hr', topic: 'hr', reading: true, part: 'A', level: 'should', trend: true, label: t('Heart rate now 118', '현재 심박수 118'), why: t('It rose all shift.', '근무 내내 올랐습니다.') },
      { id: 'spo2', topic: 'spo2', reading: true, part: 'A', level: 'should', label: t('Oxygen saturation now 92%', '현재 산소포화도 92%'), why: t('Say it together with the litres of oxygen.', '산소 유량과 함께 말합니다.') },
      { id: 'temp', topic: 'temp', reading: true, part: 'A', level: 'should', label: t('Temperature now 38.9 °C', '현재 체온 38.9 °C'), why: t('Still rising.', '계속 오르고 있습니다.') },
      { id: 'code', topic: 'codestatus', deniedBy: { topic: 'dnr', negated: false }, part: 'B', level: 'should', present: true, label: t('Full code', '심폐소생술 시행 대상'), why: t('Code status is on the hand-off list. He may need it tonight.', '소생술 여부는 인수인계 필수 항목입니다. 오늘 밤 필요할 수 있습니다.'), src: 'jc58' },
      { id: 'allergy', topic: 'allergy', part: 'B', level: 'should', present: false, label: t('No known drug allergies', '알려진 약물 알레르기 없음'), why: t('Say “none” out loud.', '“없음”도 말로 전합니다.'), src: 'jc58' },
    ],
  },
  {
    id: 'stroke', level: t('Hard', '어려움'), bed: 2, handover: '19:00',
    who: t('66-year-old woman', '66세 여성'),
    reason: t('Stroke: two sides to keep apart', '뇌졸중: 좌우를 헷갈리기 쉬운 환자'),
    header: [
      { text: t('Ischemic stroke, right side of the brain. Admitted yesterday', '허혈성 뇌졸중, 우측 뇌. 어제 입원'), facts: ['stroke'] },
      { text: t('Left arm and leg weak. No known drug allergies', '왼쪽 팔다리 위약. 약물 알레르기 없음'), facts: ['weak', 'allergy'] },
    ],
    times: ['08:00', '12:00', '16:00', '18:00'],
    obs: { gcs: [15, 15, 14, 13], bp: ['172/90', '168/88', '176/94', '178/92'], hr: [76, 78, 80, 82], rr: [16, 16, 16, 16], spo2: [96, 96, 95, 96], temp: [36.9, 36.8, 37.0, 37.0] },
    labs: [],
    meds: [
      { text: t('Apixaban 5 mg by mouth (home medicine)', '아픽사반 5 mg 경구 (집에서 먹던 약)'), state: t('HELD since admission', '입원 후 보류'), facts: ['apixaban'], due: true },
      { text: t('Normal saline 75 mL an hour IV', '생리식염수 시간당 75 mL 정맥'), state: t('running', '투여 중'), facts: ['saline'] },
    ],
    notes: [
      { at: '13:20', text: t('Slid from the chair to the floor. No head injury, no pain. Doctor examined her.', '의자에서 바닥으로 미끄러짐. 머리 부상 없음, 통증 없음. 의사가 진찰함.'), facts: ['fall'] },
      { at: '15:00', text: t('Swallow screen failed: coughed on water.', '연하 선별검사 실패: 물에 사레들림.'), facts: ['swallow'] },
      { at: '18:00', text: t('Sleepier than this morning. Doctor informed.', '아침보다 졸려 함. 의사에게 알림.'), facts: [] },
    ],
    orders: [
      { text: t('Nothing by mouth', '금식'), facts: ['npo'] },
      { text: t('Neuro checks every 2 hours, next at 20:00', '신경학적 사정 2시간마다, 다음 20:00'), facts: ['neuro'] },
      { text: t('Call the doctor if systolic is above 220', '수축기 220 초과면 의사에게 보고'), facts: ['call'] },
      { text: t('Speech therapist tomorrow 09:00', '언어치료사 내일 09:00'), facts: ['speech'] },
    ],
    alsoOnChart: ['leg', 'drowsy'],
    facts: [
      { id: 'stroke', topic: 'stroke', part: 'S', level: 'must', slots: [side('right')], label: t('Stroke on the right side of the brain', '우측 뇌의 뇌졸중'), why: t('Right brain, left body. Mixing them up is the classic slip.', '뇌는 오른쪽, 몸은 왼쪽입니다. 가장 흔히 바뀌는 부분입니다.') },
      { id: 'weak', topic: 'arm', part: 'S', level: 'must', slots: [side('left')], label: t('Left arm and leg weak', '왼쪽 팔다리 위약'), why: t('It decides how she is moved and which arm to protect.', '이동 방법과 보호할 팔을 정합니다.') },
      { id: 'gcs', topic: 'gcs', reading: true, part: 'A', level: 'must', trend: true, label: t('GCS now 13 (was 15)', '현재 GCS 13 (이전 15)'), why: t('A falling score can mean the stroke is getting worse.', '점수가 떨어지면 뇌졸중이 악화되는 것일 수 있습니다.'), src: 'news2' },
      { id: 'swallow', topic: 'swallow', part: 'A', level: 'must', slots: [{ kind: 'choice', group: 'passfail', value: 'fail' }, time('15:00', opt)], label: t('Swallow screen failed', '연하 선별검사 실패'), why: t('The reason for the next line.', '다음 항목의 이유입니다.'), src: 'dysphagia' },
      { id: 'npo', topic: 'npo', deniedBy: { topic: 'eating', negated: false }, part: 'R', level: 'must', present: true, label: t('Nothing by mouth', '금식'), why: t('One glass of water or one tablet can end up in her lungs.', '물 한 잔이나 알약 하나가 폐로 들어갈 수 있습니다.'), src: 'dysphagia' },
      { id: 'apixaban', topic: 'apixaban', part: 'B', level: 'must', slots: [drug('held')], label: t('Apixaban is held', '아픽사반 보류'), why: t('A blood thinner that must not be restarted by habit.', '습관적으로 다시 주면 안 되는 항응고제입니다.'), src: 'jc58' },
      { id: 'fall', topic: 'fall', part: 'B', level: 'must', present: true, slots: [time('13:20', opt)], label: t('Slid to the floor at 13:20', '13:20 바닥으로 미끄러짐'), why: t('She may fall again, and a late head injury has to be watched for.', '다시 낙상할 수 있고, 늦게 나타나는 머리 손상도 살펴야 합니다.'), src: 'steadi' },
      { id: 'neuro', topic: 'neuro', part: 'R', level: 'must', slots: [{ kind: 'interval', value: 120, optional: true }, time('20:00')], label: t('Next neuro check at 20:00', '다음 신경학적 사정 20:00'), why: t('One hour after you leave.', '퇴근 1시간 뒤입니다.') },
      { id: 'call', topic: 'bp', part: 'R', level: 'must', slots: [limit('above', 220)], label: t('Call if systolic is above 220', '수축기 220 초과면 보고'), why: t('178 looks alarming. The order says when to act.', '178은 높아 보입니다. 언제 움직일지는 지시에 있습니다.'), src: 'jc58' },
      { id: 'bp', topic: 'bp', reading: true, part: 'A', level: 'should', label: t('Blood pressure now 178/92', '현재 혈압 178/92'), why: t('Say it together with the limit.', '보고 기준과 함께 말합니다.') },
      { id: 'speech', topic: 'speech', part: 'R', level: 'should', slots: [time('09:00', opt)], label: t('Speech therapist tomorrow 09:00', '언어치료사 내일 09:00'), why: t('When eating will be looked at again.', '식사 여부를 다시 평가하는 때입니다.') },
      { id: 'saline', topic: 'saline', part: 'B', level: 'should', slots: [qty(75, 'mL')], label: t('Saline 75 mL an hour', '식염수 시간당 75 mL'), why: t('Her only fluid while she cannot drink.', '마시지 못하는 동안 유일한 수분입니다.') },
      { id: 'allergy', topic: 'allergy', part: 'B', level: 'should', present: false, label: t('No known drug allergies', '알려진 약물 알레르기 없음'), why: t('Say “none” out loud.', '“없음”도 말로 전합니다.'), src: 'jc58' },
    ],
  },
];

/* Readings take their answer from the chart table: the last value counts, earlier ones are “past”. */

export const READING = {
  bp: { name: t('Blood pressure', '혈압'), unit: 'mmHg', kind: 'bp' },
  hr: { name: t('Heart rate', '심박수'), unit: 'bpm' },
  rr: { name: t('Respiratory rate', '호흡수'), unit: 'bpm', show: '/min' },
  spo2: { name: t('Oxygen saturation', '산소포화도'), unit: '%' },
  oxygen: { name: t('Oxygen given', '산소 투여'), unit: 'L/min' },
  temp: { name: t('Temperature', '체온'), unit: '°C', digits: 1 },
  pain: { name: t('Pain, 0 to 10', '통증, 0~10'), unit: '' },
  gcs: { name: t('GCS, 3 to 15', 'GCS, 3~15'), unit: '' },
  potassium: { name: t('Potassium', '칼륨'), unit: 'mmol', show: 'mmol/L' },
  glucose: { name: t('Glucose', '혈당'), unit: 'mg/dL' },
  lactate: { name: t('Lactate', '젖산'), unit: 'mmol', show: 'mmol/L' },
};

function readingSlot(topic, times, values) {
  const { kind = 'qty', unit } = READING[topic];
  const past = values.slice(0, -1).map((value, i) => ({ value, at: times[i] })).filter((p) => p.value !== values.at(-1)).reverse();
  return { kind, value: values.at(-1), unit, at: times.at(-1), past };
}

for (const c of CASES) {
  const rows = [...Object.entries(c.obs).map(([topic, values]) => ({ topic, at: c.times, values })), ...c.labs];
  for (const { topic, at, values } of rows) {
    const slot = readingSlot(topic, at, values);
    const fact = c.facts.find((f) => f.topic === topic && f.reading);
    if (fact) fact.slots = [slot];
    else c.facts.push({ id: `row-${topic}`, topic, reading: true, part: 'A', level: 'extra', slots: [slot], label: { en: `${READING[topic].name.en} ${slot.value}`, ko: `${READING[topic].name.ko} ${slot.value}` } });
  }
}

export { CASES };
