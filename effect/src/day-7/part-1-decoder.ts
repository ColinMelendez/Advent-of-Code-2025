import type { Line } from './schema.ts'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: Counting the number of splitter nodes that are visited by traversing the input graph.
 * This is a tree traversal problem. We're basically just building a tree and
 * counting the nodes (which we can do while building it). We just need a simple tree data structure
 * to represent the tree, and a function to build the tree from the lines of the input (which is
 * sorta like a graph).
 *
 * Actually scratch that, the input can just be the tree itself. we simply do a preorder traversal of the
 * input "tree" with special logic for going between nodes. We need to keep track of visited nodes to avoid
 * counting already-visited nodes from the input graph.
 *
 */

export const part1Decoder = <E, R>(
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
      const counter = { value: 0 }
      const visited = new Set<string>()
      const traverseAndCount = ({ y, x}: { y: number, x: number }) => {
        const row = graph.at(y)
        if (row === undefined) {
          return void 0
        }
        const node = row.at(x)
        if (node === undefined) {
          return void 0
        }
        if (node === '.') {
          // traverse down by 1
          traverseAndCount({ y: y + 1, x })
        }
        if (node === '^' && !visited.has(`${y},${x}`)) {
          // traverse to the nodes to the right and left
          counter.value += 1
          visited.add(`${y},${x}`)
          traverseAndCount({ y, x: x - 1 })
          traverseAndCount({ y, x: x + 1 })
        }
      }
      // Start traversal from the node below the starting point (S)
      traverseAndCount({ y: 1, x: graph.at(0)!.indexOf('S') })
      return counter.value
    },
    ),
  )
