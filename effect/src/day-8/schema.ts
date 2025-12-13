import * as Schema from 'effect/Schema'

export const CoordinateSchema = Schema.TemplateLiteralParser(
  Schema.NumberFromString,
  Schema.Literal(','),
  Schema.NumberFromString,
  Schema.Literal(','),
  Schema.NumberFromString,
).pipe(
  Schema.transform(Schema.Tuple(Schema.Number, Schema.Number, Schema.Number), {
    decode: ([x, _a, y, _b, z]): readonly [number, number, number] => [x, y, z],
    encode: ([x, y, z]: readonly [number, number, number]) => [x, ',', y, ',', z],
    strict: true,
  }),
)

export type Coordinate = typeof CoordinateSchema.Type
