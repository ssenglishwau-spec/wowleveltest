import {
  BANDS, DOMAINS, UP_MIN_CORRECT, DOWN_MAX_CORRECT, MAX_BLOCKS,
  GE_MIN, GE_MAX, startBandForGrade,
} from './constants'

const bandById = id => BANDS.find(b => b.id === id)

/** 엔진 상태 생성 */
export function createEngine(grade) {
  return {
    currentBand: startBandForGrade(grade),
    blockCount: 0,
    visited: new Set(),
    usedIds: new Set(),
    answers: [],          // { questionId, band, domain, correct, chosen }
    done: false,
    finalBand: null,
  }
}

/** 현재 밴드에서 한 블록(영역별 1문항) 추출. 문항이 부족하면 사용한 문항 재사용. */
export function pickBlock(engine, allQuestions) {
  const block = []
  for (const d of DOMAINS) {
    const pool = allQuestions.filter(
      q => q.band === engine.currentBand && q.domain === d.id && q.active !== false
    )
    if (pool.length === 0) continue
    const fresh = pool.filter(q => !engine.usedIds.has(q.id))
    const candidates = fresh.length > 0 ? fresh : pool
    const q = candidates[Math.floor(Math.random() * candidates.length)]
    engine.usedIds.add(q.id)
    block.push(q)
  }
  return block
}

/** 블록 응답 반영 후 다음 단계 결정 */
export function applyBlock(engine, blockAnswers) {
  engine.answers.push(...blockAnswers)
  engine.blockCount += 1
  engine.visited.add(engine.currentBand)

  const correct = blockAnswers.filter(a => a.correct).length
  let next = engine.currentBand

  if (correct >= UP_MIN_CORRECT) next = engine.currentBand + 1
  else if (correct <= DOWN_MAX_CORRECT) next = engine.currentBand - 1

  // 종료 조건
  if (next === engine.currentBand) {
    // 중간 성적 → 현재 밴드 확정
    finish(engine, engine.currentBand)
  } else if (next < 1) {
    finish(engine, 1)
  } else if (next > BANDS.length) {
    finish(engine, BANDS.length)
  } else if (engine.visited.has(next)) {
    // 진동(업↔다운) → 둘 중 낮은 밴드(감당 가능한 밴드)로 확정
    finish(engine, Math.min(engine.currentBand, next))
  } else if (engine.blockCount >= MAX_BLOCKS) {
    finish(engine, engine.currentBand)
  } else {
    engine.currentBand = next
  }
  return engine
}

function finish(engine, finalBand) {
  engine.done = true
  engine.finalBand = finalBand
}

/** 최종 GE: 확정 밴드 내 정답률로 보간 */
export function computeGe(engine) {
  const band = bandById(engine.finalBand)
  const inBand = engine.answers.filter(a => a.band === engine.finalBand)
  const acc = inBand.length > 0
    ? inBand.filter(a => a.correct).length / inBand.length
    : 0.5
  const ge = band.geStart + (band.geEnd - band.geStart) * acc
  return clamp(Math.round(ge * 10) / 10)
}

/** 영역별 GE: 응답한 모든 문항에 대해 (밴드 시작점 + 폭 × 정/오 가중치)의 평균 */
export function computeDomainGe(engine) {
  const result = {}
  for (const d of DOMAINS) {
    const list = engine.answers.filter(a => a.domain === d.id)
    if (list.length === 0) { result[d.id] = null; continue }
    const values = list.map(a => {
      const b = bandById(a.band)
      return b.geStart + (b.geEnd - b.geStart) * (a.correct ? 0.75 : 0.25)
    })
    const avg = values.reduce((s, v) => s + v, 0) / values.length
    result[d.id] = clamp(Math.round(avg * 10) / 10)
  }
  return result
}

const clamp = v => Math.min(Math.max(v, GE_MIN), GE_MAX)
