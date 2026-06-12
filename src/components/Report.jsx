import GeRuler from './GeRuler'
import {
  DOMAINS, GE_MIN, GE_MAX, geToLevelText, gradeLabel,
  expectedGeForGrade, domainComment,
} from '../lib/constants'

/**
 * 진단 리포트 — 응시 직후 결과 화면과 관리자 상세에서 공용으로 사용.
 * session: { student_name, student_grade, ge, domain_ge, percentile, finished_at? created_at? }
 */
export default function Report({ session }) {
  const { student_name, student_grade } = session
  const ge = Number(session.ge)
  const percentile = Number(session.percentile)
  const domainGe = session.domain_ge || {}
  const level = geToLevelText(ge)
  const gradeGe = expectedGeForGrade(student_grade)
  const diff = ge - gradeGe
  const dateStr = new Date(session.finished_at || session.created_at || Date.now())
    .toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })

  const diffText =
    Math.abs(diff) < 0.5 ? '학년에 맞는 수준'
      : diff > 0 ? `또래 대비 약 ${diff.toFixed(1)}개 학년 우위`
      : `또래 기준까지 약 ${Math.abs(diff).toFixed(1)}개 학년 보강 필요`

  const entries = DOMAINS.map(d => ({ ...d, ge: domainGe[d.id] != null ? Number(domainGe[d.id]) : null }))
    .filter(d => d.ge != null)
  const best = entries.length ? entries.reduce((a, b) => (b.ge > a.ge ? b : a)) : null
  const worst = entries.length ? entries.reduce((a, b) => (b.ge < a.ge ? b : a)) : null
  const hasSpread = best && worst && best.id !== worst.id && best.ge - worst.ge >= 0.5

  // 게이지: 왼쪽(하위) → 오른쪽(상위). percentile = 상위 X% 이므로 위치는 100 - X
  const gaugePos = Math.min(Math.max(100 - percentile, 2), 98)

  return (
    <div className="report">
      <div className="report-header">
        <div>
          <div className="report-header__eyebrow">SAMSUNG ENGLISH SELENA · WOW</div>
          <div className="report-header__title">영어 학습 수준 진단 리포트</div>
          <div className="report-header__meta">
            <span>학생 <strong>{student_name}</strong></span>
            <span>학년 <strong>{gradeLabel(student_grade)}</strong></span>
            <span>진단일 <strong>{dateStr}</strong></span>
          </div>
        </div>
        <div className="report-mascot"><img src="/selena-face.png" alt="셀레나" /></div>
      </div>

      <div className="report-body">
        {/* 종합 판정 */}
        <div className="report-section">
          <div className="h-section">종합 판정</div>
          <div className="verdict">
            <div className="verdict__main">
              <div className="verdict__label">공교육 기준 진단 수준</div>
              <div className="verdict__level">{level.name} 수준</div>
              <div className="verdict__detail mono">GE {ge.toFixed(1)} · {level.detail}</div>
            </div>
            <div className="verdict__side">
              <div className="stat">
                <span className="stat__name">전국 추정 위치</span>
                <span className="stat__value stat__value--pink">상위 {percentile}%</span>
              </div>
              <div className="stat">
                <span className="stat__name">학년 대비</span>
                <span className="stat__value">{diffText}</span>
              </div>
            </div>
          </div>

          <div className="gauge">
            <div className="gauge__track">
              <div className="gauge__marker" style={{ left: `${gaugePos}%` }} />
            </div>
            <div className="gauge__labels">
              <span>하위</span><span>또래 평균</span><span>상위</span>
            </div>
          </div>
        </div>

        {/* 학년 눈금자 */}
        <div className="report-section">
          <div className="h-section">학년 척도 위치</div>
          <GeRuler ge={ge} grade={student_grade} />
        </div>

        {/* 영역별 진단 */}
        <div className="report-section">
          <div className="h-section">영역별 진단</div>
          <div className="table-wrap">
            <table className="domain-table">
              <thead>
                <tr><th>영역</th><th>진단 수준</th><th style={{ width: '28%' }}>수준 분포</th><th>진단 코멘트</th></tr>
              </thead>
              <tbody>
                {entries.map(d => {
                  const isWeak = hasSpread && d.id === worst.id
                  const isStrong = hasSpread && d.id === best.id
                  return (
                    <tr key={d.id}>
                      <td className="d-name">
                        {d.label}{' '}
                        {isStrong && <span className="badge badge--strong">강점</span>}
                        {isWeak && <span className="badge badge--weak">보강</span>}
                      </td>
                      <td className="d-level mono">
                        {geToLevelText(d.ge).name} <span className="tiny">({d.ge.toFixed(1)})</span>
                      </td>
                      <td>
                        <div className="d-bar">
                          <div className={`d-bar__fill ${isWeak ? 'd-bar__fill--weak' : ''}`}
                            style={{ width: `${((d.ge - GE_MIN) / (GE_MAX - GE_MIN)) * 100}%` }} />
                        </div>
                      </td>
                      <td className="d-comment">{domainComment(d.id, d.ge, gradeGe)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 학습 처방 */}
        <div className="report-section">
          <div className="h-section">학습 처방</div>
          <div className="rx">
            {hasSpread ? (
              <>
                <strong>{best.label}</strong> 영역이 가장 안정적이며,{' '}
                <strong>{worst.label}</strong> 영역을 우선 보강하면 전체 수준을 효율적으로
                끌어올릴 수 있습니다.{' '}
              </>
            ) : (
              <>네 영역이 고른 분포를 보이고 있어, 현재 수준에 맞는 통합 커리큘럼이 적합합니다. </>
            )}
            {diff >= 0.5
              ? '현재 학년보다 앞선 수준이므로 상위 과정 선행과 심화 학습을 병행하는 것을 권장합니다.'
              : diff <= -0.5
                ? '기초 개념을 탄탄히 다지는 단계별 학습으로 학년 수준을 빠르게 회복할 수 있습니다.'
                : '학년 수준에 맞는 정규 과정으로 꾸준히 실력을 쌓아가는 것을 권장합니다.'}
            {' '}자세한 커리큘럼 설계는 와우학원 상담을 통해 안내해 드립니다.
          </div>
        </div>
      </div>

      <div className="report-footer">
        <span>
          ※ 전국 추정 위치는 학년별 실력 분포를 가정한 <strong>자체 추정 모델</strong> 기반으로,
          공인 시험 성적과 다를 수 있습니다.
        </span>
        <span style={{ whiteSpace: 'nowrap' }}>삼성영어셀레나 <strong>와우학원</strong></span>
      </div>
    </div>
  )
}
