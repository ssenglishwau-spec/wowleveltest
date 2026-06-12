import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Report from '../../components/Report'
import { BANDS, DOMAIN_LABEL } from '../../lib/constants'

export default function SessionDetail() {
  const { id } = useParams()
  const [row, setRow] = useState(null)
  const [questionMap, setQuestionMap] = useState({})

  useEffect(() => {
    supabase.from('test_sessions').select('*').eq('id', id).single()
      .then(async ({ data }) => {
        setRow(data)
        const ids = (data?.responses || []).map(r => r.questionId)
        if (ids.length > 0) {
          const { data: qs } = await supabase.from('questions')
            .select('id, prompt, domain, band').in('id', ids)
          setQuestionMap(Object.fromEntries((qs || []).map(q => [q.id, q])))
        }
      })
  }, [id])

  if (!row) return <p className="muted">불러오는 중…</p>

  const responses = row.responses || []
  const minutes = row.started_at && row.finished_at
    ? Math.max(1, Math.round((new Date(row.finished_at) - new Date(row.started_at)) / 60000))
    : null

  return (
    <>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Link to="/admin" className="tiny" style={{ color: 'var(--ink-soft)' }}>← 목록으로</Link>
        <button className="btn btn--ghost btn--sm" onClick={() => window.print()}>리포트 인쇄 / PDF</button>
      </div>

      <Report session={row} />

      <div className="card no-print" style={{ marginTop: 16 }}>
        <div className="h-section">문항별 응답 ({responses.length}문항{minutes ? ` · 소요 ${minutes}분` : ''})</div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>#</th><th>영역</th><th>수준</th><th>문항</th><th>정오</th></tr>
            </thead>
            <tbody>
              {responses.map((r, i) => (
                <tr key={i}>
                  <td className="mono">{i + 1}</td>
                  <td>{DOMAIN_LABEL[r.domain]}</td>
                  <td>{BANDS.find(b => b.id === r.band)?.label}</td>
                  <td style={{ maxWidth: 420 }}>{questionMap[r.questionId]?.prompt || '(삭제된 문항)'}</td>
                  <td>
                    <span className={`pill ${r.correct ? 'pill--ok' : 'pill--bad'}`}>
                      {r.correct ? '정답' : '오답'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
