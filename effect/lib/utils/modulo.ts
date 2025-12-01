/**
 * Compute the normalized/positive/mathematical/euclidean modulo of a number.
 *
 * This function simply serves to handle both positive and negative wraparound
 * scenarios when computing the modulo.
 *
 * @param n - The number to compute the modulo of.
 * @param modulus - The modulus to use.
 * @returns The normalized modulo of the number .
 */
export const modulo = (n: number, modulus: number) =>
  ((n % modulus) + modulus) % modulus
