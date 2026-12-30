// The first colour of the palette that the fewest existing groups use, so the result is predictable.
export const nextColourOf = (paletteSize: number, used: number[]) => {
  const counts = Array.from(
    { length: paletteSize },
    (_, colour) => used.filter((taken) => taken === colour).length,
  )

  return counts.indexOf(Math.min(...counts))
}
