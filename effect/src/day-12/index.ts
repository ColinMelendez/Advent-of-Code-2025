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
const INPUT_SEPARATOR = '\n\n'

const InputSchema = Schema.Union(
  Schema.TemplateLiteralParser(
    Schema.NumberFromString,
    ':\n',
    Schema.String,
    '\n',
    Schema.String,
    '\n',
    Schema.String,
  ).pipe(
    Schema.transform(
      Schema.TaggedStruct('shape', {
        index: Schema.Number,
        shape: Schema.Array(Schema.String),
      }),
      {
        decode: ([index, _, line1, __, line2, ___, line3]) => ({
          _tag: 'shape' as const,
          index,
          shape: [line1, line2, line3],
        }),
        encode: (_) => '',
        strict: false,
      },
    ),
  ),
  Schema.String.pipe(
    Schema.transform(
      Schema.TaggedStruct('layouts', {
        layouts: Schema.Array(Schema.Struct({
          width: Schema.Number,
          length: Schema.Number,
          shapeCounts: Schema.Array(Schema.Number),
        })),
      }),
      {
        decode: (input) => {
          const lines = input.split('\n')
          const layouts = lines.map((line) => {
            const [size, ...shapeCounts] = line.split(' ') ?? [0]
            const [width, length] = size?.slice(0, -1).split('x').map(Number) ?? [0, 0]
            return {
              width: width ?? 0,
              length: length ?? 0,
              shapeCounts: shapeCounts?.map(Number) ?? [],
            }
          })
          return {
            _tag: 'layouts' as const,
            layouts,
          }
        },
        encode: (_) => '',
        strict: false,
      },
    ),
  ),
)

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  return yield* fs.stream(path.join(import.meta.dirname, INPUT_FILE)).pipe(
    streamDecodeText(INPUT_ENCODING),
    streamStringRepartition(INPUT_SEPARATOR),
    Stream.filter((a) => a !== ''),
    Stream.mapEffect((a) => Schema.decodeUnknown(InputSchema)(a)),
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
