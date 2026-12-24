export type ProjectImage = {
  src: string
  srcSet: string
}

export type ProjectCard = {
  title: string
  slug: string
  summary: string
  note?: string
  period?: string
  tech: string[]
  liveUrl?: string
  githubUrl: string
  image: ProjectImage
}
