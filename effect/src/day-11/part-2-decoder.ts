import type { AdjacencyListLineSchema } from './schema.ts'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: find all paths from the starting node ('svr') to
 * the end node ('out') *that visit both nodes 'dac' and 'fft' in any order*.
 * This is pretty similar to the last one, but now we should probably switch to
 * a recursive implementation so that we can implicitly keep track of whether
 * we have seen the two intermediate nodes on the current path.
 *
 * In order to make the problem tractable, we will have to memoize the results
 * for each node, and in order to not miss solutions, we will have to memoize
 * relative to our current progress on finding the intermediate targets. This
 * can be done by just making a composite key of each node and a bitmask
 * representing the intermediate targets we have visited so far.
 *
 * Again, we assume that each node has at least one outgoing edge, and
 * that there are no cycles in the graph.
 */

const START = 'svr'
const END = 'out'
const TARGET_1 = 'dac'
const TARGET_2 = 'fft'

export const part2Decoder = <E, R>(
  stream: Stream.Stream<typeof AdjacencyListLineSchema.Type, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    new Map<string, readonly string[]>(),
    (acc, { node, connections }) => {
      acc.set(node, connections)
      return acc
    },
  ).pipe(
    Effect.map((graph) => {
      // Memo: "node-bitmask" count of valid paths from here
      const memo = new Map<string, number>()

      const countPaths = (node: string, targetMask: number): number => {
        // Update mask if at a target node
        let newMask = targetMask
        if (node === TARGET_1)
          newMask |= 1
        if (node === TARGET_2)
          newMask |= 2

        // if we have already visited this node from this relevant traversal
        // state, return the memoized result
        const key = `${node}-${newMask}`
        if (memo.has(key))
          return memo.get(key)!

        let count = 0
        if (node === END) {
          count = newMask === 3 ? 1 : 0 // Both targets visited?
        }
        else {
          for (const neighbor of graph.get(node)!) {
            count += countPaths(neighbor, newMask)
          }
        }

        memo.set(key, count)
        return count
      }

      return countPaths(START, 0)
    }),
  )
