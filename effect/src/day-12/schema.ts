import * as Schema from 'effect/Schema'

export const ShapeSchema = Schema.TemplateLiteralParser(
  Schema.NumberFromString,
  ':\n',
  Schema.String,
  '\n',
  Schema.String,
  '\n',
  Schema.String,
).pipe(
  Schema.transform(
    Schema.TaggedStruct('shape', {
      index: Schema.Number,
      shape: Schema.Array(Schema.String),
    }),
    {
      decode: ([index, _, line1, __, line2, ___, line3]) => ({
        _tag: 'shape' as const,
        index,
        shape: [line1, line2, line3],
      }),
      encode: (_) => '',
      strict: false,
    },
  ),
)

export const LayoutSchema = Schema.String.pipe(
  Schema.transform(
    Schema.TaggedStruct('layouts', {
      layouts: Schema.Array(Schema.Struct({
        width: Schema.Number,
        length: Schema.Number,
        shapeCounts: Schema.Array(Schema.Number),
      })),
    }),
    {
      decode: (input) => {
        const lines = input.split('\n')
        const layouts = lines.map((line) => {
          const [size, ...shapeCounts] = line.split(' ') ?? [0]
          const [width, length] = size?.slice(0, -1).split('x').map(Number) ?? [0, 0]
          return {
            width: width ?? 0,
            length: length ?? 0,
            shapeCounts: shapeCounts?.map(Number) ?? [],
          }
        })
        return {
          _tag: 'layouts' as const,
          layouts,
        }
      },
      encode: (_) => '',
      strict: false,
    },
  ),
)

export const InputSchema = Schema.Union(
  ShapeSchema,
  LayoutSchema,
)

export type Input = typeof InputSchema.Type
export type Shape = typeof ShapeSchema.Type
export type Layout = typeof LayoutSchema.Type
