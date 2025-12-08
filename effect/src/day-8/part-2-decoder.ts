import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Order from 'effect/Order'
import * as Stream from 'effect/Stream'
import { DisjointSets } from '../../lib/disjoint-sets.ts'

/**
 * Part 2 general strategy: creating a minimum spanning tree and reporting the product of the
 * x coordinates of the last two nodes to be connected.
 *
 * Slightly weird desired result, but the problem is very straightforward (especially with the
 * disjoint sets data structure already built). It's just kruskal's algorithm, but we want to
 * also record the last two nodes that get connected.
 */

/**
 * Calculate the absolute value of the distance between two coordinates.
 */
const distanceBetween = (a: readonly [number, number, number], b: readonly [number, number, number]): number => {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)
}

export const part2Decoder = <E, R>(
  stream: Stream.Stream<readonly [number, number, number], E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<readonly [number, number, number]>(),
    (acc, line) => {
      return Array.append(acc, line)
    },
  ).pipe(
    Effect.map((coordinates) => {
      const disjointSets = new DisjointSets(coordinates)

      // compute all edges
      const allEdges: Array<[readonly [number, number, number], readonly [number, number, number]]> = []
      for (let i = 0; i < coordinates.length; i++) {
        for (let j = i + 1; j < coordinates.length; j++) {
          allEdges.push([coordinates[i]!, coordinates[j]!])
        }
      }

      // sort the edges by distance
      const sortedEdges = Array.sortWith(allEdges, (a) => distanceBetween(a[0], a[1]), Order.number)

      // built a minimum spanning tree using Kruskal's algorithm
      let lastConnectedNodes: [readonly [number, number, number], readonly [number, number, number]] = [[0, 0, 0], [0, 0, 0]]
      for (const edge of sortedEdges) {
        if (disjointSets.find(edge[0]) !== disjointSets.find(edge[1])) {
          disjointSets.union(edge[0], edge[1])
          lastConnectedNodes = edge
        }
      }

      // the result is the product of the x coordinates of the last two nodes to be connected
      const product = lastConnectedNodes[0][0] * lastConnectedNodes[1][0]
      return product
    }),
  )
