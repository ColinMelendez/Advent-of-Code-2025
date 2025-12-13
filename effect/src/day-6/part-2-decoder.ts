import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: getting the product or sum of each group of numbers, where the numbers are written
 * in vertical columns right-to-left.
 * Parse the verbatim string columns into numbers, separate the numbers
 * into logical groups, then apply the operators as before. This time we will have to parse the
 * rows containing numbers while they are still strings to preserve the whitespace, but the row
 * of operators (the last row) can be split off and turned into an array as before. The groupings of
 * the numbers will be given by columns in the string-lines that contain only whitespace.
 */

const parseNumberColumns = (lines: string[]): number[][] => {
  const columns: number[][] = []
  let currentColumn = 0
  for (let i = 0; i < lines.at(0)!.length; i++) {
    columns.push(Array.empty<number>())
    let numString = ''
    for (let j = 0; j < lines.length; j++) {
      if (lines.at(j)!.at(i) !== ' ') {
        numString += lines.at(j)!.at(i)!
      }
    }
    numString = numString.trim()
    if (numString !== '') {
      columns.at(currentColumn)!.push(Number(numString))
    }
    else { // empty column in the strings, move to the next logical column
      currentColumn++
    }
  }
  return columns
}

export const part2Decoder = <E, R>(
  stream: Stream.Stream<string, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<string>(),
    (acc, line) => {
      return Array.append(acc, line)
    },
  ).pipe(
    Effect.map((lines) => {
      const operators = lines.pop()!.split(' ').filter((a) => a === '*' || a === '+')
      const columns = parseNumberColumns(lines)

      const total = columns.reduce((acc, column) => {
        if (operators.at(0) === '*') {
          operators.shift()
          return acc + column.reduceRight((acc, curr) => acc * curr, 1)
        }
        if (operators.at(0) === '+') {
          operators.shift()
          return acc + column.reduceRight((acc, curr) => acc + curr, 0)
        }
        return acc
      }, 0)
      return total
    },
    ),
  )
