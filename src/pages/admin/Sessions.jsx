import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { gradeLabel, geToLevelText, GRADE_OPTIONS } from '../../lib/constants'

export default function Sessions() {
  const nav = useNavigate()
  const [rows, setRows] = useState(null)
  const [gradeFilter, setGradeFilter] = useState('')

  useEffect(() => {
    supabase
      .from('test_sessions')
      .select('id, created_at, student_name, student_grade, phone, ge, percentile, final_band')
      .order('created_at', { ascending: false })
      .limit(300)
      .then(({ data }) => setRows(data || []))
  }, [])

  if (!rows) return <p className="muted">불러오는 중…</p>

  const filtered = gradeFilter
    ? rows.filter(r => r.student_grade === Number(gradeFilter))
    : rows

  return (
    <div className="card">
      <div className="filters">
        <select value={gradeFilter} onChange={e => setGradeFilter(e.target.value)}>
          <option value="">전체 학년</option>
          {GRADE_OPTIONS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
        </select>
        <span className="muted" style={{ alignSelf: 'center', fontSize: '0.85rem' }}>
          총 {filtered.length}건
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="muted">아직 응시 기록이 없습니다. 테스트 링크를 공유해 보세요.</p>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>응시일</th><th>이름</th><th>학년</th><th>진단 수준</th>
                <th>GE</th><th>전국 추정</th><th>연락처</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const ge = r.ge != null ? Number(r.ge) : null
                const diff = ge != null ? ge - (r.student_grade + 0.5) : 0
                return (
                  <tr key={r.id} className="clickable" onClick={() => nav(`/admin/sessions/${r.id}`)}>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>
                      {new Date(r.created_at).toLocaleDateString('ko-KR')}
                    </td>
                    <td style={{ fontWeight: 700 }}>{r.student_name}</td>
                    <td>{gradeLabel(r.student_grade)}</td>
                    <td>
                      {ge != null && (
                        <span className={`pill ${diff >= 0 ? 'pill--ok' : 'pill--bad'}`}>
                          {geToLevelText(ge).name} 수준
                        </span>
                      )}
                    </td>
                    <td className="mono">{ge != null ? ge.toFixed(1) : '-'}</td>
                    <td className="mono">{r.percentile != null ? `상위 ${r.percentile}%` : '-'}</td>
                    <td className="mono">{r.phone || '-'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
