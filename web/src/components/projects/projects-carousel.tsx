import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

import { CarouselFraction } from "./carousel-fraction"
import { ProjectSlide } from "./project-slide"
import type { ProjectCard } from "./types"

type ProjectsCarouselProps = {
  projects: ProjectCard[]
}

export function ProjectsCarousel({ projects }: ProjectsCarouselProps) {
  return (
    <Carousel
      className="w-full"
      opts={{
        loop: true,
        // CSS can't reach Embla's JS-driven slide, so jump instead.
        breakpoints: {
          "(prefers-reduced-motion: reduce)": { duration: 0 },
        },
      }}
      aria-label="projects"
    >
      <div className="mb-4 flex items-center justify-between">
        <CarouselFraction />
        <div className="flex gap-2">
          <CarouselPrevious className="static translate-x-0 translate-y-0 max-lg:size-11" />
          <CarouselNext className="static translate-x-0 translate-y-0 max-lg:size-11" />
        </div>
      </div>
      <div className="relative">
        <CarouselContent className="-ml-4">
          {projects.map((project, index) => (
            <CarouselItem
              key={project.title}
              className="basis-full pl-4"
              aria-label={`${index + 1} of ${projects.length}`}
            >
              <ProjectSlide project={project} priority={index === 0} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
    </Carousel>
  )
}
