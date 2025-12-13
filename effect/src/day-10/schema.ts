import * as Schema from 'effect/Schema'

export const ToggleStateSchema = Schema.String
export const ButtonsSchema = Schema.Array(Schema.Number)
export const JoltageSchema = Schema.Number

export type ToggleState = typeof ToggleStateSchema.Type
export type Buttons = typeof ButtonsSchema.Type
export type Joltage = typeof JoltageSchema.Type

export const LineSchema = Schema.TemplateLiteralParser(
  '[',
  Schema.String,
  '] ',
  Schema.String,
  ' {',
  Schema.String,
  '}',
).pipe(
  Schema.transform(
    Schema.Struct({
      targetState: ToggleStateSchema,
      buttons: Schema.Array(ButtonsSchema),
      joltages: Schema.Array(JoltageSchema),
    }),
    {
      decode: ([_, targetState, __, buttonsString, ___, joltagesString]) => ({
        targetState,
        buttons: buttonsString.split(' ').map((buttonString) =>
          buttonString.slice(1, -1).split(',').map(Number),
        ),
        joltages: joltagesString.split(',').map(Number),
      }),
      encode: ({ targetState, buttons, joltages }) => [
        '[',
        targetState,
        '] ',
        buttons.map((button) => `(${button.join(',')})`).join(' '),
        ' {',
        joltages.join(','),
        '}',
      ],
      strict: true,
    },
  ),
)

export type Line = typeof LineSchema.Type
