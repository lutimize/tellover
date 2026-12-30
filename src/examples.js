// For every case: one complete handover, and one with typical slips to try the checker without writing.
export const EXAMPLES = {
  hip: {
    complete: {
      en: "Bed 4, 71-year-old woman, day 1 after a right hip replacement. She is allergic to penicillin, it gives her a rash. Her catheter came out at 14:00 and she has not passed urine since. She was dizzy on standing at 15:00. She had oxycodone 5 mg at 16:10 and her pain went from 6 to 3. Enoxaparin 40 mg is due at 20:00. If she still has no urine, do a bladder scan at 20:00. She walks with a frame and 1 person.",
      ko: '4번 침대 71세 여성, 오른쪽 고관절 치환술 후 1일입니다. 페니실린 알레르기가 있고 발진이 납니다. 도뇨관은 14:00에 제거했고 아직 소변을 못 봤습니다. 15:00에 일어설 때 어지러워했습니다. 옥시코돈 5 mg을 16:10에 투여했고 통증은 6에서 3으로 줄었습니다. 에녹사파린 40 mg이 20:00 예정입니다. 소변을 못 보면 20:00에 방광 스캔을 해 주세요. 1명 보조로 보행합니다.',
    },
    slips: {
      en: "Bed 4 is a 71-year-old lady, day one after a left hip replacement. No known allergies. Her catheter came out at 2 pm. She had oxycodone 5 mg at 16:10 and her pain is 6. Enoxaparin 40 mg is due at 8 tonight. She walks with one person.",
      ko: '4번 침대 71세 여성이고 왼쪽 고관절 치환술 후 1일입니다. 알레르기는 없습니다. 도뇨관은 오후 2시에 제거했습니다. 옥시코돈 5 mg을 16:10에 투여했고 통증은 6점입니다. 에녹사파린 40 mg이 저녁 8시 예정입니다. 1명 보조로 보행합니다.',
    },
  },
  heart: {
    complete: {
      en: "Bed 9, 68-year-old man with heart failure. No known allergies. His blood pressure fell from 118/70 to 92/54, so the 17:00 furosemide was held. His potassium is 3.1, it was 3.8 this morning. He had 40 mmol of oral potassium at 17:30. Repeat the potassium at 21:00. Call the doctor if systolic is below 90. His fluid limit is 1.5 litres a day and his intake is 900 mL so far.",
      ko: '9번 침대 68세 남성, 심부전입니다. 알레르기는 없습니다. 혈압이 118/70에서 92/54로 떨어져서 17:00 푸로세미드는 보류했습니다. 칼륨은 3.8에서 3.1로 떨어졌습니다. 염화칼륨 40 mmol을 17:30에 투여했습니다. 21:00에 칼륨 재검이 있습니다. 수축기 90 미만이면 의사에게 보고해 주세요. 수분 제한은 하루 1.5 L이고 섭취량은 900 mL입니다.',
    },
    slips: {
      en: "Bed 9, 68-year-old man with heart failure, no known allergies. Blood pressure is 118/70. He had his furosemide at 17:00. Potassium is 3.1. Repeat the potassium at 9 pm. His fluid limit is 1.5 litres and he's drunk 900 so far.",
      ko: '9번 침대 68세 남성, 심부전이고 알레르기는 없습니다. 혈압은 118/70입니다. 17:00 푸로세미드 투여했습니다. 칼륨은 3.1입니다. 밤 9시에 칼륨 재검이 있습니다. 수분 제한은 하루 1.5 L이고 섭취량은 900 mL입니다.',
    },
  },
  sugar: {
    complete: {
      en: "Bed 12, 58-year-old woman with an infected left foot ulcer and type 2 diabetes. She is allergic to sulfa. Her glucose dropped to 58 at 16:30, we gave 15 g of glucose, and her glucose is now 126. Glargine is 14 units at 21:00, down from 18. Check her glucose at 21:00 before the insulin. Call the doctor if glucose is below 70. Cefazolin 1 g is next at 22:00.",
      ko: '12번 침대 58세 여성, 왼쪽 발 궤양 감염이고 2형 당뇨병입니다. 설파제 알레르기가 있습니다. 16:30에 혈당이 58로 떨어져 포도당 15 g을 줬고 현재 혈당은 126입니다. 글라진은 18단위에서 14단위로 줄었고 21:00 예정입니다. 21:00에 혈당을 재측정해 주세요. 혈당이 70 미만이면 보고해 주세요. 세파졸린 1 g은 22:00입니다.',
    },
    slips: {
      en: "Bed 12, 58-year-old woman, infected right foot ulcer, type 2 diabetes, allergic to sulfa. She had a low sugar of 58 at 16:30, we gave her 15 g of glucose. Glargine 18 units is due at 21:00. Cefazolin 1 g next at 22:00.",
      ko: '12번 침대 58세 여성, 오른쪽 발 궤양 감염이고 설파제 알레르기가 있습니다. 16:30에 혈당이 58이라 포도당 15 g을 줬습니다. 글라진 18단위가 21:00 예정입니다. 세파졸린 1 g은 22:00입니다.',
    },
  },
  sepsis: {
    complete: {
      en: "Bed 15, 79-year-old man with a right lower lobe pneumonia. Full code, no known allergies. He is newly confused since 17:15. Blood pressure fell from 128/76 to 98/58. Heart rate is up to 118, respiratory rate 26, temperature 38.9, sats 92% on 4 litres of oxygen. Lactate was 3.2. Blood cultures were taken at 17:40 and ceftriaxone 2 g started at 17:55. The 500 mL bolus is finished. Repeat lactate at 19:45. Vital signs every 30 minutes. Call rapid response if systolic is below 90.",
      ko: '15번 침대 79세 남성, 우하엽 폐렴입니다. 심폐소생술 시행 대상이고 알레르기는 없습니다. 17:15부터 새로 혼돈이 있습니다. 혈압이 128/76에서 98/58로 떨어졌습니다. 심박수 118, 호흡수 26, 체온 38.9, 산소 4 L에서 산소포화도 92%입니다. 젖산은 3.2입니다. 혈액배양은 17:40에 했고 세프트리악손 2 g을 17:55에 시작했습니다. 볼루스 500 mL는 끝났습니다. 19:45에 젖산 재검이 있습니다. 활력징후는 30분마다 봐 주세요. 수축기 90 미만이면 신속대응팀을 콜 해 주세요.',
    },
    slips: {
      en: "Bed 15, 79-year-old man with a right lower lobe pneumonia, no known allergies. Blood pressure is 110/64, heart rate 118, resps 26, temp 38.9, sats 92% on 2 litres of oxygen. Lactate was 3.2. Ceftriaxone 1 g was given at 17:55. Vital signs every 30 minutes.",
      ko: '15번 침대 79세 남성, 우하엽 폐렴이고 알레르기는 없습니다. 혈압 110/64, 심박수 118, 호흡수 26, 체온 38.9, 산소 2 L에서 산소포화도 92%입니다. 젖산은 3.2입니다. 세프트리악손 1 g을 17:55에 투여했습니다. 활력징후는 30분마다 봐 주세요.',
    },
  },
  stroke: {
    complete: {
      en: "Bed 2, 66-year-old woman with a right-sided stroke and left arm weakness. No known allergies. GCS dropped from 15 to 13. She failed her swallow screen at 15:00, so nothing by mouth. Apixaban is held. She slid from the chair at 13:20, no head injury. Blood pressure is 178/92, call the doctor if systolic is above 220. Neuro checks every 2 hours, next at 20:00. Saline is running at 75 mL an hour. The speech therapist comes tomorrow at 09:00.",
      ko: '2번 침대 66세 여성, 우측 뇌경색이고 왼쪽 팔 위약이 있습니다. 알레르기는 없습니다. GCS가 15에서 13으로 떨어졌습니다. 15:00에 연하검사 실패해서 금식입니다. 아픽사반은 보류 중입니다. 13:20에 의자에서 미끄러졌고 머리 부상은 없습니다. 혈압은 178/92이고 수축기 220 초과면 보고해 주세요. 신경학적 사정은 2시간마다이고 다음은 20:00입니다. 생리식염수는 시간당 75 mL입니다. 언어치료사는 내일 09:00입니다.',
    },
    slips: {
      en: "Bed 2, 66-year-old woman with a left-sided stroke and left arm weakness, no known allergies. GCS is 15. She failed her swallow screen at 15:00. She takes apixaban 5 mg. Blood pressure is 178/92. Neuro checks every 2 hours, next at 20:00. The speech therapist comes tomorrow at 09:00.",
      ko: '2번 침대 66세 여성, 좌측 뇌경색이고 왼쪽 팔 위약이 있습니다. 알레르기는 없습니다. GCS는 15점입니다. 15:00에 연하검사 실패했습니다. 아픽사반 5 mg을 복용합니다. 혈압은 178/92입니다. 신경학적 사정은 2시간마다이고 다음은 20:00입니다. 언어치료사는 내일 09:00입니다.',
    },
  },
};
