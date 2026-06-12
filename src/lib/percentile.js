import { NATIONAL_SD, expectedGeForGrade } from './constants'

// 표준정규분포 누적분포함수 (Abramowitz & Stegun 근사)
export function normalCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989423 * Math.exp(-z * z / 2)
  let p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  if (z > 0) p = 1 - p
  return p
}

/**
 * 전국 추정 상위 백분위
 * @param {number} ge      학생의 GE 점수
 * @param {number} grade   학생의 실제 학년 (1~12)
 * @returns {number} 상위 X% (0.1 ~ 99.9)
 */
export function estimateTopPercent(ge, grade) {
  const z = (ge - expectedGeForGrade(grade)) / NATIONAL_SD
  const top = (1 - normalCdf(z)) * 100
  return Math.min(Math.max(Math.round(top * 10) / 10, 0.1), 99.9)
}
