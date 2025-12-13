import type * as Effect from 'effect/Effect'
import type { Bank } from './schema.ts'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: forming the largest number from twelve digits in the array joined left-to-right.
 * This is not fundamentally different from part 1, and there's no reason that we can't just extend the logic
 * to include 12 cases in the loop and twelve after the loop. It's finite, who cares? That might even be the
 * most computationally efficient (O(m*n)). But let's see if there isn't a more elegant abstraction.
 *
 * ok this is what I'll do:
 * To find each number (in order): Scan the bank backwards (from high to low indices), finding the largest value
 * between the starting index (length - 13 + n) and the index that was found in the previous scan.
 * note: in the case of equal values, we want to get the leftmost (lowest) index possible for each digit so that
 * following digits wont be improperly bounded.
 *
 */

export const part2Decoder = <E, R>(
  stream: Stream.Stream<Bank, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    0,
    (acc, batteryBank) => {
      let boundaryIndex = -1
      const startIndex = batteryBank.length - 12
      const digits = Array.from({ length: 12 }, (_, index) => {
        let value = 0
        let nextBoundary = boundaryIndex + 1
        for (let i = startIndex + index; i > boundaryIndex; i--) {
          if (batteryBank.at(i)! >= value) {
            value = batteryBank.at(i)!
            nextBoundary = i
          }
        }
        boundaryIndex = nextBoundary
        return value
      })

      console.log(digits)

      return acc + digits.reduceRight((total, digit, index) => total + digit * 10 ** (digits.length - index - 1), 0)
    },
  )
