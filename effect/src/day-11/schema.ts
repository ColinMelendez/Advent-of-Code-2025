import * as Schema from 'effect/Schema'

export const AdjacencyListLineSchema = Schema.TemplateLiteralParser(
  Schema.String,
  ':',
  Schema.String,
).pipe(
  Schema.transform(
    Schema.Struct({
      node: Schema.String,
      connections: Schema.Array(Schema.String),
    }),
    {
      decode: ([node, _, connections]) => ({
        node,
        connections: connections.split(' ').filter((a) => a !== ''),
      }),
      encode: ({ node, connections }) => [node, ':', connections.join(' ')],
      strict: true,
    },
  ),
)
