export const skills = [
  "react",
  "typescript",
  "next.js",
  "tailwind css",
  "node.js",
]

type SkillProject = {
  tech: string[]
  order: number
  hideFromHome?: boolean
}

// Projects that list the skill, home carousel projects first.
export function getSkillProjects<T extends SkillProject>(
  skill: string,
  projects: T[]
): T[] {
  return projects
    .filter((project) =>
      project.tech.some((item) => item.toLowerCase() === skill.toLowerCase())
    )
    .sort(
      (a, b) =>
        Number(a.hideFromHome ?? false) - Number(b.hideFromHome ?? false) ||
        a.order - b.order
    )
}
