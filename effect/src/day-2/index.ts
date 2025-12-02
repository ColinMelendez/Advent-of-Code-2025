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

const INPUT_FILE = 'input.txt'
const INPUT_ENCODING = 'utf-8'
const INPUT_SEPARATOR = ','

const rangeSchema = Schema.TemplateLiteralParser(
  Schema.NumberFromString,
  Schema.Literal('-'),
  Schema.NumberFromString,
).pipe(
  Schema.transform(
    Schema.Struct({
      lower: Schema.Number,
      upper: Schema.Number,
    }),
    {
      decode: ([lower, _, upper]) => ({ lower, upper }),
      encode: ({ lower, upper }) => [lower, '-', upper],
    },
  ),
  Schema.filter(({ lower, upper }) => upper < lower
    ? `Upper range ${upper} was less than lower range ${lower}`
    : true,
  ),
)

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  return yield* fs.stream(path.join(import.meta.dirname, INPUT_FILE)).pipe(
    streamDecodeText(INPUT_ENCODING),
    streamStringRepartition(INPUT_SEPARATOR),
    Stream.filter((a) => a !== ''),
    Stream.mapEffect((a) => Schema.decodeUnknown(rangeSchema)(a)),
    part1Decoder,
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
