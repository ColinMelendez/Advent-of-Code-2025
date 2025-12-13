import * as Schema from 'effect/Schema'

export const RangeSchema = Schema.TemplateLiteralParser(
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

export type Range = typeof RangeSchema.Type
