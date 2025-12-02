import type * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

export const part1Decoder = <E, R>(
  stream: Stream.Stream<{ readonly lower: number, readonly upper: number }, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    0,
    (acc, { lower, upper }) => {
      const base = String(lower)
      const oddLength = base.length % 2 === 1
      let firstHalf: string = '0'
      if (oddLength) {
        firstHalf = '1'.padEnd(Math.floor(base.length / 2) + 1, '0')
      }
      else {
        firstHalf = base.slice(0, Math.floor(base.length / 2))
      }
      let nextPossibleSequence = Number(firstHalf + firstHalf)
      while (nextPossibleSequence <= upper) {
        if (nextPossibleSequence >= lower) {
          acc += nextPossibleSequence
        }
        firstHalf = String(Number(firstHalf) + 1)
        nextPossibleSequence = Number(firstHalf + firstHalf)
      }
      return acc
    },
  )
