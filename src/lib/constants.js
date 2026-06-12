// 레벨테스트 핵심 상수 — 운영하면서 이 파일의 수치만 조정하면 됩니다.

// GE(Grade Equivalent) 척도: 공교육 영어가 시작되는 초3(3.0)부터 고3 수료(13.0)까지
export const GE_MIN = 3
export const GE_MAX = 13

// 문항 은행 밴드 (8개) — 공교육 학년 단위
export const BANDS = [
  { id: 1, label: '초3', geStart: 3, geEnd: 4 },
  { id: 2, label: '초4', geStart: 4, geEnd: 5 },
  { id: 3, label: '초5', geStart: 5, geEnd: 6 },
  { id: 4, label: '초6', geStart: 6, geEnd: 7 },
  { id: 5, label: '중1', geStart: 7, geEnd: 8 },
  { id: 6, label: '중2', geStart: 8, geEnd: 9 },
  { id: 7, label: '중3', geStart: 9, geEnd: 10 },
  { id: 8, label: '고1+', geStart: 10, geEnd: 13 },
]

export const DOMAINS = [
  { id: 'vocab', label: '어휘' },
  { id: 'grammar', label: '문법' },
  { id: 'reading', label: '독해' },
  { id: 'writing', label: '작문' },
]

export const DOMAIN_LABEL = Object.fromEntries(DOMAINS.map(d => [d.id, d.label]))

// 학년 선택지: 1~6 = 초1~6, 7~9 = 중1~3, 10~12 = 고1~3 (초1부터 선택 가능)
export const GRADE_OPTIONS = [
  ...[1, 2, 3, 4, 5, 6].map(n => ({ value: n, label: `초등 ${n}학년` })),
  ...[1, 2, 3].map(n => ({ value: n + 6, label: `중학 ${n}학년` })),
  ...[1, 2, 3].map(n => ({ value: n + 9, label: `고등 ${n}학년` })),
]

export function gradeLabel(grade) {
  if (grade <= 6) return `초${grade}`
  if (grade <= 9) return `중${grade - 6}`
  return `고${grade - 9}`
}

// 학년 → 시작 밴드 (초1~3은 공교육 영어 시작점인 초3 기초 밴드에서 시작)
export function startBandForGrade(grade) {
  if (grade <= 3) return 1
  if (grade <= 9) return grade - 2   // 초4→2, 초5→3, 초6→4, 중1→5, 중2→6, 중3→7
  return 8
}

// ── 적응형 판정 상수 ──────────────────────────────
export const BLOCK_SIZE = 4          // 한 블록 = 영역별 1문항씩 4문항
export const UP_MIN_CORRECT = 3      // 블록에서 3개 이상 맞히면 레벨 업
export const DOWN_MAX_CORRECT = 1    // 1개 이하면 레벨 다운
export const MAX_BLOCKS = 5          // 최대 5블록 (20문항)

// ── 전국 추정 백분위 모델 ──────────────────────────
// 가정: 같은 학년 학생들의 GE는 [학년 중간 지점]을 평균으로 하는 정규분포를 따른다.
// 초1~2는 공교육 영어 시작 전이므로 초3 시작 기준으로 보수적으로 비교한다.
export const NATIONAL_SD = 1.4       // 학년 단위 표준편차. 키우면 백분위가 덜 극단적으로 나옴
export function expectedGeForGrade(grade) {
  return Math.min(Math.max(grade, 3) + 0.5, 12.5)
}

// GE → "공교육 기준 ○○ 수준" 문구
export function geToLevelText(ge) {
  const g = Math.min(Math.max(Math.floor(ge), 3), 12)
  const pct = Math.round((ge - g) * 100)
  const name = gradeLabel(g)
  if (ge >= 12.5) return { name: '고3+', detail: '고3 과정 이상' }
  return { name, detail: `${name} 과정의 약 ${Math.min(Math.max(pct, 0), 99)}% 지점` }
}

// 영역별 자동 코멘트 (결과 리포트용)
export function domainComment(domainId, ge, gradeGe) {
  const diff = ge - gradeGe
  const label = DOMAIN_LABEL[domainId]
  if (diff >= 1) return `${label} 영역은 또래보다 앞서 있어 상위 과정 학습이 가능합니다.`
  if (diff >= -0.5) return `${label} 영역은 학년에 맞는 수준으로 안정적입니다.`
  if (diff >= -1.5) return `${label} 영역은 기초 보강이 필요합니다.`
  return `${label} 영역은 집중적인 기초 다지기가 권장됩니다.`
}
