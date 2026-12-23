// @vitest-environment jsdom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ProjectsCarousel } from "../src/components/projects/projects-carousel"

type Listener = () => void

function createFakeApi() {
  const listeners = new Map<string, Set<Listener>>()
  let selected = 0

  return {
    selectedScrollSnap: () => selected,
    canScrollPrev: () => true,
    canScrollNext: () => true,
    on(event: string, listener: Listener) {
      listeners.set(event, (listeners.get(event) ?? new Set()).add(listener))
    },
    off(event: string, listener: Listener) {
      listeners.get(event)?.delete(listener)
    },
    scrollTo(index: number) {
      selected = index
      listeners.get("select")?.forEach((listener) => listener())
    },
  }
}

const api = createFakeApi()

vi.mock("embla-carousel-react", () => ({
  default: () => [() => undefined, api],
}))

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true

const projects = ["Mova", "Rollify", "Skattjakt"].map((title) => ({
  title,
  slug: title.toLowerCase(),
  summary: `${title} summary`,
  tech: ["React"],
  liveUrl: `https://example.com/${title}`,
  githubUrl: `https://github.com/example/${title}`,
  image: { src: "/cover.webp", srcSet: "" },
}))

describe("ProjectsCarousel", () => {
  let container: HTMLDivElement
  let root: Root

  const picker = () => [
    ...container.querySelectorAll<HTMLButtonElement>("[role=group] > button"),
  ]
  const tabbableLinks = () =>
    [...container.querySelectorAll("a")]
      .filter((link) => link.tabIndex >= 0)
      .map((link) => link.getAttribute("href"))

  beforeEach(() => {
    api.scrollTo(0)
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
    act(() => root.render(<ProjectsCarousel projects={projects} />))
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  it("names every project and marks the selected one", () => {
    expect(picker().map((button) => button.textContent)).toEqual([
      "Mova",
      "Rollify",
      "Skattjakt",
    ])
    expect(picker().map((button) => button.ariaCurrent)).toEqual([
      "true",
      "false",
      "false",
    ])
  })

  it("jumps to a project and keeps hidden slides out of the tab order", () => {
    act(() => picker()[1].click())

    expect(picker()[1].ariaCurrent).toBe("true")
    expect(container.querySelector("[aria-live]")?.textContent).toBe(
      "Rollify, 2 of 3"
    )
    expect(tabbableLinks()).toEqual([
      "/project/rollify",
      "https://example.com/Rollify",
      "https://github.com/example/Rollify",
    ])
  })
})
