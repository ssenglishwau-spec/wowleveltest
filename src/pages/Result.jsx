import { useLocation, useNavigate, Link } from 'react-router-dom'
import Report from '../components/Report'

export default function Result() {
  const nav = useNavigate()
  const { state } = useLocation()

  if (!state?.ge) {
    return (
      <div className="shell">
        <div className="card" style={{ textAlign: 'center' }}>
          <p className="muted" style={{ marginBottom: 14 }}>표시할 결과가 없습니다.</p>
          <Link to="/" className="btn btn--primary">테스트 하러 가기</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="shell">
      <div className="brand no-print">
        <div className="brand__logo"><img src="/selena-face.png" alt="" /></div>
        <div>
          <div className="brand__name">삼성영어셀레나 와우학원</div>
          <div className="brand__sub">LEVEL TEST REPORT</div>
        </div>
      </div>

      <Report session={state} />

      {state.saveFailed && (
        <p className="tiny no-print" style={{ marginTop: 12, color: 'var(--error)' }}>
          결과 전송에 실패했습니다. 이 화면을 캡처해서 학원에 보내 주세요.
        </p>
      )}

      <div className="no-print" style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button className="btn btn--primary" onClick={() => window.print()}>리포트 인쇄 / PDF 저장</button>
        <button className="btn btn--ghost" onClick={() => nav('/')}>처음 화면으로</button>
      </div>
    </div>
  )
}
