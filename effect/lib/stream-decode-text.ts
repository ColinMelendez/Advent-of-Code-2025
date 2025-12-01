import { dual } from 'effect/Function'
import * as Stream from 'effect/Stream'

type Encoding = ConstructorParameters<typeof TextDecoder>[0]

type Decodable = Parameters<TextDecoder['decode']>[0] | null | undefined

/**
 * Decode a Stream of byte buffers to a Stream of text strings.
 *
 * @param stream - The Stream of byte buffers to decode.
 * @param encoding - The text encoding to use for decoding the Stream. Defaults to 'utf-8'.
 */
export const streamDecodeText: {
  (encoding?: Encoding): <E, R>(stream: Stream.Stream<Decodable, E, R>) => Stream.Stream<string, E, R>
  <E, R>(stream: Stream.Stream<Decodable, E, R>, encoding?: Encoding): Stream.Stream<string, E, R>
} = dual(2, <E, R>(stream: Stream.Stream<Decodable, E, R>, encoding: Encoding = 'utf-8') => {
  const decoder = new TextDecoder(encoding)
  return Stream.map(
    stream,
    (bytes) => decoder.decode(bytes, { stream: true }),
  )
})
