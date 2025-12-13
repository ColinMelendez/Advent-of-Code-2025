import { Schema } from 'effect'

export const TurnSchema = Schema.TemplateLiteralParser(
  Schema.Literal('L', 'R'),
  Schema.NumberFromString,
)

export type Turn = typeof TurnSchema.Type
