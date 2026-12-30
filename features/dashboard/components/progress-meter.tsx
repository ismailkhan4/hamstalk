/** How many of the lessons on the map learners can take. */
export function ProgressMeter({
  live,
  total,
}: {
  live: number
  total: number
}) {
  return (
    <div>
      <p className="text-sm text-secondary-text">
        <b className="text-foreground tabular-nums">{live}</b> of{" "}
        <span className="tabular-nums">{total}</span>{" "}
        {total === 1 ? "lesson" : "lessons"} live
      </p>
      <span
        aria-hidden="true"
        className="mt-2 block h-2 overflow-hidden rounded-full bg-muted"
      >
        <span
          className="block h-full rounded-full bg-primary"
          style={{ width: `${total ? (live / total) * 100 : 0}%` }}
        />
      </span>
    </div>
  )
}
