export const FIRST_SEASON = 2025

export const isInteger = (value: unknown): value is number => Number.isInteger(value)

export const defineOrThrow = <T>(value: T) => {
  if (value === undefined) throw new Error('value is undefined')
  return value
}
