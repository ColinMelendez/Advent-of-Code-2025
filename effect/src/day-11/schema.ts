import * as Schema from 'effect/Schema'

export const NodeSchema = Schema.String
export const ConnectionsSchema = Schema.Array(Schema.String)

export type Node = typeof NodeSchema.Type
export type Connections = typeof ConnectionsSchema.Type

export const AdjacencyListLineSchema = Schema.TemplateLiteralParser(
  Schema.String,
  ':',
  Schema.String,
).pipe(
  Schema.transform(
    Schema.Struct({
      node: NodeSchema,
      connections: ConnectionsSchema,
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

export type AdjacencyListLine = typeof AdjacencyListLineSchema.Type
