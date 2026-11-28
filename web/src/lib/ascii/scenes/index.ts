import { mountBackdrop } from "../engine"

export type SceneName = "clouds" | "volcano"

type BackdropMount = (canvas: HTMLCanvasElement) => () => void

export const sceneLoaders: Record<
  SceneName,
  () => Promise<BackdropMount>
> = {
  clouds: async () => {
    const { default: createClouds } = await import("./clouds")
    return (canvas) => mountBackdrop(canvas, createClouds())
  },
  volcano: async () => (await import("./volcano")).mountVolcano,
}
