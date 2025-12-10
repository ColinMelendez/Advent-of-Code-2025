import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 1 general strategy: finding the minimum number of button presses to reach the target state.
 * Seems like the ideal strategy is a breadth-first search over the implicit graph of states and button
 * presses (nodes and edges). We can use a Set to keep track of visited states to avoid cycles.
 */

const applyButton = (state: string, button: readonly number[]): string => {
  button.forEach((index) => {
    state = `${state.slice(0, index)}${state[index] === '.' ? '#' : '.'}${state.slice(index + 1)}`
  })
  return state
}

export const part1Decoder = <E, R>(
  stream: Stream.Stream<{
    targetState: string
    buttons: readonly (readonly number[])[]
    joltages: readonly number[]
  }, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<number>(),
    (counts, { targetState, buttons }) => {
      const visited = new Set<string>()
      const queue = Array.empty<({ state: string, count: number })>()
      queue.push({ state: '.'.repeat(targetState.length), count: 0 })
      while (queue.length > 0) {
        const { state, count } = queue.shift()!
        if (state === targetState) {
          counts.push(count)
          break
        }
        if (visited.has(state)) {
          continue
        }
        visited.add(state)
        queue.push(...buttons.map((button) => ({ state: applyButton(state, button), count: count + 1 })))
      }
      return counts
    },
  ).pipe(
    Effect.map((counts) => {
      return counts.reduce((acc, count) => acc + count, 0)
    },
    ),
  )
