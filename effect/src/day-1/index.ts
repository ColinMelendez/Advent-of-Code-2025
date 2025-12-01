import { BunContext, BunRuntime } from '@effect/platform-bun'
import * as FileSystem from '@effect/platform/FileSystem'
import * as Console from 'effect/Console'
import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'
import * as Sink from 'effect/Sink'
import * as Stream from 'effect/Stream'
import { streamDecodeText } from '../../lib/stream-decode-text.ts'
import { streamStringRepartition } from '../../lib/stream-string-repartition.ts'

const mod100 = (n: number) => ((n % 100) + 100) % 100

const turnSchema = Schema.TemplateLiteralParser(
  Schema.Literal('L', 'R'),
  Schema.NumberFromString,
)

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  yield* fs.stream('input.txt').pipe(
    streamDecodeText('utf-8'),
    streamStringRepartition('\n'),
    Stream.filter((a) => a !== ''),
    Stream.tapSink(Sink.count.pipe(Sink.map((a) => console.log(a)))),
    Stream.mapEffect((a) => Schema.decodeUnknown(turnSchema)(a)),
    Stream.broadcast(2, 1),
    Effect.flatMap(([inStream1, inStream2]) =>
      Effect.gen(function* () {
        const resultStreamPart1 = inStream1.pipe(
          Stream.runFold(
            { position: 50, count: 0 },
            (acc, [direction, distance]) => {
              switch (direction) {
                case 'R': {
                  const position = mod100(acc.position + distance)
                  const count = (position === 0 ? 1 : 0) + acc.count
                  return { position, count }
                }
                case 'L': {
                  const position = mod100(acc.position - distance)
                  const count = (position === 0 ? 1 : 0) + acc.count
                  return { position, count }
                }
              }
            },
          ),
        )

        const resultStreamPart2 = inStream2.pipe(
          Stream.runFold(
            { position: 50, count: 0 },
            (acc, [direction, distance]) => {
              switch (direction) {
                case 'R': {
                  const position = mod100(acc.position + distance)
                  // First crossing is the remaining ticks to reach 0; then every +100.
                  const firstCross = acc.position === 0 ? 100 : 100 - acc.position
                  const wrapCount = distance < firstCross
                    ? 0
                    : 1 + Math.floor((distance - firstCross) / 100)
                  return { position, count: acc.count + wrapCount }
                }
                case 'L': {
                  const position = mod100(acc.position - distance)
                  // First crossing is at `acc.position` ticks (unless already at 0, then 100), then every +100.
                  const firstCross = acc.position === 0 ? 100 : acc.position
                  const wrapCount = distance < firstCross
                    ? 0
                    : 1 + Math.floor((distance - firstCross) / 100)
                  return { position, count: acc.count + wrapCount }
                }
              }
            },
          ),
        )

        return yield* Effect.all({
          resultPart1: resultStreamPart1,
          resultPart2: resultStreamPart2,
        }, { concurrency: 2 })
      }),
    ),
    Effect.scoped,
    Effect.tap((results) => Console.log(`resultPart1: ${results.resultPart1.count}, resultPart2: ${results.resultPart2.count}`)),
  )
})

BunRuntime.runMain(program.pipe(Effect.provide(BunContext.layer)))
