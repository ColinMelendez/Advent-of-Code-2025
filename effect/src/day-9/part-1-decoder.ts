import type { Point } from './schema.ts'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Order from 'effect/Order'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: finding the largest rectangle that spans between two points.
 * This problem is reminiscent of yesterday's. We can just define an area metric function
 * and use it to sort all pairs of points, then just take the largest one.
 */

const areaEnclosing = (a: Point, b: Point): number => {
  return (Math.abs((a[0] - b[0])) + 1) * (Math.abs((a[1] - b[1])) + 1)
}

export const part1Decoder = <E, R>(
  stream: Stream.Stream<Point, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<Point>(),
    (acc, point) => {
      return Array.append(acc, point)
    },
  ).pipe(
    Effect.map((acc) => {
      // generate the pairs of points
      const allPairs = Array.cartesian(acc, acc)
      // sort the pairs by area
      const sortedPairs = Array.sortWith(allPairs, (a) => areaEnclosing(a[0], a[1]), Order.number)
      // return the largest area
      return areaEnclosing(sortedPairs.at(-1)![0], sortedPairs.at(-1)![1])
    },
    ),
  )
