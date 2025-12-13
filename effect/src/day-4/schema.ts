import * as Effect from 'effect/Effect'
import { pipe } from 'effect/Function'
import * as ParseResult from 'effect/ParseResult'
import * as Schema from 'effect/Schema'

export const LineSchema = Schema.String.pipe(
  Schema.transformOrFail(
    Schema.Array(Schema.Literal('.', '@')),
    {
      decode: (lineString, _, ast) => pipe(
        lineString.split('').map((char) => Schema.decodeUnknown(Schema.Literal('.', '@'))(char)),
        Effect.all,
        (_) => _,
        Effect.mapError((e) => new ParseResult.Type(ast, lineString, e.message)),
      ),
      encode: (line) => ParseResult.succeed(line.join('')),
      strict: false,
    },
  ),
)

export type Line = typeof LineSchema.Type
