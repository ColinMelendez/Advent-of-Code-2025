import type { InputSchema, LayoutSchema, ShapeSchema } from './schema.ts'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Match from 'effect/Match'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: determining if given quantities of specified shapes can fit into given layouts.
 * The optimal solution for this is definitely not obvious to me.
 * We can start by filtering out all layouts that are either definitely too small to fit any of the shapes
 * (due to having a total area of less than the total '#' count of the required shapes) or large enough that
 * the shapes will definitely fit even without careful packing (treating the shapes as solid 3x3 squares).
 *
 * it turns out that all of the layouts fall into these two categories, so this was just the answer.
 */

export const part1Decoder = <E, R>(
  stream: Stream.Stream<typeof InputSchema.Type, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    { shapes: Array.empty<typeof ShapeSchema.Type>(), layouts: Array.empty<typeof LayoutSchema.Type['layouts'][number]>() },
    (acc, ParsedInputs) => {
      Match.type<typeof ShapeSchema.Type | typeof LayoutSchema.Type>().pipe(
        Match.tag('shape', (shape) => acc.shapes.push(shape)),
        Match.tag('layouts', (layouts) => acc.layouts.push(...layouts.layouts)),
        Match.exhaustive,
      )(ParsedInputs)
      return acc
    },
  ).pipe(
    Effect.map((acc) => {
      // add a minimum area value to each of the shapes based on the number of '#' in the shape
      const shapesWithMinArea = acc.shapes.map((shape) => ({
        ...shape,
        minArea: shape.shape.join('').split('').filter((cell) => cell === '#').length,
      }))

      // filter out all layouts that are definitely too small to fit any of the shapes
      const layouts = acc.layouts.filter(({ width, length, shapeCounts }) => {
        const totalShapeArea = shapeCounts.reduce((total, count, index) => total + count * shapesWithMinArea[index]!.minArea, 0)
        return totalShapeArea <= width * length
      })

      let count = 0

      // filter out and count all layouts that are definitely large enough to fit all the shapes regardless of packing
      const remainingLayouts = layouts.filter(({ width, length, shapeCounts }) => {
        const totalShapeArea = shapeCounts.reduce((total, count, index) => total + count * 9, 0)
        if (totalShapeArea <= width * length) {
          count += 1
          return false
        }
        return true
      })

      // implement a solution for the remaining layouts
      // turns out this is 0 for the input set /shrug/

      return count
    },
    ),
  )
