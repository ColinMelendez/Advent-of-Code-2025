import type * as Effect from 'effect/Effect'
import type { Turn } from './schema.ts'
import * as Stream from 'effect/Stream'
import { modulo } from '../../lib/utils/modulo.ts'

const DIAL_SIZE = 100
const STARTING_POSITION = 50

export const part2Decoder = <E, R>(
  stream: Stream.Stream<Turn, E, R>,
): Effect.Effect<{ position: number, count: number }, E, R> =>
  Stream.runFold(
    stream,
    { position: STARTING_POSITION, count: 0 },
    (acc, [direction, distance]) => {
      switch (direction) {
        case 'R': {
          const position = modulo(acc.position + distance, DIAL_SIZE)
          // First crossing is the remaining ticks to reach 0; then every +DIAL_SIZE.
          const firstCross = acc.position === 0 ? DIAL_SIZE : DIAL_SIZE - acc.position
          const wrapCount = distance < firstCross
            ? 0
            : 1 + Math.floor((distance - firstCross) / DIAL_SIZE)
          return { position, count: acc.count + wrapCount }
        }
        case 'L': {
          const position = modulo(acc.position - distance, DIAL_SIZE)
          // First crossing is at `acc.position` ticks (unless already at 0, then DIAL_SIZE), then every +DIAL_SIZE.
          const firstCross = acc.position === 0 ? DIAL_SIZE : acc.position
          const wrapCount = distance < firstCross
            ? 0
            : 1 + Math.floor((distance - firstCross) / DIAL_SIZE)
          return { position, count: acc.count + wrapCount }
        }
      }
    },
  )
