import { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AdminLayout() {
  const nav = useNavigate()
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (!data.session) nav('/admin/login', { replace: true })
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (!s) nav('/admin/login', { replace: true })
    })
    return () => sub.subscription.unsubscribe()
  }, [nav])

  if (session === undefined) {
    return <div className="shell"><p className="muted">확인 중…</p></div>
  }
  if (!session) return null

  const logout = async () => { await supabase.auth.signOut() }

  return (
    <div className="shell shell--wide">
      <div className="brand">
        <span className="brand__name">와우학원 레벨테스트</span>
        <span className="brand__sub">관리자</span>
      </div>
      <nav className="admin-nav">
        <NavLink to="/admin" end>응시 결과</NavLink>
        <NavLink to="/admin/questions">문항 관리</NavLink>
        <span className="spacer" />
        <button className="btn btn--ghost btn--sm" onClick={logout}>로그아웃</button>
      </nav>
      <Outlet />
    </div>
  )
}
