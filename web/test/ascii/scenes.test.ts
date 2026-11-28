import { describe, expect, it } from "vitest"

import { sceneLoaders } from "@/lib/ascii/scenes"

describe("sceneLoaders", () => {
  it.each(Object.entries(sceneLoaders))("%s loads a backdrop mount", async (_, load) => {
    expect(await load()).toBeTypeOf("function")
  })
})
