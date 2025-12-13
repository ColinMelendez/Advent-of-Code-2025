import type { Line } from './schema.ts'
import * as Chunk from 'effect/Chunk'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: a single tweak to the first solution would solve this: simply compute the fixed point of
 * marking accessible spots with 'x', then count the number of 'x' entries as before.
 */

const getSurroundingSpaces = (warehouseLayout: ('.' | '@' | 'x')[][], x: number, y: number): readonly ('.' | '@' | 'x')[] => {
  const spaces: ('.' | '@' | 'x')[] = []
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

export const part2Decoder = <E, R>(
  stream: Stream.Stream<Line, E, R>,
): Effect.Effect<number, E, R> =>
  Effect.gen(function* () {
    const warehouseLayout = yield* Stream.runCollect(stream).pipe(
      Effect.map(Chunk.toArray),
    )

    let accessibleRollsMap: ('.' | '@' | 'x')[][] = Array.from(warehouseLayout, (row) => Array.from(row))
    let changeFlag = true
    while (changeFlag) {
      changeFlag = false
      accessibleRollsMap = Array.from(accessibleRollsMap.map((row, x) => row.map((space, y) => {
        if (space === '@' && getSurroundingSpaces(accessibleRollsMap, x, y).filter((roll) => roll === '@').length < 4) {
          changeFlag = true
          return 'x'
        }
        else {
          return space
        }
      })), (row) => row)
    }

    return accessibleRollsMap.reduce((total, row) => total + row.filter((space) => space === 'x').length, 0)
  })
