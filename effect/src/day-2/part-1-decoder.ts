import type * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

export const part1Decoder = <E, R>(
  stream: Stream.Stream<{ readonly lower: number, readonly upper: number }, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    0,
    (acc, { lower, upper }) => {
      const lowerString = String(lower)
      const oddLength = lowerString.length % 2 === 1
      let baseSequence: string = '0'
      if (oddLength) {
        baseSequence = '1'.padEnd(Math.floor(lowerString.length / 2) + 1, '0')
      }
      else {
        baseSequence = lowerString.slice(0, Math.floor(lowerString.length / 2))
      }
      let nextPossibleSequence = Number(baseSequence + baseSequence)
      while (nextPossibleSequence <= upper) {
        if (nextPossibleSequence >= lower) {
          acc += nextPossibleSequence
        }
        baseSequence = String(Number(baseSequence) + 1)
        nextPossibleSequence = Number(baseSequence + baseSequence)
      }
      return acc
    },
  )
