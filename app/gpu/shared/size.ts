export type Size = readonly [number, number]

export const normalizedSize = (size: Size): [number, number] => [
  Math.max(1, Math.floor(size[0])),
  Math.max(1, Math.floor(size[1])),
]

export const sameSize = (a: Size, b: Size) => a[0] === b[0] && a[1] === b[1]
