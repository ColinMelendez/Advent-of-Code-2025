import * as Effect from 'effect/Effect'
import * as Match from 'effect/Match'
import * as Predicate from 'effect/Predicate'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: how many of the given numbers fall into any of the given ranges?
 * Collect the input stream of numbers and ranges into a list of ranges, and a list of numbers.
 * Then, for each number, iterate through the list of ranges and check if the number falls within any of them.
 */

export const part1Decoder = <E, R>(
  stream: Stream.Stream<readonly [number, '-', number] | number, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    { ranges: new Array<{ low: number, high: number }>(), numbers: new Array<number>() },
    (acc, element) => {
      Match.type<readonly [number, '-', number] | number>().pipe(
        Match.when(Predicate.isNumber, (number) => acc.numbers.push(number)),
        Match.when([Predicate.isNumber, Match.any, Predicate.isNumber], ([low, _, high]) => acc.ranges.push({ low, high })),
        Match.exhaustive,
      )(element)
      return acc
    },
  ).pipe(
    Effect.map(({ ranges, numbers }) =>
      numbers.reduce((outerTotal, number) => {
        for (const range of ranges) {
          if (number >= range.low && number <= range.high) {
            return outerTotal + 1
          }
        }
        return outerTotal
      }, 0),
    ),
  )
