import { fmt, unit } from '../format'

/**
 * The planned work of an exercise card: "6×4 @ 80 kg", the weight in bold. Sets that differ
 * (perSet: [{ w, r, plus }]) read "5 / 5 / 5+ @ 82 / 95 / 107 kg". An optional `label` goes in front.
 * A `bodyweight` exercise shows no weight: "3×10".
 */
export default function Planned({ sets, reps, weight, perSet, label, bodyweight = false }) {
  if (bodyweight)
    return (
      <p className="muted small">
        {label && `${label} `}<strong className="planned">{perSet ? perSet.map((s) => `${s.r}${s.plus ? '+' : ''}`).join(' / ') : `${sets}×${reps}`}</strong>
      </p>
    )
  if (perSet)
    return (
      <p className="muted small">
        {label && `${label} `}{perSet.map((s) => `${s.r}${s.plus ? '+' : ''}`).join(' / ')} @{' '}
        <strong className="planned">{perSet.map((s) => fmt(s.w)).join(' / ')} {unit()}</strong>
      </p>
    )
  return (
    <p className="muted small">
      {label && `${label} `}{sets}×{reps} @ <strong className="planned">{fmt(weight)} {unit()}</strong>
    </p>
  )
}
