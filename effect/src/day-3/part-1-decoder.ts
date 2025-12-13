import type * as Effect from 'effect/Effect'
import type { Bank } from './schema.ts'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: forming the largest number from two digits in the array joined left-to-right.
 * Loop through the array and find the largest number for num1, and the next largest number for num2.
 * If a larger number than the existing num1 is found, update num1 and let the next largest number found become
 * the new num2. Upon reaching the second-to-last digit, the last digit can only possibly replace num2 even if it
 * is larger than num1.
 *
 */

export const part1Decoder = <E, R>(
  stream: Stream.Stream<Bank, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    0,
    (acc, batteryBank) => {
      let digit1 = batteryBank.at(0)!
      let digit2 = batteryBank.at(1)!
      for (let i = 1; i < batteryBank.length - 1; i++) {
        if (batteryBank.at(i)! > digit1) {
          digit2 = batteryBank.at(i + 1)!
          digit1 = batteryBank.at(i)!
        }
        else if (batteryBank.at(i)! > digit2) {
          digit2 = batteryBank.at(i)!
        }
      }
      if (batteryBank.at(batteryBank.length - 1)! > digit2) {
        digit2 = batteryBank.at(batteryBank.length - 1)!
      }
      return acc + digit1 * 10 + digit2
    },
  )
