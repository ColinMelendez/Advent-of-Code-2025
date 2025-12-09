import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Order from 'effect/Order'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: finding the largest rectangle that fits inside the polygon
 * formed by walking the input points in order.
 * This is much harder than part 1 and I am not exactly sure how to approach it.
 * My first impulse is to just generate all possible rectangles and sort them like
 * in part 1, and then check each one for whether it fits inside the polygon. That
 * approach might not be tractable though, as it is O(n^3). The fact that all edges in the
 * polygon are are either vertical or horizontal might make it possible to work with if
 * we split the edges into vertical and horizontal and maybe also use segment trees to
 * reduce the number of edges to check for each rectangle.
 *
 * It turns out that the naive approach is totally adequate, so I will save the
 * segment trees for another time.
 */

const areaEnclosing = (a: readonly [number, number], b: readonly [number, number]): number => {
  return (Math.abs((a[0] - b[0])) + 1) * (Math.abs((a[1] - b[1])) + 1)
}

export const part2Decoder = <E, R>(
  stream: Stream.Stream<readonly [number, number], E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<readonly [number, number]>(),
    (acc, point) => {
      return Array.append(acc, point)
    },
  ).pipe(
    Effect.map((points) => {
      // generate the pairs of points
      const allPairs = Array.cartesian(points, points)
      // sort the pairs by area
      const sortedPairs = Array.sortWith(allPairs, (a) => areaEnclosing(a[0], a[1]), Order.number)

      // make a list of all vertical edges and all horizontal edges
      const vertical = []
      const horizontal = []
      for (let i = 0; i < points.length; i++) {
        const a = points[i]!
        const b = points[(i + 1) % points.length]!

        if (a[0] === b[0]) {
          vertical.push({
            x: a[0],
            yMin: Math.min(a[1], b[1]),
            yMax: Math.max(a[1], b[1]),
          })
        }
        else {
          horizontal.push({
            y: a[1],
            xMin: Math.min(a[0], b[0]),
            xMax: Math.max(a[0], b[0]),
          })
        }
      }

      // check if any of the 4 edges in each rectangle intersect with any of the vertical or horizontal edges
      for (let i = sortedPairs.length - 1; i >= 0; i--) {
        const pair = sortedPairs[i]!
        const a = pair[0]
        const b = pair[1]
        // normalize rectangle bounds
        const minX = Math.min(a[0], b[0])
        const maxX = Math.max(a[0], b[0])
        const minY = Math.min(a[1], b[1])
        const maxY = Math.max(a[1], b[1])
        // ensure no vertical edge crosses through the rectangle
        if (vertical.some((v) => v.x > minX && v.x < maxX && v.yMin < maxY && v.yMax > minY)) {
          continue
        }
        // ensure no horizontal edge crosses through the rectangle
        if (horizontal.some((h) => h.y > minY && h.y < maxY && h.xMin < maxX && h.xMax > minX)) {
          continue
        }
        // if we get here, the rectangle is valid
        return areaEnclosing(a, b)
      }

      return 0
    },
    ),
  )
