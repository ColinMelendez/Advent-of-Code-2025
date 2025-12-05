import { Match, Order, Predicate } from 'effect'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: Find all of the numbers that fall into any of the given ranges?
 * Somewhat significantly different to the first part. The fundamental need here is to count how many
 * unique numbers fall within any of the given ranges. A naive approach would be to keep a hash map
 * of all the numbers seen so far while iterating through all the ranges, but that is very inefficient.
 *
 * The optimal approach would be to first merge all of the overlapping ranges into a minimal set of
 * non-overlapping ranges, and then simply take the difference between the highest and lowest numbers
 * of each range.
 *
 * I will be lazy and just reuse the parsing logic from part-1 though.
 */

/**
 * Merges a list of intervals into a minimal set of non-overlapping intervals.
 */
const mergeIntervals = (intervals: { low: number, high: number }[]): { low: number, high: number }[] => {
  if (intervals.length < 2)
    return intervals

  const ascendingIntervals = Array.sortWith(intervals, (a) => a.low, Order.number)

  const mergedIntervals = Array.empty<{ low: number, high: number }>()
  mergedIntervals.push(ascendingIntervals.at(0)!)
  for (let i = 1; i < ascendingIntervals.length; i++) {
    const currentInterval = ascendingIntervals.at(i)!
    const lastMergedInterval = mergedIntervals.at(-1)!
    if (currentInterval.low <= lastMergedInterval.high) {
      lastMergedInterval.high = Math.max(lastMergedInterval.high, currentInterval.high)
      continue
    }
    mergedIntervals.push(currentInterval)
  }

  return mergedIntervals
}

export const part2Decoder = <E, R>(
  stream: Stream.Stream<readonly [number, '-', number] | number, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    { ranges: Array.empty<{ low: number, high: number }>(), numbers: Array.empty<number>() },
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
      mergeIntervals(ranges).reduce((total, range) => total + range.high - range.low + 1, 0),
    ),
  )
