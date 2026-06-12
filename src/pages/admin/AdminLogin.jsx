import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AdminLogin() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const login = async () => {
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) { setError('이메일 또는 비밀번호가 올바르지 않습니다.'); return }
    nav('/admin', { replace: true })
  }

  return (
    <div className="shell" style={{ maxWidth: 420 }}>
      <div className="brand">
        <span className="brand__name">와우학원 레벨테스트</span>
        <span className="brand__sub">관리자</span>
      </div>
      <div className="card">
        <div className="h-section">관리자 로그인</div>
        <div className="field">
          <label htmlFor="email">이메일</label>
          <input id="email" type="email" value={email}
            onChange={e => setEmail(e.target.value)} autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="pw">비밀번호</label>
          <input id="pw" type="password" value={password}
            onChange={e => setPassword(e.target.value)} autoComplete="current-password"
            onKeyDown={e => e.key === 'Enter' && login()} />
        </div>
        {error && <p className="tiny" style={{ color: 'var(--error)', marginBottom: 10 }}>{error}</p>}
        <button className="btn btn--primary btn--block" onClick={login} disabled={loading}>
          {loading ? '확인 중…' : '로그인'}
        </button>
      </div>
    </div>
  )
}
