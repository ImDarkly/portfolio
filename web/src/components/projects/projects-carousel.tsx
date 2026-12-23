import { useEffect, useState } from "react"

import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { cn } from "@/lib/utils"

import { ProjectSlide } from "./project-slide"
import type { ProjectCard } from "./types"

type ProjectsCarouselProps = {
  projects: ProjectCard[]
}

export function ProjectsCarousel({ projects }: ProjectsCarouselProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    if (!api) return

    const update = () => setSelected(api.selectedScrollSnap())

    update()
    api.on("select", update)
    api.on("reInit", update)

    return () => {
      api.off("select", update)
      api.off("reInit", update)
    }
  }, [api])

  return (
    <Carousel
      className="w-full"
      setApi={setApi}
      opts={{
        loop: true,
        // CSS can't reach Embla's JS-driven slide, so jump instead.
        breakpoints: {
          "(prefers-reduced-motion: reduce)": { duration: 0 },
        },
      }}
      aria-label="projects"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div
          role="group"
          aria-label="choose a project"
          className="flex flex-wrap gap-x-1.5 max-sm:w-full max-sm:justify-between sm:gap-x-3"
        >
          {projects.map((project, index) => (
            <button
              key={project.slug}
              type="button"
              aria-current={index === selected}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                "min-h-8 font-heading text-[11px] lowercase underline-offset-4 transition-colors hover:text-primary max-lg:min-h-11 max-lg:min-w-11 sm:text-xs",
                index === selected
                  ? "text-foreground underline decoration-primary"
                  : "text-muted-foreground"
              )}
            >
              {project.title}
            </button>
          ))}
        </div>
        <div className="flex gap-2 max-sm:hidden">
          <CarouselPrevious className="static translate-x-0 translate-y-0 max-lg:size-11" />
          <CarouselNext className="static translate-x-0 translate-y-0 max-lg:size-11" />
        </div>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {projects[selected]?.title}, {selected + 1} of {projects.length}
      </p>
      <CarouselContent className="ml-0">
        {projects.map((project, index) => (
          <CarouselItem
            key={project.slug}
            className="pl-0"
            aria-label={`${index + 1} of ${projects.length}`}
          >
            <ProjectSlide
              project={project}
              priority={index === 0}
              active={index === selected}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
