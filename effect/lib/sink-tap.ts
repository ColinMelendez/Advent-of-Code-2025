import { dual } from 'effect/Function'
import * as Sink from 'effect/Sink'

/**
 * I basically just want to be able to easily log the result of running a sink.
 *
 * The use case that brought me here was wanting to use Stream.tapSink to log the
 * total number of elements that a stream would produce up to a certain point on a chain
 * of stream operations, without disrupting the flow of stream operators.
 *
 * I arrived at doing this bby somewhat abusing the Sink.dimap API:
 * ```ts
 *     Stream.tapSink(Sink.count.pipe(Sink.dimap({
 *       onInput: (_) => _,
 *       onDone: (_) => {
 *         console.log(_)
 *         return _
 *       },
 *     }))),
 * ```
 */

/**
 * Runs a side effect with the result of a Sink without changing the original value.
 *
 *
 */
export const sinkTap: {
  <A, In, L, E, R>(fn: (a: A) => void): (sink: Sink.Sink<A, In, L, E, R>) => Sink.Sink<A, In, L, E, R>
  <A, In, L, E, R>(sink: Sink.Sink<A, In, L, E, R>, fn: (a: A) => void): Sink.Sink<A, In, L, E, R>
} = dual(2, <A, In, L, E, R>(sink: Sink.Sink<A, In, L, E, R>, fn: (a: A) => void) => {
  return Sink.map(sink, (a) => {
    fn(a)
    return a
  })
})
