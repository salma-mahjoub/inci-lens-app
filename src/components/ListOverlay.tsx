import type { Box } from '../service'

const percent = (fraction: number) => `${+(fraction * 100).toFixed(2)}%`

/** The ingredient list found by the detector, outlined on the photo (box given as fractions). */
export default function ListOverlay({ box }: { box: Box }) {
  return (
    <div
      className="list-box"
      style={{
        left: percent(box.xmin),
        top: percent(box.ymin),
        width: percent(box.xmax - box.xmin),
        height: percent(box.ymax - box.ymin),
      }}
    />
  )
}
