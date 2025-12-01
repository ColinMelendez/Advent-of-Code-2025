import * as Effect from 'effect/Effect'
import { dual } from 'effect/Function'
import * as Stream from 'effect/Stream'

/**
 * Repartition a Stream of strings into a Stream of strings chunked by a given separator.
 *
 * The separator logic follows the semantics of String.prototype.split()
 *
 * @param separator - The separator to use for repartitioning the Stream.
 * @param stream - The Stream of strings to repartition.
 */
export const streamStringRepartition: {
  (separator: string | RegExp): <E, R>(stream: Stream.Stream<string, E, R>) => Stream.Stream<string, E, R>
  <E, R>(stream: Stream.Stream<string, E, R>, separator: string | RegExp): Stream.Stream<string, E, R>
} = dual(2, <E, R>(stream: Stream.Stream<string, E, R>, separator: string | RegExp) => {
  return Stream.unwrapScoped(
    Effect.gen(function* () {
      const leftover = { state: '' }

      const transformedStream = Stream.map(stream, (chunk) => {
        const combined = leftover.state + chunk
        const parts = combined.split(separator)
        leftover.state = parts.pop() ?? ''
        return parts
      }).pipe(Stream.flattenIterables)

      // stream to emit the leftover state at the end
      const leftoverStream = Stream.make(leftover).pipe(
        Stream.map((n) => n.state),
      )

      return Stream.concat(transformedStream, leftoverStream)
    }),
  )
})
