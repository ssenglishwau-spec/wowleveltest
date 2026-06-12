import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GRADE_OPTIONS } from '../lib/constants'

export default function Intro() {
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('')
  const [phone, setPhone] = useState('')

  const ready = name.trim().length > 0 && grade !== ''

  const start = () => {
    if (!ready) return
    nav('/test', { state: { name: name.trim(), grade: Number(grade), phone: phone.trim() } })
  }

  return (
    <div className="shell">
      <div className="brand">
        <div className="brand__logo"><img src="/selena-face.png" alt="" /></div>
        <div>
          <div className="brand__name">삼성영어셀레나 와우학원</div>
          <div className="brand__sub">ENGLISH LEVEL TEST</div>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="mascot-hero"><img src="/selena-face.png" alt="셀레나" /></div>
        <div style={{ flex: '1 1 240px' }}>
          <h1 className="h-display">우리 아이 영어,<br />지금 <span style={{ color: 'var(--pink)' }}>몇 학년 수준</span>일까요?</h1>
          <p className="muted" style={{ marginTop: 10 }}>
            셀레나와 함께하는 약 10분의 진단으로 공교육 학년 기준 수준,
            전국 추정 위치, 영역별 강·약점까지 확인할 수 있어요.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="h-section">진단 안내</div>
        <p className="muted" style={{ fontSize: '0.9rem' }}>
          학년에 맞는 문제에서 시작해, 답하는 결과에 따라 난이도가 자동으로 조절되는
          <strong style={{ color: 'var(--navy)' }}> 적응형 진단</strong>입니다.
          문항 수는 최대 20문항(어휘·문법·독해·작문)이며, 사전이나 번역기 없이 혼자 힘으로
          풀어야 정확한 결과가 나와요.
        </p>
      </div>

      <div className="card">
        <div className="h-section">응시자 정보</div>
        <div className="field">
          <label htmlFor="name">학생 이름</label>
          <input id="name" value={name} onChange={e => setName(e.target.value)}
            placeholder="이름을 입력해 주세요" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="grade">학년</label>
          <select id="grade" value={grade} onChange={e => setGrade(e.target.value)}>
            <option value="">학년을 선택해 주세요</option>
            {GRADE_OPTIONS.map(g => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="phone">학부모 연락처 <span className="tiny">(선택)</span></label>
          <input id="phone" value={phone} onChange={e => setPhone(e.target.value)}
            placeholder="010-0000-0000" inputMode="tel" autoComplete="off" />
        </div>
        <button className="btn btn--primary btn--block" disabled={!ready} onClick={start}>
          레벨테스트 시작하기
        </button>
        <p className="tiny" style={{ marginTop: 12 }}>
          입력하신 정보는 레벨 진단 결과 안내 목적으로만 사용됩니다.
        </p>
      </div>
    </div>
  )
}
