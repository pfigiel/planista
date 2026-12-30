type Edge = { fromTaskId: number; toTaskId: number }

// Whether adding "from blocks to" would close a loop: true when `to` already blocks `from`,
// directly or through other tasks.
export const makesLoop = (edges: Edge[], from: number, to: number) => {
  const blockedBy = new Map<number, number[]>()

  for (const edge of edges)
    blockedBy.set(edge.fromTaskId, [...(blockedBy.get(edge.fromTaskId) ?? []), edge.toTaskId])

  const seen = new Set<number>()
  const queue = [to]

  while (queue.length > 0) {
    const task = queue.shift()

    if (task === undefined || seen.has(task)) continue
    if (task === from) return true

    seen.add(task)
    queue.push(...(blockedBy.get(task) ?? []))
  }

  return false
}
