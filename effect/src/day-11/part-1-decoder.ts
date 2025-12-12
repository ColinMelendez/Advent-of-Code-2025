import type { AdjacencyListLineSchema } from './schema.ts'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: find all paths from the starting node ('you') to the end node.
 * This seems pretty straightforward: just do a DFS traversal of the graph and count
 * up all the paths that reach the end node ('out').
 *
 * We can assume that each node has at least one outgoing edge, and
 * that there are no cycles in the graph.
 */

const START = 'you'
const END = 'out'

export const part1Decoder = <E, R>(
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
      let endCount = 0
      const stack = Array.empty<string>()
      stack.push(...graph.get(START)!)
      while (stack.length > 0) {
        const currentNode = stack.pop()!
        if (currentNode === END) {
          endCount++
          continue
        }
        stack.push(...graph.get(currentNode)!)
      }

      return endCount
    },
    ),
  )
