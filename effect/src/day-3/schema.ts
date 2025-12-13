import * as Effect from 'effect/Effect'
import { pipe } from 'effect/Function'
import * as ParseResult from 'effect/ParseResult'
import * as Schema from 'effect/Schema'

export const BankSchema = Schema.String.pipe(
  Schema.transformOrFail(
    Schema.Array(Schema.Number),
    {
      decode: (numbers, _, ast) => pipe(
        numbers.split('').map((number) => Schema.decodeUnknown(Schema.NumberFromString)(number)),
        Effect.all,
        Effect.mapError((e) => new ParseResult.Type(ast, numbers, e.message)),
      ),
      encode: (numbers) => ParseResult.succeed(numbers.join('')),
      strict: false,
    },
  ),
)

export type Bank = typeof BankSchema.Type
