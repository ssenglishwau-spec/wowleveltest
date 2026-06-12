import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { BANDS, DOMAINS, DOMAIN_LABEL } from '../../lib/constants'

const EMPTY = {
  band: 1, domain: 'vocab', prompt: '', passage: '',
  options: ['', '', '', ''], answer: 0, explanation: '',
}

export default function Questions() {
  const [rows, setRows] = useState(null)
  const [bandFilter, setBandFilter] = useState('')
  const [domainFilter, setDomainFilter] = useState('')
  const [editing, setEditing] = useState(null) // null | {form, id?}
  const [saving, setSaving] = useState(false)

  const load = () => {
    supabase.from('questions').select('*')
      .order('band').order('domain').order('created_at')
      .then(({ data }) => setRows(data || []))
  }
  useEffect(load, [])

  if (!rows) return <p className="muted">불러오는 중…</p>

  const filtered = rows.filter(r =>
    (!bandFilter || r.band === Number(bandFilter)) &&
    (!domainFilter || r.domain === domainFilter)
  )

  const startNew = () => setEditing({ form: { ...EMPTY, options: ['', '', '', ''] } })
  const startEdit = r => setEditing({
    id: r.id,
    form: {
      band: r.band, domain: r.domain, prompt: r.prompt,
      passage: r.passage || '', options: [...r.options],
      answer: r.answer, explanation: r.explanation || '',
    },
  })

  const save = async () => {
    const f = editing.form
    if (!f.prompt.trim() || f.options.some(o => !o.trim())) {
      alert('문항과 보기 4개를 모두 입력해 주세요.')
      return
    }
    setSaving(true)
    const payload = {
      band: Number(f.band), domain: f.domain,
      prompt: f.prompt.trim(), passage: f.passage.trim() || null,
      options: f.options.map(o => o.trim()),
      answer: Number(f.answer), explanation: f.explanation.trim() || null,
    }
    const { error } = editing.id
      ? await supabase.from('questions').update(payload).eq('id', editing.id)
      : await supabase.from('questions').insert(payload)
    setSaving(false)
    if (error) { alert('저장에 실패했습니다: ' + error.message); return }
    setEditing(null)
    load()
  }

  const toggleActive = async r => {
    await supabase.from('questions').update({ active: !r.active }).eq('id', r.id)
    load()
  }

  const setForm = patch => setEditing(e => ({ ...e, form: { ...e.form, ...patch } }))
  const setOption = (i, v) => setEditing(e => {
    const options = [...e.form.options]; options[i] = v
    return { ...e, form: { ...e.form, options } }
  })

  return (
    <>
      {editing && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="h-section">{editing.id ? '문항 수정' : '새 문항 추가'}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="field">
              <label>수준 (밴드)</label>
              <select value={editing.form.band} onChange={e => setForm({ band: e.target.value })}>
                {BANDS.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>
            </div>
            <div className="field">
              <label>영역</label>
              <select value={editing.form.domain} onChange={e => setForm({ domain: e.target.value })}>
                {DOMAINS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>지문 (독해 문항용, 없으면 비워두기)</label>
            <textarea rows={3} value={editing.form.passage}
              onChange={e => setForm({ passage: e.target.value })} />
          </div>
          <div className="field">
            <label>문항</label>
            <textarea rows={2} value={editing.form.prompt}
              onChange={e => setForm({ prompt: e.target.value })} />
          </div>
          {editing.form.options.map((o, i) => (
            <div className="field" key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
              <input type="radio" name="answer" checked={Number(editing.form.answer) === i}
                onChange={() => setForm({ answer: i })}
                style={{ width: 18, height: 18, flex: 'none' }}
                title="정답으로 지정" />
              <input value={o} placeholder={`보기 ${'ABCD'[i]}`}
                onChange={e => setOption(i, e.target.value)} />
            </div>
          ))}
          <p className="tiny" style={{ marginTop: -4, marginBottom: 12 }}>왼쪽 라디오 버튼으로 정답을 지정하세요.</p>
          <div className="field">
            <label>해설 (선택)</label>
            <input value={editing.form.explanation}
              onChange={e => setForm({ explanation: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn--primary" onClick={save} disabled={saving}>
              {saving ? '저장 중…' : '저장'}
            </button>
            <button className="btn btn--ghost" onClick={() => setEditing(null)}>취소</button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="filters">
          <select value={bandFilter} onChange={e => setBandFilter(e.target.value)}>
            <option value="">전체 수준</option>
            {BANDS.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
          <select value={domainFilter} onChange={e => setDomainFilter(e.target.value)}>
            <option value="">전체 영역</option>
            {DOMAINS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
          <span className="muted" style={{ alignSelf: 'center', fontSize: '0.85rem' }}>
            {filtered.length}문항
          </span>
          <span style={{ flex: 1 }} />
          <button className="btn btn--primary btn--sm" onClick={startNew}>+ 새 문항</button>
        </div>

        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>수준</th><th>영역</th><th>문항</th><th>상태</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{BANDS.find(b => b.id === r.band)?.label}</td>
                  <td>{DOMAIN_LABEL[r.domain]}</td>
                  <td style={{ maxWidth: 480 }}>{r.prompt}</td>
                  <td>
                    <span className={`pill ${r.active ? 'pill--ok' : 'pill--bad'}`}>
                      {r.active ? '사용 중' : '비활성'}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn--ghost btn--sm" onClick={() => startEdit(r)}>수정</button>{' '}
                    <button className="btn btn--ghost btn--sm" onClick={() => toggleActive(r)}>
                      {r.active ? '끄기' : '켜기'}
                    </button>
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
