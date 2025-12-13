import type * as Effect from 'effect/Effect'
import type { Turn } from './schema.ts'
import * as Stream from 'effect/Stream'
import { modulo } from '../../lib/utils/modulo.ts'

const DIAL_SIZE = 100
const STARTING_POSITION = 50

export const part1Decoder = <E, R>(
  stream: Stream.Stream<Turn, E, R>,
): Effect.Effect<{ position: number, count: number }, E, R> =>
  Stream.runFold(
    stream,
    { position: STARTING_POSITION, count: 0 },
    (acc, [direction, distance]) => {
      switch (direction) {
        case 'R': {
          const position = modulo(acc.position + distance, DIAL_SIZE)
          const count = (position === 0 ? 1 : 0) + acc.count
          return { position, count }
        }
        case 'L': {
          const position = modulo(acc.position - distance, DIAL_SIZE)
          const count = (position === 0 ? 1 : 0) + acc.count
          return { position, count }
        }
      }
    },
  )
