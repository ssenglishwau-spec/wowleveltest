import { gradeLabel } from '../lib/constants'

/**
 * 초3~고3 눈금자 위에 학생의 GE 위치(핑크 마커)와
 * 실제 학년 위치(네이비 외곽 마커)를 함께 표시합니다.
 */
export default function GeRuler({ ge, grade }) {
  const W = 640, H = 118
  const padL = 22, padR = 22
  const trackY = 64
  const span = W - padL - padR

  // GE 3~13 → x 좌표
  const x = v => padL + ((Math.min(Math.max(v, 3), 13) - 3) / 10) * span

  const gradeGe = Math.min(Math.max(grade, 3) + 0.5, 12.5)
  const studentX = x(ge)
  const gradeX = x(gradeGe)
  const ahead = ge >= gradeGe

  const ticks = Array.from({ length: 10 }, (_, i) => i + 3) // 학년 3~12 (초3~고3)

  return (
    <div className="ruler" role="img"
      aria-label={`학생 수준 GE ${ge}, 실제 학년 ${gradeLabel(grade)} 위치를 표시한 눈금자`}>
      <svg viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg">
        <rect x={padL} y={trackY - 4} width={span} height={8} rx={4} fill="#f0e3ea" />
        <rect
          x={Math.min(gradeX, studentX)} y={trackY - 4}
          width={Math.max(Math.abs(studentX - gradeX), 2)} height={8} rx={4}
          fill={ahead ? '#e8127c' : '#e0524f'} opacity="0.3"
        />
        {ticks.map(g => (
          <g key={g}>
            <line x1={x(g)} y1={trackY - 9} x2={x(g)} y2={trackY + 9}
              stroke="#a59cb3" strokeWidth={g === 3 || g === 7 || g === 10 ? 1.6 : 0.8} />
            <text x={x(g)} y={trackY + 28} textAnchor="middle"
              fontSize="10.5" fill="#a59cb3" fontWeight={g === 7 || g === 10 ? 700 : 500}>
              {gradeLabel(g)}
            </text>
          </g>
        ))}
        {/* 실제 학년 마커 */}
        <g>
          <circle cx={gradeX} cy={trackY} r={8} fill="#ffffff" stroke="#1e2566" strokeWidth="2.5" />
          <text x={gradeX} y={trackY - 18} textAnchor="middle"
            fontSize="10.5" fill="#1e2566" fontWeight="700">현재 학년</text>
        </g>
        {/* 학생 GE 마커 */}
        <g>
          <line x1={studentX} y1={14} x2={studentX} y2={trackY - 12}
            stroke="#e8127c" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={studentX} cy={trackY} r={10} fill="#e8127c" />
          <circle cx={studentX} cy={trackY} r={4} fill="#ffffff" />
          <text x={studentX} y={10} textAnchor="middle"
            fontSize="11" fill="#e8127c" fontWeight="800"
            fontFamily="'IBM Plex Mono', monospace">GE {Number(ge).toFixed(1)}</text>
        </g>
      </svg>
    </div>
  )
}
