// Words the checker knows. Add a synonym here and every case can use it.
// `en` / `ko` are regular expressions. `none` marks phrases that already mean "none" (NKDA).
// `qty.dims` says which units a word accepts and how to convert them to the chart's unit.

export const UNITS = {
  mcg: { re: /^\s*-?(?:mcg|µg|ug|micrograms?|마이크로그램)/i, dim: 'mass', factor: 0.001 },
  'mg/dL': { re: /^\s*(?:mg\s*\/\s*dl|milligrams? per decilit(?:er|re))/i, dim: 'mgdl', factor: 1 },
  mg: { re: /^\s*-?(?:mg|milligrams?|밀리그램|미리그램)(?![a-z])/i, dim: 'mass', factor: 1 },
  g: { re: /^\s*-?(?:g|grams?|그램)(?![a-z])/i, dim: 'mass', factor: 1000 },
  kg: { re: /^\s*-?(?:kg|kilos?|kilograms?|킬로(?:그램)?)(?![a-z])/i, dim: 'weight', factor: 1 },
  'L/min': { re: /^\s*-?(?:l|lit(?:er|re)s?|리터)\s*(?:\/|per\b|a\b)?\s*(?:min(?:ute)?|분)/i, dim: 'flow', factor: 1 },
  mL: { re: /^\s*-?(?:ml|mls|cc|millilit(?:er|re)s?|밀리리터|미리)(?![a-z])/i, dim: 'vol', factor: 1 },
  L: { re: /^\s*-?(?:l|lit(?:er|re)s?|리터)(?![a-z])/i, dim: 'vol', factor: 1000 },
  '%': { re: /^\s*(?:%|per ?cent|퍼센트|프로)/i, dim: 'percent', factor: 1 },
  '°C': { re: /^\s*(?:°\s*c?|degrees?(?: c(?:elsius)?)?|c|celsius|도)(?![a-z])/i, dim: 'temp', factor: 1, convert: (n) => (n > 60 ? (n - 32) / 1.8 : n) },
  '°F': { re: /^\s*(?:°\s*f|degrees? f(?:ahrenheit)?|f|fahrenheit)(?![a-z])/i, dim: 'temp', factor: 1, convert: (n) => (n - 32) / 1.8 },
  mmol: { re: /^\s*-?(?:mmol(?:s|\/l)?|millimol(?:e|es|ar)?(?: per lit(?:er|re))?|meqs?(?:\/l)?|밀리몰)(?![a-z])/i, dim: 'mmol', factor: 1 },
  units: { re: /^\s*-?(?:units?|iu|단위|유닛)(?![a-z])/i, dim: 'units', factor: 1 },
  bpm: { re: /^\s*(?:bpm|beats?(?: (?:a|per) min(?:ute)?)?|breaths?(?: (?:a|per) min(?:ute)?)?|회)(?![a-z])/i, dim: 'rate', factor: 1 },
  mmHg: { re: /^\s*mm\s?hg/i, dim: 'mmhg', factor: 1 },
  person: { re: /^\s*-?(?:persons?|people|assists?|nurses?|helpers?|명|인)(?![a-z])/i, dim: 'people', factor: 1 },
  // recognised so that nobody mistakes them for a reading
  other: { re: /^\s*-?(?:cm|mm|metres?|meters?|days?|weeks?|years?(?:[\s-]old)?|yo|y\/o|hours?|hrs?|h|min(?:ute)?s?|times|doses?|out of|살|세|일|년|시간|분|번째|가지)(?![a-z])/i, dim: 'other', factor: 1 },
};

const drug = (en, ko, extra = {}) => ({ en, ko, flag: 'drug', choices: ['drug'], qty: { dims: { mass: 1, vol: 1, units: 1, mmol: 1 }, range: [0.1, 5000] }, ...extra });
const rate = (en, ko, range) => ({ en, ko, qty: { dims: { rate: 1 }, range } });
const body = (en, ko, extra = {}) => ({ en, ko, flag: 'body', choices: ['side'], ...extra });

