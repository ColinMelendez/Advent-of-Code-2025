import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: getting the product or sum of each stack of numbers.
 * Break the lines into columns, and then perform the operations on the columns.
 * This one is very simple.
 */

export const part1Decoder = <E, R>(
  stream: Stream.Stream<string, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<string[]>(),
    (acc, line) => {
      return Array.append(acc, Array.filter(line.split(' '), (a) => a !== ''))
    },
  ).pipe(
    Effect.map((lines) => {
      let total = 0
      for (let i = 0; i < lines.at(0)!.length; i++) {
        const column = Array.map(lines, (line) => line.at(i)!)
        if (column.at(column.length - 1) === '*') {
          column.pop()
          const product = column.reduce((acc, curr) => acc * Number(curr), 1)
          total += product
        }
        if (column.at(column.length - 1) === '+') {
          column.pop()
          const sum = column.reduce((acc, curr) => acc + Number(curr), 0)
          total += sum
        }
      }
      return total
    },
    ),
  )
