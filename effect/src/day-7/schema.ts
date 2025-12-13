import { Schema } from 'effect'

export const LineSchema = Schema.String.pipe(
  Schema.transform(
    Schema.Array(Schema.String),
    {
      decode: (line) => line.split(''),
      encode: (line) => line.join(''),
      strict: true,
    },
  ),
)

export type Line = typeof LineSchema.Type
