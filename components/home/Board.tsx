/** Five by seven dots per digit, like the board the fourth official holds up. */
const DOTS = [
  '01110100011001110101110011000101110', '00100011000010000100001000010001110', '01110100010000100010001000100011111', '11111000100010000010000011000101110',
  '00010001100101010010111110001000010', '11111100001111000001000011000101110', '00110010001000011110100011000101110', '11111000010001000100010000100001000',
  '01110100011000101110100011000101110', '01110100011000101111000010001001100',
]

/** At least four digits unless told otherwise, so a small number keeps its zeros. */
export function Board({ value, digits: least = 4 }: { value: number; digits?: number }) {
  const digits = String(value).padStart(least, '0').split('')
  return (
    <svg aria-hidden="true" className="board" viewBox={`0 0 ${digits.length * 6.33 + 0.68} 9`}>
      {digits.map((d, n) => (
        <g key={n}>
          {[...DOTS[Number(d)]!].map((on, i) => (
            <circle key={i} cx={1.5 + n * 6.33 + (i % 5)} cy={1.5 + Math.floor(i / 5)} r={0.36} data-on={on === '1' || undefined} />
          ))}
        </g>
      ))}
    </svg>
  )
}
