import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { createEngine, pickBlock, applyBlock, computeGe, computeDomainGe } from '../lib/adaptive'
import { BANDS, DOMAIN_LABEL, MAX_BLOCKS, BLOCK_SIZE } from '../lib/constants'
import { estimateTopPercent } from '../lib/percentile'

const KEYS = ['A', 'B', 'C', 'D']

export default function Test() {
  const nav = useNavigate()
  const { state } = useLocation()
  const [questions, setQuestions] = useState(null)
  const [error, setError] = useState(null)
  const [block, setBlock] = useState([])
  const [qIndex, setQIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answeredCount, setAnsweredCount] = useState(0)
  const [saving, setSaving] = useState(false)

  const engineRef = useRef(null)
  const blockAnswersRef = useRef([])
  const startedAtRef = useRef(new Date().toISOString())

  useEffect(() => {
    if (!state?.name || !state?.grade) nav('/', { replace: true })
  }, [state, nav])

  useEffect(() => {
    if (!state?.grade) return
    supabase
      .from('questions')
      .select('*')
      .eq('active', true)
      .then(({ data, error }) => {
        if (error || !data || data.length === 0) {
          setError('문항을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.')
          return
        }
        setQuestions(data)
        const engine = createEngine(state.grade)
        engineRef.current = engine
        setBlock(pickBlock(engine, data))
      })
  }, [state])

  const question = block[qIndex]
  const totalEstimate = MAX_BLOCKS * BLOCK_SIZE
  const progress = Math.min((answeredCount / totalEstimate) * 100, 96)

  const submitAnswer = async () => {
    if (selected === null || !question) return
    const engine = engineRef.current
    blockAnswersRef.current.push({
      questionId: question.id,
      band: question.band,
      domain: question.domain,
      chosen: selected,
      correct: selected === question.answer,
    })
    setAnsweredCount(c => c + 1)
    setSelected(null)

    if (qIndex + 1 < block.length) {
      setQIndex(qIndex + 1)
      return
    }

    applyBlock(engine, blockAnswersRef.current)
    blockAnswersRef.current = []

    if (!engine.done) {
      setBlock(pickBlock(engine, questions))
      setQIndex(0)
      return
    }

    setSaving(true)
    const ge = computeGe(engine)
    const domainGe = computeDomainGe(engine)
    const topPercent = estimateTopPercent(ge, state.grade)
    const payload = {
      student_name: state.name,
      student_grade: state.grade,
      phone: state.phone || null,
      started_at: startedAtRef.current,
      finished_at: new Date().toISOString(),
      final_band: engine.finalBand,
      ge,
      domain_ge: domainGe,
      percentile: topPercent,
      responses: engine.answers,
    }
    const { error: insertError } = await supabase.from('test_sessions').insert(payload)
    nav('/result', {
      replace: true,
      state: { ...payload, saveFailed: Boolean(insertError) },
    })
  }

  if (error) {
    return (
      <div className="shell">
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>{error}</p>
          <button className="btn btn--ghost" onClick={() => nav('/')}>처음으로</button>
        </div>
      </div>
    )
  }

  if (!questions || !question || saving) {
    return (
      <div className="shell">
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <div className="mascot-hero" style={{ margin: '0 auto 16px', width: 96, height: 96 }}>
            <img src="/selena-face.png" alt="" />
          </div>
          <p className="muted">{saving ? '셀레나가 결과를 분석하고 있어요…' : '문제를 준비하고 있어요…'}</p>
        </div>
      </div>
    )
  }

  const bandLabel = BANDS.find(b => b.id === question.band)?.label

  return (
    <div className="shell">
      <div className="brand">
        <div className="brand__logo"><img src="/selena-face.png" alt="" /></div>
        <div>
          <div className="brand__name">영어 레벨테스트</div>
          <div className="brand__sub">{state?.name} · {answeredCount + 1}번째 문제</div>
        </div>
      </div>

      <div className="progress" aria-hidden="true">
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>

      <div className="card">
        <div className="q-meta">
          <span className="chip">{DOMAIN_LABEL[question.domain]}</span>
          <span className="chip chip--soft">{bandLabel} 수준</span>
        </div>

        {question.passage && <div className="passage">{question.passage}</div>}
        <p className="q-prompt">{question.prompt}</p>

        <div className="options" role="radiogroup" aria-label="보기">
          {question.options.map((opt, i) => (
            <button key={i}
              className={`option ${selected === i ? 'option--selected' : ''}`}
              role="radio" aria-checked={selected === i}
              onClick={() => setSelected(i)}>
              <span className="option__key">{KEYS[i]}</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>

        <button className="btn btn--primary btn--block" style={{ marginTop: 22 }}
          disabled={selected === null} onClick={submitAnswer}>
          {qIndex + 1 < block.length ? '다음 문제' : '제출하기'}
        </button>
      </div>
    </div>
  )
}
