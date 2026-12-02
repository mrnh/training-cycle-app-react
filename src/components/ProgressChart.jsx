import { useState } from 'react'
import Chevron from './Chevron'
import Segmented from './Segmented'
import { fmt, fmtDateShort, unit } from '../format'
import { progressSeries, setsSummary } from '../history'
import { t } from '../i18n'

const W = 320
const H = 150
const PAD = { left: 40, right: 12, top: 14, bottom: 26 }
const METRICS = ['weight', 'reps', 'volume']

/**
 * The best value of each session of an exercise over time, as a line (rows from exerciseHistory,
 * oldest first). A radio selector below it picks the value: heaviest weight, most reps or most volume of
 * a set. Tap a point to read its value; the latest one is shown first. Plain SVG, drawn in the
 * theme's colours. The tag with the selected session is a button: `onOpen(point)` shows that workout.
 */
export default function ProgressChart({ rows, bodyweight = false, onOpen }) {
  // A bodyweight exercise has no weight, so only its reps are charted (and there is nothing to choose)
  const metrics = bodyweight ? ['reps'] : METRICS
  const [metric, setMetric] = useState(bodyweight ? 'reps' : 'weight')
  const [picked, setPicked] = useState(null) // index of the tapped point; null = the latest
  const points = progressSeries(rows, metric)
  const text = (v) => (metric === 'reps' ? `${v}` : `${fmt(v)} ${unit()}`)
  const shown = picked ?? points.length - 1
  const sel = points.length >= 2 ? points[shown] : null

  return (
    <>
      {/* The title, with the selected session as a tinted tag next to it on the right */}
      <div className="progress-head">
        <h2>{t('exerciseHistory.progress')}</h2>
        {sel && (
          <button className="progress-info" aria-label={t('exerciseHistory.openWorkout', { when: sel.date ? fmtDateShort(sel.date) : '' })} onClick={() => onOpen(sel)}>
            {/* Weight and reps are in the sets below; only a volume is a number of its own */}
            <span className="progress-read">
              {metric === 'volume' && <strong>{text(sel.value)}</strong>}
              {sel.date && <span className="muted small">{metric === 'volume' ? ' · ' : ''}{fmtDateShort(sel.date)}</span>}
              <Chevron size={14} />
            </span>
            {/* The sets of that session, as in the history below */}
            <span className="muted small progress-sets">{setsSummary(bodyweight ? sel.sets.map((x) => ({ ...x, w: 0 })) : sel.sets)}</span>
          </button>
        )}
      </div>
      {points.length < 2 ? (
        <p className="muted small">{t('exerciseHistory.progressEmpty')}</p>
      ) : (
        <Chart points={points} metric={metric} text={text} shown={shown} onPick={setPicked} />
      )}
      {/* As wide as its buttons, like every selector in the app (a card stretches its children otherwise) */}
      {metrics.length > 1 && (
        <div className="progress-select">
          <Segmented
            label={t('exerciseHistory.progressValue')}
            options={metrics.map((m) => ({ id: m, label: t(`exerciseHistory.metric.${m}`) }))}
            value={metric}
            onChange={(m) => {
              setMetric(m)
              setPicked(null)
            }}
          />
        </div>
      )}
    </>
  )
}

function Chart({ points, text, shown, onPick, metric }) {
  // Spread by date when every session has one (and they differ), else evenly
  const times = points.map((p) => (p.date ? Date.parse(p.date) : NaN))
  const byDate = times.every((x) => !Number.isNaN(x)) && times[0] !== times.at(-1)
  const xs = points.map((_, i) => (byDate ? (times[i] - times[0]) / (times.at(-1) - times[0]) : i / (points.length - 1)))
  const values = points.map((p) => p.value)
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  // Three guide lines: the highest, the middle and the lowest value. A flat line sits in the middle
  const y = (v) => (hi === lo ? (PAD.top + H - PAD.bottom) / 2 : H - PAD.bottom - ((v - lo) / (hi - lo)) * (H - PAD.bottom - PAD.top))
  const x = (f) => PAD.left + f * (W - PAD.left - PAD.right)
  const label = (v) => (metric === 'reps' ? `${v}` : fmt(v))

  return (
    <figure className="progress">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('exerciseHistory.progressChart', { from: text(values[0]), to: text(values.at(-1)) })}>
        {[hi, (hi + lo) / 2, lo].filter((v, i, a) => a.indexOf(v) === i).map((v) => (
          <g key={v}>
            <line className="grid" x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} />
            <text className="axis" x={PAD.left - 6} y={y(v)} textAnchor="end" dominantBaseline="middle">{label(v)}</text>
          </g>
        ))}
        <polyline className="line" points={points.map((_, i) => `${x(xs[i])},${y(values[i])}`).join(' ')} />
        {points.map((p, i) => (
          <g key={p.key} onClick={() => onPick(i)}>
            <circle className="hit" cx={x(xs[i])} cy={y(values[i])} r="14" />
            <circle className={i === shown ? 'dot picked' : 'dot'} cx={x(xs[i])} cy={y(values[i])} r={i === shown ? 5 : 3.5} />
          </g>
        ))}
        {points[0].date && (
          <>
            <text className="axis" x={x(xs[0])} y={H - 6} textAnchor="start">{fmtDateShort(points[0].date)}</text>
            <text className="axis" x={x(xs.at(-1))} y={H - 6} textAnchor="end">{fmtDateShort(points.at(-1).date)}</text>
          </>
        )}
      </svg>
    </figure>
  )
}
