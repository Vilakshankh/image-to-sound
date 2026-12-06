import { isSilent, lumaAt } from '../effects/pixels'
import { PITCH_BINS } from './quantize'

export type ColumnSample = {
  meanLuma: number
  meanAlpha: number
  silent: boolean
  thirds: [number, number, number]
  peakRow: number
  peakLuma: number
  secondRow: number
  thirdRow: number
  r: number
  g: number
  b: number
  energy: number
}

export function sampleColumns(
  image: ImageData,
  columns: number,
  rows = PITCH_BINS,
): ColumnSample[] {
  const { width, height, data } = image
  const samples: ColumnSample[] = []
  const colW = width / columns
  const rowH = height / rows

  for (let c = 0; c < columns; c += 1) {
    const x0 = Math.floor(c * colW)
    const x1 = Math.max(x0 + 1, Math.floor((c + 1) * colW))
    const rowLuma = new Float64Array(rows)
    const rowCount = new Float64Array(rows)
    let lumaSum = 0
    let alphaSum = 0
    let rSum = 0
    let gSum = 0
    let bSum = 0
    let n = 0
    let energy = 0

    for (let x = x0; x < x1; x += 1) {
      for (let y = 0; y < height; y += 1) {
        const p = (y * width + x) * 4
        const a = data[p + 3]
        alphaSum += a
        if (isSilent(data, p)) continue
        const yv = lumaAt(data, p)
        lumaSum += yv
        rSum += data[p]
        gSum += data[p + 1]
        bSum += data[p + 2]
        energy += yv * yv
        n += 1
        const row = Math.min(rows - 1, Math.floor(y / rowH))
        rowLuma[row] += yv
        rowCount[row] += 1
      }
    }

    const area = Math.max(1, (x1 - x0) * height)
    const meanAlpha = alphaSum / area
    const silent = meanAlpha < 12 || n < area * 0.08
    const meanLuma = n > 0 ? lumaSum / n : 0
    const thirds: [number, number, number] = [0, 0, 0]
    const thirdH = rows / 3
    const thirdN = [0, 0, 0]
    let peakRow = 0
    let peakLuma = -1
    let secondRow = 0
    let secondLuma = -1
    let thirdRow = 0
    let thirdLuma = -1
    for (let row = 0; row < rows; row += 1) {
      const avg = rowCount[row] > 0 ? rowLuma[row] / rowCount[row] : 0
      const band = Math.min(2, Math.floor(row / thirdH))
      thirds[band] += avg
      thirdN[band] += 1
      if (avg > peakLuma) {
        thirdRow = secondRow
        thirdLuma = secondLuma
        secondRow = peakRow
        secondLuma = peakLuma
        peakRow = row
        peakLuma = avg
      } else if (avg > secondLuma) {
        thirdRow = secondRow
        thirdLuma = secondLuma
        secondRow = row
        secondLuma = avg
      } else if (avg > thirdLuma) {
        thirdRow = row
        thirdLuma = avg
      }
    }
    thirds[0] /= Math.max(1, thirdN[0])
    thirds[1] /= Math.max(1, thirdN[1])
    thirds[2] /= Math.max(1, thirdN[2])

    samples.push({
      meanLuma,
      meanAlpha,
      silent,
      thirds,
      peakRow,
      peakLuma,
      secondRow,
      thirdRow,
      r: n > 0 ? rSum / n : 0,
      g: n > 0 ? gSum / n : 0,
      b: n > 0 ? bSum / n : 0,
      energy: n > 0 ? energy / n : 0,
    })
  }
  return samples
}

export function deltaE(
  a: Pick<ColumnSample, 'r' | 'g' | 'b'>,
  b: Pick<ColumnSample, 'r' | 'g' | 'b'>,
): number {
  const dr = a.r - b.r
  const dg = a.g - b.g
  const db = a.b - b.b
  return Math.sqrt(dr * dr + dg * dg + db * db)
}