export const TOPICS = {
  // readings
  bp: { en: ['(?:lying |standing )?blood pressure', 'bp', 'systolic(?: blood pressure| bp| pressure)?', 'pressure'], ko: ['수축기\\s*혈압', '혈압', '수축기'], bp: true, qty: { dims: { mmhg: 1 }, range: [40, 280] } },
  hr: { ...rate(['heart ?rate', 'hr', 'pulse(?: rate)?', 'tachy(?:cardic)?'], ['심박수?', '맥박수?'], [25, 250]), limit: true },
  rr: { ...rate(['resp(?:iratory|iration)?s?(?: rate)?', 'rr', 'breathing rate', 'breathing at'], ['호흡수', '호흡'], [4, 70]), limit: true },
  spo2: { en: ['spo2', 'sp o2', 'sa ?o2', 'sats?', 'saturations?', 'o2 sats?', 'oxygen sat(?:uration)?s?'], ko: ['산소\\s*포화도', '포화도', '새츄레이션'], qty: { dims: { percent: 1 }, range: [50, 100] }, limit: true },
  temp: { en: ['temp(?:erature)?', 'febrile at', 't(?= ?\\d)'], ko: ['체온', '열(?=이|은|\\s)'], qty: { dims: { temp: 1 }, range: [33, 43], fahrenheit: [93, 108] }, limit: true },
  pain: { en: ['pain(?: score)?'], ko: ['통증', 'NRS'], qty: { dims: { other: 1 }, range: [0, 10] }, small: true },
  gcs: { en: ['gcs', 'glasgow(?: coma)?(?: scale| score)?'], ko: ['GCS'], qty: { dims: {}, range: [3, 15] }, limit: true, small: true },
  glucose: { en: ['(?:blood )?(?:glucose|sugar)s?(?: level)?', 'bgl?', 'bst'], ko: ['혈당', 'BST'], qty: { dims: { mgdl: 1 }, range: [15, 900] }, limit: true },
  potassium: { en: ['potassium(?: level)?', 'k\\+?'], ko: ['칼륨(?:\\s*수치)?', '포타슘', 'K\\+?(?=[가는은이]|\\s)'], qty: { dims: { mmol: 1 }, range: [1.5, 9] }, limit: true },
  lactate: { en: ['lactate', 'lactic acid'], ko: ['젖산', '락테이트'], qty: { dims: { mmol: 1 }, range: [0.2, 25] }, limit: true },
  weight: { en: ['weigh(?:t|s|ed|ing)?'], ko: ['체중', '몸무게'], qty: { dims: { weight: 1 }, range: [30, 250] } },
  oxygen: { en: ['oxygen', 'o2', 'nasal (?:cannula|prongs)', 'nc', 'on(?= \\S+ (?:l|lit(?:er|re)s?)\\b(?! a day))'], raw: ['%(?=\\s*(?:on\\s*)?\\d+(?:\\.\\d)?\\s?l\\b)'], ko: ['산소', '비강\\s*캐뉼라', '나잘'], qty: { dims: { flow: 1, vol: 0.001 }, range: [0.5, 15] } },
  urine: { en: ['urine output', 'uop', 'output'], ko: ['소변량'], qty: { dims: { vol: 1 }, range: [5, 5000] } },
  intake: { en: ['(?:oral |fluid )?intake', 'drunk', 'taken in', 'had(?= (?:about |only )?\\d+ ?ml)'], ko: ['섭취량', '마셨', '드셨'], qty: { dims: { vol: 1 }, range: [20, 6000] } },
  fluidlimit: { en: ['fluid (?:restrict(?:ion|ed)|limit)(?: (?:of|to))?', 'restrict(?:ed|ion)? (?:his |her |oral )?fluids?(?: to)?', 'limited to', 'restricted to'], ko: ['수분\\s*제한'], qty: { dims: { vol: 1 }, range: [500, 4000] } },

  // tubes, tasks, plans
  catheter: { en: ['(?:urinary |bladder )?catheter', 'foley', 'ida?uc'], ko: ['도뇨관', '유치\\s*도뇨', '폴리', '소변줄'], choices: ['device'] },
  void: { en: ['void(?:ed|ing)?', 'pass(?:ed|ing)? (?:any |much )?urine', 'urinated?', 'peed?', 'urine(?= since| yet)', 'been to the toilet'], ko: ['소변(?!량|줄)', '배뇨', '자가\\s*배뇨'] },
  bladderscan: { en: ['bladder (?:ultrasound )?scan(?:ned|ning)?', 'scan (?:her|his|the) bladder'], ko: ['방광\\s*(?:스캔|초음파)', '블래더\\s*스캔', '잔뇨\\s*(?:측정|검사)'] },
  dizzy: { en: ['dizz(?:y|iness)', 'light-?headed(?:ness)?', 'near faint', 'orthostatic'], ko: ['어지러', '어지럽', '어지럼', '현기증'] },
  walk: { en: ['walk(?:s|ed|ing)?', 'mobili[sz](?:es|ed|ing|e)?', 'ambulat(?:es|ed|ing|e)', 'transfers?', 'gets? up', 'out of bed', 'assist of', 'up with'], ko: ['보행', '걸었', '걷', '이동\\s*시'], qty: { dims: { people: 1 }, range: [0, 4] } },
  recheck: { en: ['re-?(?:check|peat|do|draw|test)(?:s|ed|ing)?', 'check (?:a|another)', 'bloods? again', 'again at', 'second (?:one|sample|lactate)', 'next(?= (?:potassium|k|lactate|glucose|sugar|level|blood|check))', 'check(?: \\w+)? again', 'needs? checking', 'check (?:her|his|the)'], ko: ['재검(?:사)?', '다시\\s*(?:검사|측정|확인|체크)', '다음(?=\\s*(?:칼륨|혈당|젖산))', '추적', '재측정', '재고(?=\\s)', '측정(?=\\s*(?:하|해|부탁))', 'f\\/u'] },
  escalate: { en: ['call', 'ring', 'page', 'notify', 'escalate', 'tell the doctor', 'let the doctor know', 'the doctor a (?:ring|call)', 'rapid response'], ko: ['노티', '보고', '알려', '연락', '콜'], limit: true },
  obscheck: { en: ['obs(?:ervations)?', 'vital(?: sign)?s'], ko: ['활력\\s*징후', '바이탈', 'V\\/S'], interval: true },
  neuro: { en: ['neuro(?:logical)?(?: (?:checks?|obs|observations|assessment))?'], ko: ['신경학적\\s*(?:사정|검사|확인)', '뉴로\\s*체크', '신경\\s*사정'], interval: true },
  cultures: { en: ['(?:blood )?cultures?'], ko: ['혈액\\s*배양(?:\\s*검사)?', '블러드\\s*컬처', '배양\\s*검사'] },
  bolus: { en: ['bolus', "ringer(?:'?s)?(?: lactate)?", 'fluid challenge', 'lactated ringer'], ko: ['볼루스', '수액\\s*부하', '하트만', '링거'], qty: { dims: { vol: 1 }, range: [50, 4000] } },
  saline: { en: ['(?:normal )?saline', 'maintenance fluids?', 'iv fluids?'], ko: ['생리\\s*식염수', '유지\\s*수액', '노말\\s*살린'], qty: { dims: { vol: 1, flow: 1 }, range: [10, 1000] } },
  carbs: { en: ['(?:fast[- ]acting )?carb(?:ohydrate)?s?', '(?:oral )?glucose (?:tablets?|gel|drink)', 'dextrose', 'juice', '(?<=\\b(?:g|grams?)(?: of)? (?:oral )?)glucose'], ko: ['포도당', '주스', '탄수화물', '사탕'], qty: { dims: { mass: 0.001 }, range: [5, 60] } },
  speech: { en: ['speech(?: (?:therap(?:y|ist)|language|path\\w+))*', 'slp'], ko: ['언어\\s*치료(?:사)?', '연하\\s*(?:재평가|평가)'] },
  codestatus: { en: ['full code', 'for (?:full )?resus(?:citation)?', 'code status'], ko: ['심폐소생술\\s*(?:시행|대상)', '풀\\s*코드', 'full code'] },
  dnr: { en: ['dnr', 'dnar', 'not for resus(?:citation)?', 'do not resuscitate'], ko: ['DNR', '심폐소생술\\s*(?:거부|안)'] },

  // state of the patient
  confusion: { en: ['confus(?:ed|ion)', 'disorient(?:ed|ation)', 'delirious', 'delirium', 'muddled', "(?:doesn'?t|does not) know where (?:he|she) is"], ko: ['혼돈', '섬망', '지남력\\s*(?:저하|상실)', '헛소리', '횡설수설'] },
  alert: { en: ['alert and orient(?:ed|ated)', 'orient(?:ed|ated)(?: to| x)?', 'a&o'], ko: ['지남력\\s*(?:정상|있)', '의식\\s*명료'] },
  drowsy: { en: ['drowsy', 'drowsiness', 'sleep(?:y|ier)', 'less alert'], ko: ['졸려', '기면', '처지'] },
  fall: { en: ['fell', 'falls?', 'fallen', 'slid(?:e|ing)?(?: out)?', 'slipped'], ko: ['낙상', '넘어', '미끄러'] },
  npo: { en: ['npo', 'nbm', 'nil by mouth', 'nothing by mouth', 'nothing to eat or drink', 'nothing orally', 'fasting', 'not to eat or drink'], ko: ['금식', 'NPO', '경구\\s*금지'] },
  eating: { en: ['(?:can|may|is|allowed to|ok to) eat(?:ing)?(?: and drink(?:ing)?)?', 'eating and drinking', 'soft diet', 'normal diet', 'sips'], ko: ['식사\\s*(?:가능|중|하)', '연식', '일반식'] },
  swallow: { en: ['swallow(?:ing)?(?: (?:screen(?:ing)?|test|assessment))?', 'dysphagia screen'], ko: ['연하\\s*(?:검사|선별)(?:\\s*검사)?', '삼킴\\s*(?:검사|선별)'], choices: ['passfail'] },

  // conditions
  heartfailure: { en: ['heart failure', 'chf', 'hf', 'cardiac failure'], ko: ['심부전'], flag: 'condition' },
  pneumonia: { en: ['pneumonia', 'chest infection', '(?:lower|upper|middle) lobe(?: pneumonia)?'], ko: ['폐렴', '폐하엽', '하엽'], flag: 'condition', choices: ['side'] },
  stroke: { en: ['stroke', 'cva', 'infarct(?:ion)?', 'mca'], ko: ['뇌경색', '뇌졸중', '중대뇌동맥'], flag: 'condition', choices: ['side'] },
  sepsis: { en: ['seps(?:is|tic)'], ko: ['패혈증'], flag: 'condition' },
  asthma: { en: ['asthma(?:tic)?'], ko: ['천식'], flag: 'condition' },
  copd: { en: ['copd'], ko: ['COPD', '만성\\s*폐쇄성'], flag: 'condition' },
  diabetes: { en: ['diabet(?:es|ic)'], ko: ['당뇨'], flag: 'condition' },
  seizure: { en: ['seizures?', 'epilep(?:sy|tic)'], ko: ['발작', '뇌전증', '경련'], flag: 'condition' },
  af: { en: ['atrial fibrillation', 'a ?fib', 'af'], ko: ['심방\\s*세동'], flag: 'condition' },

  // body parts that have a side
  hip: body(['hip(?: (?:replacement|surgery|arthroplasty))?', 'thr', 'tha'], ['고관절(?:\\s*(?:치환술|수술))?', '엉덩이\\s*관절']),
  knee: body(['knee(?: replacement)?', 'tkr', 'tka'], ['무릎', '슬관절']),
  foot: body(['foot(?: (?:ulcer|wound))?', 'heel(?: ulcer)?', 'toes?'], ['발(?:뒤꿈치|꿈치|바닥|가락)?(?:\\s*궤양)?(?=[이의에은을\\s])', '족부']),
  leg: body(['leg', 'calf'], ['다리', '하지(?=[에의가\\s])', '종아리']),
  arm: body(['arm(?: (?:is |was |and leg )*weak(?:ness|er)?)?', 'sided?(?: body)?(?: is| was)?(?: very| a bit)? weak(?:ness|er)?', 'side of (?:her|his|the) body', 'hemipare(?:sis|tic)', 'hemiplegi[ac]', 'weakness', 'weak(?= (?:on|down|in) )'], ['팔', '상지', '편마비', '위약', '근력\\s*저하']),

  // allergies
  allergy: { en: ['allerg(?:y|ies|ic|en)(?: to)?', 'react(?:s|ed|ion) to', 'g[ia]ves? (?:her|him) (?:a rash|hives)'], ko: ['알레르기', '알러지'], none: ['\\bnkd?a\\b', '\\bno known (?:drug )?allergies\\b'] },
  penicillin: drug(['penicillins?'], ['페니실린']),
  sulfa: drug(['sul(?:f|ph)a(?: drugs?)?', 'sul(?:f|ph)onamides?'], ['설파(?:제)?', '설폰아마이드']),
  latex: { en: ['latex'], ko: ['라텍스'], flag: 'drug' },

  // drugs. The ones no chart uses are here so that naming the wrong drug is noticed.
  oxycodone: drug(['oxycodone', 'oxy'], ['옥시코돈']),
  morphine: drug(['morphine'], ['모르핀', '몰핀']),
  hydromorphone: drug(['hydromorphone', 'dilaudid'], ['하이드로모르폰']),
  fentanyl: drug(['fentanyl'], ['펜타닐']),
  tramadol: drug(['tramadol'], ['트라마돌']),
  acetaminophen: drug(['paracetamol', 'acetaminophen', 'tylenol'], ['아세트아미노펜', '타이레놀']),
  ibuprofen: drug(['ibuprofen'], ['이부프로펜']),
  enoxaparin: drug(['enoxaparin', 'lovenox', 'clexane'], ['에녹사파린', '클렉산']),
  heparin: drug(['heparin'], ['헤파린']),
  warfarin: drug(['warfarin'], ['와파린']),
  apixaban: drug(['apixaban', 'eliquis', 'blood thinner'], ['아픽사반', '엘리퀴스']),
  rivaroxaban: drug(['rivaroxaban', 'xarelto'], ['리바록사반', '자렐토']),
  aspirin: drug(['aspirin'], ['아스피린']),
  furosemide: drug(['furosemide', 'frusemide', 'lasix'], ['푸로세미드', '라식스']),
  kcl: drug(['potassium chloride', '(?:oral|iv) potassium', 'potassium (?:replacement|supplements?|tablets?)', 'kcl', 'k-?dur', '(?<=\\b(?:mmol|meq|millimoles)(?: of)? (?:oral )?)potassium'], ['염화\\s*칼륨', '칼륨\\s*(?:보충|제제|정)', 'KCl'], { qty: { dims: { mmol: 1, mass: 1 }, range: [5, 200] } }),
  metoprolol: drug(['metoprolol', 'beta blocker'], ['메토프롤롤']),
  lisinopril: drug(['lisinopril'], ['리시노프릴']),
  digoxin: drug(['digoxin'], ['디곡신']),
  glargine: drug(['(?:insulin )?glargine', 'lantus', 'basal insulin', 'long[- ]acting(?: insulin)?', 'insulin'], ['글라진', '란투스', '지속형\\s*인슐린', '기저\\s*인슐린', '인슐린']),
  lispro: drug(['lispro', 'humalog', '(?:rapid|short)[- ]acting insulin'], ['리스프로', '휴마로그', '속효성\\s*인슐린']),
  metformin: drug(['metformin'], ['메트포르민']),
  cefazolin: drug(['cefazolin', 'cephazolin'], ['세파졸린']),
  ceftriaxone: drug(['ceftriaxone'], ['세프트리악손']),
  vancomycin: drug(['vancomycin', 'vanc'], ['반코마이신']),
  piptazo: drug(['pip(?:eracillin)?[- /]?tazo(?:bactam)?', 'zosyn', 'tazocin'], ['피페라실린', '타조박탐']),
  azithromycin: drug(['azithromycin'], ['아지스로마이신']),
};

