import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"
import { parse } from "yaml"

import { getSkillProjects, skills } from "../src/lib/skills"

const projectsDir = fileURLToPath(
  new URL("../src/content/projects", import.meta.url)
)

const projects = readdirSync(projectsDir)
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => {
    const raw = readFileSync(path.join(projectsDir, file), "utf8")
    return parse(raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "")
  })

describe("skill chips", () => {
  it.each(skills)("%s is backed by at least one project", (skill) => {
    expect(getSkillProjects(skill, projects)).not.toHaveLength(0)
  })

  it("matches case-insensitively and lists home projects first", () => {
    const sample = [
      { tech: ["Node.js"], order: 1, hideFromHome: true },
      { tech: ["Node.js"], order: 2 },
      { tech: ["React"], order: 3 },
    ]

    expect(
      getSkillProjects("node.js", sample).map(({ order }) => order)
    ).toEqual([2, 1])
  })
})
