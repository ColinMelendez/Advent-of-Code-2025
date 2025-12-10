import { BunContext, BunRuntime } from '@effect/platform-bun'
import * as FileSystem from '@effect/platform/FileSystem'
import * as Path from '@effect/platform/Path'
import * as Effect from 'effect/Effect'
import * as Logger from 'effect/Logger'
import * as Schema from 'effect/Schema'
import * as Stream from 'effect/Stream'
import { streamDecodeText } from '../../lib/stream-decode-text.ts'
import { streamStringRepartition } from '../../lib/stream-string-repartition.ts'
import { part1Decoder } from './part-1-decoder.ts'
import { part2Decoder } from './part-2-decoder.ts'

const INPUT_FILE = 'input.txt'
const INPUT_ENCODING = 'utf-8'
const INPUT_SEPARATOR = '\n'
const STREAM_COUNT = 2
const BROADCAST_BUFFER = 1

const LineSchema = Schema.TemplateLiteralParser(
  '[',
  Schema.String,
  '] ',
  Schema.String,
  ' {',
  Schema.String,
  '}',
).pipe(
  Schema.transform(
    Schema.Struct({
      targetState: Schema.String,
      buttons: Schema.Array(Schema.Array(Schema.Number)),
      joltages: Schema.Array(Schema.Number),
    }),
    {
      decode: ([_, targetState, __, buttonsString, ___, joltagesString]) => ({
        targetState,
        buttons: buttonsString.split(' ').map((buttonString) =>
          buttonString.slice(1, -1).split(',').map(Number),
        ),
        joltages: joltagesString.split(',').map(Number),
      }),
      encode: ({ targetState, buttons, joltages }) => [
        '[',
        targetState,
        '] ',
        buttons.map((button) => `(${button.join(',')})`).join(' '),
        ' {',
        joltages.join(','),
        '}',
      ],
      strict: true,
    },
  ),
)

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  return yield* fs.stream(path.join(import.meta.dirname, INPUT_FILE)).pipe(
    streamDecodeText(INPUT_ENCODING),
    streamStringRepartition(INPUT_SEPARATOR),
    Stream.filter((a) => a !== ''),
    Stream.mapEffect((a) => Schema.decodeUnknown(LineSchema)(a)),
    Stream.broadcast(STREAM_COUNT, BROADCAST_BUFFER),
    Effect.flatMap(([stream1, stream2]) => Effect.all({
      part1Result: part1Decoder(stream1),
      part2Result: part2Decoder(stream2),
    }, { concurrency: STREAM_COUNT })),
    Effect.scoped,
  )
})

BunRuntime.runMain(program.pipe(
  Effect.tap(Effect.logInfo),
  Effect.catchTags({
    BadArgument: (e) => Effect.logError(`Bad argument:\n${e.message}`),
    ParseError: (e) => Effect.logError(`Parse error:\n${e.message}`),
    SystemError: (e) => Effect.logError(`System error:\n${e.message}`),
  }),
  Effect.ensureErrorType<never>(),
  Effect.provide(BunContext.layer),
  Effect.provide(Logger.pretty),
))
