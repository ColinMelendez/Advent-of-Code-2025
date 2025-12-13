import * as Schema from 'effect/Schema'

export const PointSchema = Schema.TemplateLiteralParser(
  Schema.NumberFromString,
  Schema.Literal(','),
  Schema.NumberFromString,
).pipe(
  Schema.transform(Schema.Tuple(Schema.Number, Schema.Number), {
    decode: ([x, _, y]): readonly [number, number] => [x, y],
    encode: ([x, y]: readonly [number, number]) => [x, ',', y],
    strict: true,
  }),
)

export type Point = typeof PointSchema.Type
