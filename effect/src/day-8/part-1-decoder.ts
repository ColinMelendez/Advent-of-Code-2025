import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Order from 'effect/Order'
import * as Stream from 'effect/Stream'
import { DisjointSets } from '../../lib/disjoint-sets.ts'

/**
 * Part 1 general strategy: finding the product of the largest 3 circuits formed by the shortest 1000 connections.
 * This problem is is rather frustrating. It seems that the best solution has to be O(n^2): Iterating
 * over all coordinates for each coordinate to find the minimum distance pair for each one. the grouping
 * can be achieved by just just storing each pair in a set that contains it's pair.
 *
 * Disjoint sets (Union-Find) is the natural data structure for the circuits in this problem, but since I dont have
 * that data structure built-in and I am lazy, I could just make a simple hash index containing each coordinate
 * and store a reference to the set containing it there.
 *
 * I was delayed in completing this problem so I might as well just implement a quick-and-dirty Disjoint Sets.
 *
 * Actually I built a very nice Disjoint Sets Implementation with all the features I wanted. Maybe I'll publish it as a library.
 */

/**
 * Calculate the absolute value of the distance between two coordinates.
 */
const distanceBetween = (a: readonly [number, number, number], b: readonly [number, number, number]): number => {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)
}

export const part1Decoder = <E, R>(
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

      // compute all pairwise distances
      const allPairs: Array<[readonly [number, number, number], readonly [number, number, number]]> = []
      for (let i = 0; i < coordinates.length; i++) {
        for (let j = i + 1; j < coordinates.length; j++) {
          allPairs.push([coordinates[i]!, coordinates[j]!])
        }
      }

      // sort the pairs by distance
      const sortedPairs = Array.sortWith(allPairs, (a) => distanceBetween(a[0], a[1]), Order.number)

      // connect the 1000 shortest-distance pairs
      for (let i = 0; i < 1000; i++) {
        disjointSets.union(sortedPairs[i]![0], sortedPairs[i]![1])
      }

      // get the sets from the disjoint sets and find the 3 largest sets
      const sets = disjointSets.findAllSets()
      const top3Sets = sets.sort((a, b) => b.length - a.length).slice(0, 3)
      const product = top3Sets.reduce((acc, set) => acc * set.length, 1)
      return product
    }),
  )
