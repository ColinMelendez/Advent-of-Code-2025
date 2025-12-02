import type * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy:
 * We want to check every possible sequence for base patterns of length 1 to
 * length Math.floor(lowerString.length / 2) and see if they fall within the range.
 */

export const part2Decoder = <E, R>(
  stream: Stream.Stream<{ readonly lower: number, readonly upper: number }, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    0,
    (acc, { lower, upper }) => {
      const lowerString = String(lower)
      let baseSequence: string = ''
      const foundSet = new Set<number>()

      // loop to account for the fact the lower and upper may have different numbers of digits
      for (let maxLength = lowerString.length; maxLength <= String(upper).length; maxLength++) {
        // iterate for baseSequence lengths
        for (let i = 1; i <= Math.floor(maxLength / 2); i++) {
          const repeatCount = maxLength / i
          // if i is not a divisor of maxLength, or would not repeat, skip
          if (!Number.isInteger(repeatCount) || repeatCount < 2) {
            continue
          }
          baseSequence = '1'.padEnd(i, '0')
          let nextPossibleSequence = Number(baseSequence.repeat(repeatCount))
          while (baseSequence.length === i && nextPossibleSequence <= upper) {
            if (nextPossibleSequence >= lower) {
              if (!foundSet.has(nextPossibleSequence)) {
                foundSet.add(nextPossibleSequence)
                acc += nextPossibleSequence
              }
            }
            baseSequence = String(Number(baseSequence) + 1)
            nextPossibleSequence = Number(baseSequence.repeat(repeatCount))
          }
        }
      }

      return acc
    },
  )
