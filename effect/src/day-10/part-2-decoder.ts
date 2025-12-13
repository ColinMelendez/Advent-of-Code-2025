import type { Buttons, Joltage, Line } from './schema.ts'
import * as Array from 'effect/Array'
import * as Effect from 'effect/Effect'
import * as Stream from 'effect/Stream'

/**
 * Part 2 general strategy: finding the minimum button presses to reach the target joltages.
 * This is basically the same thing as part 1, but with a different target state and
 * meaning to applying the buttons. I think we can just reuse the same logic from part 1,
 * but swap the target state for the joltages and change the applyButton logic.
 *
 * A naive approach wont work because it will take too long to run. We should check
 * if a given next state is valid before enqueueing it. Since the joltages always
 * increase with presses, if the next state has a joltage that is greater than any of
 * the target joltages, then we can skip it.
 *
 *  --- Gave up and looked up an algorithm to solve this problem ---
 *
 * Part 2 algorithm (based on parity reduction):
 *
 * The key insight is that Part 2 (counting joltages) relates to Part 1 (toggling lights)
 * through parity. A joltage of N means the light was toggled N times, so the light is ON
 * if N is odd, OFF if N is even.
 *
 * Algorithm:
 * 1. For target joltages, compute parity pattern (odd=1, even=0)
 * 2. Find all button subsets that produce that parity pattern (like Part 1, but enumerate all solutions)
 * 3. For each valid subset:
 *    - Apply those buttons once (subtracting their contribution from joltages)
 *    - The remaining joltages must all be even (since parity is now 0)
 *    - Divide by 2 and recurse
 *    - Result = 2 * f(halved_joltages) + subset_size
 * 4. Return minimum across all valid subsets, with memoization
 */

const INFINITY = Number.MAX_SAFE_INTEGER

/**
 * Find all subsets of buttons that produce the target parity pattern.
 * Returns an array of button index arrays.
 */
const findAllButtonSubsets = (
  buttonsSet: readonly Buttons[],
  targetParity: readonly Joltage[],
  numPositions: number,
): readonly Buttons[] => {
  const results: Buttons[] = []
  const numButtons = buttonsSet.length

  // Iterate through all 2^numButtons subsets
  for (let mask = 0; mask < (1 << numButtons); mask++) {
    // Compute the parity pattern for this subset
    const pattern = new globalThis.Array<number>(numPositions).fill(0)
    const selectedButtons: number[] = []

    for (let i = 0; i < numButtons; i++) {
      if (mask & (1 << i)) {
        selectedButtons.push(i)
        for (const pos of buttonsSet[i]!) {
          pattern[pos] = (pattern[pos]! + 1) % 2
        }
      }
    }

    // Check if it matches the target parity pattern
    let matches = true
    for (let i = 0; i < numPositions; i++) {
      if (pattern[i] !== targetParity[i]) {
        matches = false
        break
      }
    }

    if (matches) {
      results.push(selectedButtons)
    }
  }

  return results
}

/**
 * Compute the contribution (how many times each position is incremented)
 * when pressing a specific set of buttons.
 */
const computeContribution = (
  buttonsSet: readonly Buttons[],
  selectedButtonIndices: Buttons,
  numPositions: number,
): readonly number[] => {
  const contribution = new globalThis.Array<number>(numPositions).fill(0)
  for (const buttonIdx of selectedButtonIndices) {
    for (const pos of buttonsSet[buttonIdx]!) {
      contribution[pos]!++
    }
  }
  return contribution
}

export const part2Decoder = <E, R>(
  stream: Stream.Stream<Line, E, R>,
): Effect.Effect<number, E, R> =>
  Stream.runFold(
    stream,
    Array.empty<number>(),
    (counts, { buttons, joltages }) => {
      const numPositions = joltages.length
      const joltageCache = new Map<string, Joltage>()

      const solve = (targetJoltages: readonly Joltage[]): number => {
        // Base case: all zeros means we're done
        if (targetJoltages.every((j) => j === 0)) {
          return 0
        }

        // Check cache for joltages we've already seen
        const key = targetJoltages.join(',')
        if (joltageCache.has(key)) {
          return joltageCache.get(key)!
        }

        // Compute parity pattern (odd = 1, even = 0)
        const parityPattern = targetJoltages.map((j) => j % 2)

        // Find all button subsets that produce this parity pattern
        const validSubsets = findAllButtonSubsets(buttons, parityPattern, numPositions)

        if (validSubsets.length === 0) {
          joltageCache.set(key, INFINITY)
          return INFINITY
        }

        let minPresses = INFINITY

        for (const subset of validSubsets) {
          // Compute contribution of this subset
          const contribution = computeContribution(buttons, subset, numPositions)

          // Compute remaining joltages after subtracting contribution
          let valid = true
          const remainingJoltage: Joltage[] = []

          for (let i = 0; i < numPositions; i++) {
            const rem = targetJoltages[i]! - contribution[i]!

            // Can't have negative joltages
            if (rem < 0) {
              valid = false
              break
            }

            // At this point, remaining should be even (since we matched parity)
            // But contribution might have added more than needed
            if (rem % 2 !== 0) {
              valid = false
              break
            }

            remainingJoltage.push(rem / 2)
          }

          if (!valid)
            continue

          // Recurse on the halved problem
          const subResult = solve(remainingJoltage)
          const totalPresses = 2 * subResult + subset.length
          minPresses = Math.min(minPresses, totalPresses)
        }

        joltageCache.set(key, minPresses)
        return minPresses
      }

      const result = solve(joltages)
      if (result < INFINITY) {
        counts.push(result)
      }

      return counts
    },
  ).pipe(
    Effect.map((counts) => {
      return counts.reduce((acc, count) => acc + count, 0)
    }),
  )
