import { CELL_H, CELL_W } from "../engine"
import { cells, colorIndices, palette } from "./volcano-art"

const sourceCols = cells[0].length / 3
const paletteByIndex = Object.fromEntries(
  Array.from(colorIndices, (index, i) => {
    const hex = palette[i]
    const rgb = [1, 3, 5].map((channel) => Number.parseInt(hex.slice(channel, channel + 2), 16))
    return [index, { hex, rgba: [...rgb, 255] }]
  })
)

function createGround() {
  const ground = document.createElement("canvas")
  ground.width = sourceCols
  ground.height = cells.length
  const ctx = ground.getContext("2d")
  if (!ctx) return ground

  const pixels = ctx.createImageData(ground.width, ground.height)
  for (let row = 0; row < ground.height; row++) {
    for (let col = 0; col < ground.width; col++) {
      const { rgba } = paletteByIndex[cells[row][col * 3]]
      pixels.data.set(rgba, (row * ground.width + col) * 4)
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return ground
}

export function mountVolcano(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}

  const layout = document.querySelector("[data-ascii-layout]")
  const heading = layout?.querySelector("h1")
  const intro = heading?.nextElementSibling
  const themeControls = document.querySelector('[role="group"][aria-label="theme"]')
  const ground = createGround()
  const root = document.documentElement

  const draw = () => {
    const { width, height, top } = canvas.getBoundingClientRect()
    if (!width || !height) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    ctx.font = `${CELL_H - 1}px monospace`
    ctx.textBaseline = "top"

    const narrow = width < 1024
    const contentBottom = layout ? layout.getBoundingClientRect().bottom - top : height * 0.7
    const controlsBottom = themeControls?.getBoundingClientRect().bottom ?? top
    // Show the crater beside the heading on mobile and beneath the portfolio on desktop.
    const sceneTop = narrow && heading
      ? Math.max(heading.getBoundingClientRect().top, controlsBottom + 6) - top
      : Math.max(height * 0.58, contentBottom + 4)
    const sceneBottom = narrow && intro ? intro.getBoundingClientRect().top - top : height
    const sceneHeight = sceneBottom - sceneTop
    if (sceneHeight < CELL_H) return

    const sceneWidth = narrow ? Math.min(width * 0.52, 360) : Math.min(width * 0.84, sceneHeight * 3.65)
    const sceneLeft = width - sceneWidth
    const sourceLeft = narrow ? 0.56 : 0
    const sourceTop = 0.29
    const sourceWidth = (1 - sourceLeft) * ground.width
    const sourceHeight = (1 - sourceTop) * ground.height

    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(
      ground,
      sourceLeft * ground.width, sourceTop * ground.height, sourceWidth, sourceHeight,
      sceneLeft, sceneTop, sceneWidth, sceneHeight
    )

    for (let y = Math.ceil(sceneTop / CELL_H) * CELL_H; y + CELL_H <= sceneBottom; y += CELL_H) {
      const v = (y + CELL_H / 2 - sceneTop) / sceneHeight
      const art = cells[Math.floor(sourceTop * ground.height + v * sourceHeight)]

      for (let x = Math.ceil(sceneLeft / CELL_W) * CELL_W; x + CELL_W <= width; x += CELL_W) {
        const u = (x + CELL_W / 2 - sceneLeft) / sceneWidth
        const offset = Math.floor(sourceLeft * ground.width + u * sourceWidth) * 3
        const glyph = art[offset + 2]
        if (glyph === " ") continue
        ctx.fillStyle = paletteByIndex[art[offset + 1]].hex
        ctx.fillText(glyph, x, y)
      }
    }

    // Smooth the whole illustration into the page, leaving the character grid crisp.
    const opacity = root.classList.contains("dark") ? 1 : 0.94
    const vertical = ctx.createLinearGradient(0, sceneTop, 0, sceneBottom)
    vertical.addColorStop(0, "transparent")
    vertical.addColorStop(narrow ? 0.18 : 0.21, `rgb(0 0 0 / ${opacity})`)
    vertical.addColorStop(narrow ? 0.54 : 0.69, `rgb(0 0 0 / ${opacity})`)
    vertical.addColorStop(1, "transparent")

    ctx.globalCompositeOperation = "destination-in"
    ctx.fillStyle = vertical
    ctx.fillRect(0, 0, width, height)

    if (narrow) {
      ctx.save()
      ctx.translate(sceneLeft, sceneTop)
      ctx.scale(sceneWidth, sceneHeight)
      const edge = ctx.createRadialGradient(0.62, 0.38, 0.05, 0.62, 0.38, 0.48)
      edge.addColorStop(0, "black")
      edge.addColorStop(1, "transparent")
      ctx.fillStyle = edge
      ctx.fillRect(0, 0, 1, 1)
      ctx.restore()
    } else {
      const edge = ctx.createLinearGradient(sceneLeft, 0, width, 0)
      edge.addColorStop(0, "transparent")
      edge.addColorStop(0.24, "black")
      edge.addColorStop(0.89, "black")
      edge.addColorStop(1, "transparent")
      ctx.fillStyle = edge
      ctx.fillRect(0, 0, width, height)
    }
  }

  const sizeObserver = new ResizeObserver(draw)
  sizeObserver.observe(canvas)
  if (layout) sizeObserver.observe(layout)
  if (heading) sizeObserver.observe(heading)
  const themeObserver = new MutationObserver(draw)
  themeObserver.observe(root, { attributes: true, attributeFilter: ["class"] })

  return () => {
    sizeObserver.disconnect()
    themeObserver.disconnect()
  }
}
