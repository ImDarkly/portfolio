import { CELL_H, CELL_W } from "../engine"
import { buildFadeMask } from "../fade-mask"
import { CONTENT_SELECTOR } from "../surface"
import type { Rect } from "../types"
import { cells, colorIndices, palette } from "./volcano-art"

const sourceCols = cells[0].length / 3
const sourceRight = 0.93
const paletteByIndex = Object.fromEntries(
  Array.from(colorIndices, (index, i) => [index, palette[i]])
)

function textBounds(blocks: NodeListOf<Element>, left: number, top: number) {
  const bounds: Rect[] = []
  const range = document.createRange()

  for (const block of blocks) {
    const clip = block.getBoundingClientRect()
    // Protect icon buttons and every carousel caption, including after a slide change.
    for (const element of block.querySelectorAll('button, [data-slot="carousel-content"]')) {
      const rect = element.getBoundingClientRect()
      bounds.push({
        left: rect.left - left,
        top: rect.top - top,
        right: rect.right - left,
        bottom: rect.bottom - top,
      })
    }

    const text = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
    for (let node = text.nextNode(); node; node = text.nextNode()) {
      if (!node.textContent?.trim()) continue
      range.selectNodeContents(node)
      for (const line of range.getClientRects()) {
        // Discard offscreen carousel slides and visually hidden text.
        if (
          line.width < 2 ||
          line.height < 2 ||
          line.right <= clip.left ||
          line.left >= clip.right
        ) continue
        bounds.push({
          left: Math.max(line.left, clip.left) - left,
          top: line.top - top,
          right: Math.min(line.right, clip.right) - left,
          bottom: line.bottom - top,
        })
      }
    }
  }

  return bounds
}

export function mountVolcano(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}

  const root = document.documentElement
  const blocks = document.querySelectorAll(CONTENT_SELECTOR)

  const draw = () => {
    const { width, height, left, top } = canvas.getBoundingClientRect()
    if (!width || !height) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.font = `${CELL_H - 1}px monospace`
    ctx.textBaseline = "top"

    const cols = Math.ceil(width / CELL_W)
    // Keep the slope above the project image on tall, narrow screens.
    const artHeight = Math.min(height, width / 0.82)
    const rows = Math.ceil(artHeight / CELL_H)
    const grid = { cols, rows, width, height, cellW: CELL_W, cellH: CELL_H }
    const mask = buildFadeMask(grid, textBounds(blocks, left, top))
    const opacity = root.classList.contains("dark") ? 0.94 : 0.72
    // Narrow canvases favor the crater and shift the slope below the introduction.
    const sourceWidth = Math.min(sourceRight, Math.max(0.58, width / height / 1.45))
    const sourceLeft = sourceRight - sourceWidth
    const skyOffset = sourceLeft * 0.32

    for (let row = 0; row < rows; row++) {
      const y = row * CELL_H
      const progress = (y + CELL_H / 2) / artHeight
      const sourceY = Math.max(0, (progress - skyOffset) / (1 - skyOffset))
      const art = cells[Math.min(cells.length - 1, Math.floor(sourceY * cells.length))]
      const fade = Math.min(1, Math.max(0, (1 - progress) / 0.19))
      const edge = fade * fade * (3 - 2 * fade)

      for (let col = 0; col < cols; col++) {
        const x = col * CELL_W
        const sourceX = sourceLeft + (col + 0.5) / cols * sourceWidth
        const offset = Math.floor(sourceX * sourceCols) * 3
        ctx.globalAlpha = opacity * edge * mask[row * cols + col] ** 3
        ctx.fillStyle = paletteByIndex[art[offset]]
        ctx.fillRect(x, y, CELL_W, CELL_H)
        const glyph = art[offset + 2]
        if (glyph !== " ") {
          ctx.fillStyle = paletteByIndex[art[offset + 1]]
          ctx.fillText(glyph, x, y)
        }
      }
    }
  }

  const sizeObserver = new ResizeObserver(draw)
  sizeObserver.observe(canvas)
  blocks.forEach((block) => sizeObserver.observe(block))
  const themeObserver = new MutationObserver(draw)
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] })

  // ResizeObserver paints the initial frame and redraws when the layout changes.
  return () => {
    sizeObserver.disconnect()
    themeObserver.disconnect()
  }
}
