import type { Line } from './schema.ts'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: Finding the total number of paths from the starting point (S) to the bottom of the graph.
 * This is almost the exact same as part 1, and the part 1 solution can
 * basically just be reused. The only tweak is that we dont want to skip paths that cross the same
 * nodes as other paths (drop the visited Set), and we want to kno the total number of paths to the
 * bottom, which I think is just the number of nodes visited (including duplicates) pus 1?
 * Alternatively, the logic could be changed to count when we hit an undefined (end) row or node.
 *
 * Late realization: without caching the overlapping results, the complexity of the solution explodes
 * and literally takes too long to run, so memoization is required.
 *
 */
const cache = new Map<string, unknown>()
const memoize = <T extends (...args: any[]) => any>(fn: T): ((...args: Parameters<T>) => ReturnType<T>) => {
  return (...args: Parameters<T>) => {
    const key = JSON.stringify(args)
    if (cache.has(key)) {
      // eslint-disable-next-line ts/no-unsafe-type-assertion, ts/no-unsafe-return
      return cache.get(key) as ReturnType<T>
    }
    // eslint-disable-next-line ts/no-unsafe-type-assertion
    const result = fn(...args) as ReturnType<T>
    cache.set(key, result)
    // eslint-disable-next-line ts/no-unsafe-return
    return result
  }
}

export const part2Decoder = <E, R>(
  stream: Stream.Stream<Line, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<Line>(),
    (acc, line) => {
      return Array.append(acc, line)
    },
  ).pipe(
    Effect.map((graph) => {
      const traverseAndCount = ({ y, x}: { y: number, x: number }): number => {
        const row = graph.at(y)
        if (row === undefined) {
          return 1
        }
        const node = row.at(x)
        if (node === undefined) {
          return 1
        }
        if (node === '.') {
          // traverse down by 1
          return traverseAndCount({ y: y + 1, x })
        }
        if (node === '^') {
          return memoize(traverseAndCount)({ y, x: x - 1 }) + memoize(traverseAndCount)({ y, x: x + 1 })
        }
        return 0
      }
      // Start traversal from the node below the starting point (S)
      return traverseAndCount({ y: 1, x: graph.at(0)!.indexOf('S') })
    },
    ),
  )
