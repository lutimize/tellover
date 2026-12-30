// Numbers from `npm run eval`. test/match.test.js fails when the current ones no longer match.
// The first run of the final set is history (eval/final-first-run.txt) and never changes.
export const MEASURED = {
  en: [
    'We froze the rules, then wrote 37 new handovers and sentences (29 English, 8 Korean) with 159 expected verdicts. On that first run the checker agreed on 147 of 159. It said “wrong” by mistake 2 times and “right” by mistake 0 times.',
    'We then repaired the rules with those misses. It now agrees on 157 of 159, but that set is no longer a fair test.',
    'Second test: take a complete handover and change one detail, such as a dose, a side or a time. In 131 changes it never still called the changed fact right.',
    'The team wrote all sentences with the help of an AI tool. No student has tried it in class yet, so real speech will be harder than this.',
  ],
  ko: [
    '규칙을 고정한 뒤 새 인계문과 문장 37개(영어 29, 한국어 8)를 쓰고 예상 결과 159개를 정했습니다. 첫 실행에서 159개 중 147개가 예상과 같았습니다. 맞는 말을 “틀림”이라고 한 것은 2번, 틀린 말을 “맞음”이라고 한 것은 0번입니다.',
    '그다음 놓친 문장으로 규칙을 고쳤습니다. 지금은 159개 중 157개가 같지만, 이 문장들은 더 이상 공정한 시험이 아닙니다.',
    '두 번째 시험은 빠짐없는 인계문에서 용량, 좌우, 시간 같은 내용을 하나씩 바꾸는 것입니다. 131번 바꿨을 때 바뀐 사실을 그대로 “맞음”이라고 한 적은 없습니다.',
    '문장은 모두 팀이 AI 도구의 도움을 받아 썼습니다. 수업에서 써 본 학생은 아직 없으므로 실제 말은 이보다 어려울 것입니다.',
  ],
};
