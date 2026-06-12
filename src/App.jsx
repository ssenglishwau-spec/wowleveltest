import { Routes, Route } from 'react-router-dom'
import Intro from './pages/Intro'
import Test from './pages/Test'
import Result from './pages/Result'
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import Sessions from './pages/admin/Sessions'
import SessionDetail from './pages/admin/SessionDetail'
import Questions from './pages/admin/Questions'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Intro />} />
      <Route path="/test" element={<Test />} />
      <Route path="/result" element={<Result />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Sessions />} />
        <Route path="sessions/:id" element={<SessionDetail />} />
        <Route path="questions" element={<Questions />} />
      </Route>
    </Routes>
  )
}
