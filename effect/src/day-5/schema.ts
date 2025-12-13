import { Schema } from 'effect'

export const NumberRangeSchema = Schema.TemplateLiteralParser(
  Schema.NumberFromString,
  '-',
  Schema.NumberFromString,
)

export type NumberRange = typeof NumberRangeSchema.Type

export const LineSchema = Schema.Union(
  NumberRangeSchema,
  Schema.NumberFromString,
)

export type Line = typeof LineSchema.Type
