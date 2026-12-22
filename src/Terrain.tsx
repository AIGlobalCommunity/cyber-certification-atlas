import { useEffect, useRef } from 'react'

// Fixed illustration coordinates keep the route, contours and waypoints aligned.
const width = 900
const height = 184
let terrain: ImageData | undefined

function drawTerrain(ctx: CanvasRenderingContext2D) {
  const scale = 2
  if (!terrain) {
    const field = ctx.createImageData(width * scale, height * scale)
    const prev = new Float32Array(field.width)
    for (let j = 0; j < field.height; j++) {
      let left = 0
      for (let i = 0; i < field.width; i++) {
        const x = i / scale,
          y = j / scale
        const dx = x + 11 * Math.sin(y / 16 + x / 43) + 6 * Math.sin(x / 12 - y / 22)
        const dy = y + 9 * Math.sin(x / 20) + 3 * Math.cos(y / 10 + x / 11)
        const hill = (cx: number, cy: number, rx: number, ry: number) =>
          Math.exp(-(((dx - cx) / rx) ** 2 + ((dy - cy) / ry) ** 2))
        const h =
          16 * hill(590, 45, 144, 99) +
          14 * hill(374, 210, 137, 123) +
          14 * hill(840, 190, 117, 129) +
          12 * hill(190, 0, 120, 105) +
          Math.sin(dx / 41 - dy / 71) +
          Math.cos(dx / 57 + dy / 66)
        const t = Math.abs(h - Math.round(h))
        const gradient = Math.hypot(h - left, h - prev[i]!) * scale
        left = prev[i] = h
        const line = Math.min(1, Math.max(0, 1.24 - (t / Math.max(0.001, gradient)) * 1.5))
        const tint = Math.min(1, Math.max(0, (h + 2) / 20))
        const p = 4 * (j * field.width + i)
        field.data[p] = 241 - tint * 58 - line * 52
        field.data[p + 1] = 249 - tint * 18 - line * 25
        field.data[p + 2] = 248 - tint * 24 - line * 25
        field.data[p + 3] = 255
      }
    }
    terrain = field
  }
  ctx.putImageData(terrain, 0, 0)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.strokeStyle = '#498c8e55'
  ctx.lineWidth = 1
  for (let x = 70; x < width; x += 95) {
    for (let y = 31; y < height; y += 61) {
      ctx.beginPath()
      ctx.moveTo(x - 3, y)
      ctx.lineTo(x + 3, y)
      ctx.moveTo(x, y - 3)
      ctx.lineTo(x, y + 3)
      ctx.stroke()
    }
  }
  const route = new Path2D('M75 132 C162 94 174 172 262 135 S314 64 396 81 S450 166 546 126 S573 50 687 68')
  ctx.strokeStyle = '#098780'
  ctx.setLineDash([5, 6])
  ctx.lineCap = 'round'
  ctx.lineWidth = 2.4
  ctx.stroke(route)
  ctx.setLineDash([])
  for (const [x, y] of [
    [262, 135],
    [396, 81],
    [546, 126],
  ] as const) {
    ctx.beginPath()
    ctx.arc(x, y, 5.5, 0, Math.PI * 2)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(687, 68)
  for (const r of [12, 22]) {
    ctx.beginPath()
    ctx.ellipse(0, 0, r, r * 0.48, 0, 0, Math.PI * 2)
    ctx.strokeStyle = '#00827766'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = '#00827722'
    ctx.fill()
  }
  ctx.fillStyle = '#047b75'
  ctx.shadowColor = '#00655f44'
  ctx.shadowBlur = 12
  ctx.shadowOffsetY = 5
  ctx.fill(new Path2D('M0 0 C-4 -5 -17 -19 -17 -28 A17 17 0 1 1 17 -28 C17 -19 4 -5 0 0'))
  ctx.shadowBlur = ctx.shadowOffsetY = 0
  ctx.beginPath()
  ctx.arc(0, -28, 6.6, 0, Math.PI * 2)
  ctx.fillStyle = 'white'
  ctx.fill()
  ctx.restore()
}

export default function Terrain() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current?.getContext('2d')
    if (ctx) drawTerrain(ctx)
  }, [])
  return <canvas aria-hidden="true" ref={ref} width={width * 2} height={height * 2} className="terrain" />
}
