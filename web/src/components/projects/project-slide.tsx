import type { ProjectCard } from "./types"

type ProjectSlideProps = {
  project: ProjectCard
  priority?: boolean
  active: boolean
}

const linkClass =
  "text-foreground underline decoration-foreground/30 underline-offset-2 transition-colors hover:text-primary hover:decoration-primary max-lg:inline-flex max-lg:min-h-11 max-lg:min-w-11 max-lg:items-center"

export function ProjectSlide({
  project,
  priority = false,
  active,
}: ProjectSlideProps) {
  // Links in slides that are scrolled out of view stay out of the tab order.
  const tabIndex = active ? undefined : -1
  const details = [project.note, project.period].filter(Boolean).join(" · ")

  return (
    <div className="flex flex-col gap-2">
      <a
        href={`/project/${project.slug}`}
        tabIndex={tabIndex}
        className="group block w-full"
      >
        <img
          src={project.image.src}
          srcSet={project.image.srcSet}
          sizes="(min-width: 672px) 672px, calc(100vw - 2rem)"
          alt=""
          width={1600}
          height={900}
          className="aspect-[16/9] w-full object-cover"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
        />
        <div className="mt-2 flex flex-col gap-1">
          <h3 className="font-heading text-base font-medium lowercase text-foreground transition-colors group-hover:text-primary">
            {project.title}
          </h3>
          <p className="font-sans text-sm leading-5 lowercase text-foreground">
            {project.summary}
          </p>
        </div>
      </a>
      {details ? (
        <p className="font-sans text-xs leading-5 lowercase text-muted-foreground">
          {details}
        </p>
      ) : null}
      <p className="font-heading text-[11px] leading-5 lowercase text-muted-foreground">
        {project.tech.join(", ")}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 text-sm lowercase">
        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            tabIndex={tabIndex}
            className={linkClass}
          >
            live demo<span className="sr-only"> of {project.title}</span>
          </a>
        ) : null}
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          tabIndex={tabIndex}
          className={linkClass}
        >
          github<span className="sr-only"> repository of {project.title}</span>
        </a>
      </div>
    </div>
  )
}
