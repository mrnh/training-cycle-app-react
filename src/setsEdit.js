// Adapting all sets to set 1 while editing the sets of an exercise.

const differs = (draft, done, field) => draft.some((x, i) => i > 0 && !done[i] && (x[field] ?? null) !== draft[0][field])

/**
 * The fields ('w', 'r') of set 1 that were changed from `rows` to `draft`, hold a value, and
 * differ from at least one other set that is not done: what an "apply to all sets" button offers.
 */
export const adaptFields = (rows, draft, done) =>
  ['w', 'r'].filter((f) => draft[0]?.[f] != null && draft[0][f] !== (rows[0]?.[f] ?? null) && differs(draft, done, f))

/** `draft` with the given fields of set 1 copied to every other set that is not done. */
export const adaptSets = (draft, fields, done) =>
  draft.map((x, i) => (i === 0 || done[i] ? x : { ...x, ...Object.fromEntries(fields.map((f) => [f, draft[0][f]])) }))
