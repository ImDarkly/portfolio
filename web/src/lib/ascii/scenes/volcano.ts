import { CELL_H, CELL_W } from "../engine"
import { cells, colorIndices, palette } from "./volcano-art"

const sourceCols = cells[0].length / 3
const sourceRight = 0.89
const paletteByIndex = Object.fromEntries(
  Array.from(colorIndices, (index, i) => {
    const color = palette[i]
    const red = Number.parseInt(color.slice(1, 3), 16)
    const blue = Number.parseInt(color.slice(5, 7), 16)
    return [index, { color, warm: red - blue > 60 }]
  })
)

function smoothstep(start: number, end: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

export function mountVolcano(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}

  const root = document.documentElement

  const draw = () => {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    ctx.font = `${CELL_H - 1}px monospace`
    ctx.textBaseline = "top"

    const narrow = width < 1024
    const dark = root.classList.contains("dark")
    const opacity = dark ? 0.92 : 0.72
    const artHeight = Math.min(height, width / 0.82)
    const sourceWidth = Math.min(sourceRight, Math.max(0.58, width / height / 1.45))
    const sourceLeft = sourceRight - sourceWidth

    for (let y = 0; y < artHeight; y += CELL_H) {
      const v = (y + CELL_H / 2) / artHeight
      // Preserve the slope and bring the crater above the project image on narrow screens.
      const sourceY = narrow ? 0.17 + v * 0.83 : v
      const art = cells[Math.min(cells.length - 1, Math.floor(sourceY * cells.length))]
      const bottomFade = 1 - smoothstep(0.81, 1, v)
      const mobileCopyFade = smoothstep(0.28, 0.37, v) * (1 - smoothstep(0.53, 0.68, v))

      for (let x = 0; x < width; x += CELL_W) {
        const u = Math.min(1, (x + CELL_W / 2) / width)
        const offset = Math.floor((sourceLeft + u * sourceWidth) * sourceCols) * 3
        const glyph = art[offset + 2]
        if (glyph === " ") continue

        // Broad fades keep the reading area quiet and let the sky and lava flow around it.
        const skyFade = smoothstep(0.08, 0.65, v + u * 0.26)
        const quiet = narrow
          ? smoothstep(0.58, 0.98, u) * (1 - 0.90 * mobileCopyFade)
          : smoothstep(0.67, 1.14, Math.hypot((u - 0.45) / 0.53, (v - 0.50) / 0.36))
        const alpha = opacity * bottomFade * skyFade * quiet
        if (alpha < 0.015) continue

        const ground = paletteByIndex[art[offset]]
        const ink = paletteByIndex[art[offset + 1]]
        ctx.fillStyle = ground.warm && !ink.warm ? ground.color : ink.color
        ctx.globalAlpha = alpha
        const skyGlyph = sourceY < 0.40 && !ground.warm && glyph !== ":" ? "." : glyph
        ctx.fillText(skyGlyph, x, y)
      }
    }
  }

  const sizeObserver = new ResizeObserver(draw)
  sizeObserver.observe(canvas)
  const themeObserver = new MutationObserver(draw)
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] })

  return () => {
    sizeObserver.disconnect()
    themeObserver.disconnect()
  }
}
