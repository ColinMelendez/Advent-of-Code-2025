import { BunContext, BunRuntime } from '@effect/platform-bun'
import * as FileSystem from '@effect/platform/FileSystem'
import * as Console from 'effect/Console'
import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'
import * as Sink from 'effect/Sink'
import * as Stream from 'effect/Stream'
import { streamDecodeText } from '../../lib/stream-decode-text.ts'
import { streamStringRepartition } from '../../lib/stream-string-repartition.ts'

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
    Stream.run(Sink.foldLeft({ position: 50, count: 0 }, (acc, [direction, distance]) => {
      switch (direction) {
        case 'R': {
          const position = (acc.position + distance) % 100
          const count = (position === 0 ? 1 : 0) + acc.count
          return { position, count }
        }
        case 'L': {
          const uncorrectedPosition = (acc.position - distance) % 100
          const position = uncorrectedPosition < 0 ? 100 + uncorrectedPosition : uncorrectedPosition
          const count = (position === 0 ? 1 : 0) + acc.count
          return { position, count }
        }
      }
    })),
    Effect.tap((result) => Console.log(`count: ${result.count}`)),
  )
})

BunRuntime.runMain(program.pipe(Effect.provide(BunContext.layer)))