export const CHOICES = {
  side: {
    left: /\bleft\b(?! (?:to|the|at|over|on|with|for|him|her|a|by)\b)|왼쪽?|좌측|좌(?=\s*\S*(?:하엽|편마비))/gi,
    right: /\bright\b(?! (?:now|away|after|before|then)\b)|오른쪽?|우측|우(?=\s*\S*(?:하엽|편마비))/gi,
  },
  drug: {
    notgiven: /\b(?:not (?:yet )?(?:been )?given|(?:not to|don'?t|do not) give|(?:hasn'?t|has not|haven'?t|didn'?t) (?:yet )?(?:had|been given|given|give|received?|get|got|gotten))\b|투여\s*(?:안|하지\s*않|전)|안\s*(?:줬|주었|들어)|아직\s*안/gi,
    held: /\b(?:held|hold(?:ing)?|on hold|withheld|omitted|skipped|stopped|paused)\b|보류|중단|홀드/gi,
    given: /\b(?:given|gave|had|received|got|administered|started|running|went in)\b|투여(?!\s*(?:예정|안|하지|전|해야|할))|줬|주었|맞았|시작|들어갔/gi,
    due: /\b(?:due|to be given|needs? (?:to be given|giving|her|his)|still needs|to give|tonight(?:'s)?|next dose|give(?= (?:the|her|his)))\b|예정|투여해야|줘야|주세요|투여할/gi,
  },
  device: {
    out: /\b(?:out|removed|taken out|came out|pulled|discontinued)\b|제거|뺐|뺌/gi,
    in: /\b(?:still in|in situ|in place|remains|draining|stays in)\b|유지\s*중|가지고\s*있/gi,
  },
  passfail: {
    fail: /\b(?:fail(?:ed|s)?|didn'?t pass|did not pass|unsafe|coughed|not safe)\b|실패|불합격|통과\s*(?:못|하지)|탈락/gi,
    pass: /\bpass(?:ed|es)?\b|통과(?!\s*(?:못|하지))|합격/gi,
  },
};

// "not given" fits both a dose that was held and one that is still due
export const STATUS_OK = { held: ['held', 'notgiven'], due: ['due', 'notgiven'] };

export const NEGATORS = {
  stop: /[,.;:!?\n]|\b(?:but|and|although|however|then|with)\b/i,
  stopKo: /[,.;:!?\n]|(?:고|며|지만|는데|그리고)(?=\s)/,
  en: /\b(?:no|not|never|denies|denied|without|nil|isn'?t|wasn'?t|hasn'?t|hasnt|haven'?t|didn'?t|doesn'?t|unable to|yet to|failed to)\b(?!.*\bonly\b)/i,
  enAfter: /^\s*(?:is |are |was )?(?::\s*)?(?:none|nil|absent|negative|resolved|denied)\b/i,
  ko: /없|않|못|안\s|아니|아닌|부인/,
  valueBefore: /\b(?:not|isn'?t|no longer)\s+(?:at |on |the )?$/i,
  valueAfter: /^\S{0,3}\s*(?:아니|말고)/,
  dontCall: /\b(?:don'?t|do not|no need to|not to)\s+(?:\w+\s+)?$/i,
  correction: /\b(?:sorry|correction|i mean|i meant|no wait|wait no|scratch that|make that)\b|아니\s|아니라|정정|죄송|아,\s*아니/i,
  trend: /\b(?:drop\w*|fell|fall(?:en|ing)|down|ris(?:e|en|ing)|rose|up (?:from|to)|came up|climb\w*|increas\w*|decreas\w*|lower than|higher than|worse|better|trending|improv\w*|settled|from)\b|떨어|올랐|상승|하락|감소|증가|에서|내려|올라|호전|악화/i,
};
