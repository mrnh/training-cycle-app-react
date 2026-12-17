const props = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

/** Arrow up out of a tray: export a backup. */
export const ExportIcon = () => (
  <svg {...props}>
    <path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5" />
  </svg>
)

/** Arrow down into a tray: import a backup. */
export const ImportIcon = () => (
  <svg {...props}>
    <path d="M12 4v11M8 11l4 4 4-4M5 14v5h14v-5" />
  </svg>
)

/** A table: export the workouts as CSV. */
export const TableIcon = () => (
  <svg {...props}>
    <path d="M4 5h16v14H4zM4 10h16M4 15h16M10 5v14" />
  </svg>
)
