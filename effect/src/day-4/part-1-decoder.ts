import * as Chunk from 'effect/Chunk'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: very straightforward. flat map the warehouse layout, converting each space that is
 * an accessible '@' entry to an 'x', then count the number of 'x' entries. A utility to encapsulate the logic
 * for getting the surrounding spaces would also probably be a good abstraction to have.
 *
 */
const getSurroundingRolls = (warehouseLayout: (readonly ('.' | '@')[])[], x: number, y: number): readonly ('.' | '@')[] => {
  const spaces: ('.' | '@')[] = []
  for (let i = x - 1; i <= x + 1; i++) {
    for (let j = y - 1; j <= y + 1; j++) {
      if (i === x && j === y) {
        continue
      }
      if (i >= 0 && i < warehouseLayout.length && j >= 0 && j < warehouseLayout.at(0)!.length) {
        spaces.push(warehouseLayout.at(i)?.at(j) ?? '.')
        continue
      }
      else {
        spaces.push('.')
      }
    }
  }
  return spaces
}

export const part1Decoder = <E, R>(
  stream: Stream.Stream<readonly ('.' | '@')[], E, R>,
): Effect.Effect<number, E, R> =>
  Effect.gen(function* () {
    const warehouseLayout = yield* Stream.runCollect(stream).pipe(
      Effect.map(Chunk.toArray),
    )

    const accessibleRolls = warehouseLayout.flatMap((row, x) => row.map((space, y) =>
      space === '@' && getSurroundingRolls(warehouseLayout, x, y).filter((roll) => roll === '@').length < 4
        ? 'x'
        : space,
    )).reduce((total, roll) => total + (roll === 'x' ? 1 : 0), 0)

    return accessibleRolls
  })
