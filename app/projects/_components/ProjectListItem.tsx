import Image from "next/image";
import { ExternalLink, ChevronRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Project } from "@/lib/data/projects-data";
import { Card } from "@/components/ui/Card";

type ProjectListItemProps = {
  project: Project;
};

export function ProjectListItem({ project }: ProjectListItemProps) {
  return (
    <Card className="mt-4 group relative flex w-full flex-col gap-5 border border-primary/35 p-4 shadow-[0_0_24px_rgba(139,92,246,0.1)] transition-colors hover:border-primary/70 sm:flex-row">
      {/* Project Thumbnail */}
      <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-lg border border-border bg-border sm:h-auto sm:w-40 md:w-72 lg:w-96">
        {project.image[0] ? (
          <Image
            src={project.image[0]}
            alt={`Preview ${project.title}`}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 160px, (max-width: 1024px) 288px, 384px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.07]"
          />
        ) : (
          <div className="flex h-full min-h-40 items-center justify-center text-sm text-text-secondary">
            No image available
          </div>
        )}
      </div>

      {/* Project Content */}
      <div className="flex min-w-0 w-full flex-1 flex-col justify-between pr-0 md:pr-8">
        <div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-white sm:text-2xl">
                {project.title}
              </h2>

              <Badge>{project.type}</Badge>
            </div>

            <p className="mt-3 line-clamp-3 text-justify text-sm leading-6 text-text-secondary sm:text-md">
              {project.overview}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {project.techStack.slice(0, 7).map((tech) => (
              <Badge key={tech} variant="default">
                {tech}
              </Badge>
            ))}
          </div>
        </div>

        {/* Project Actions */}
        <div className="mt-5 grid w-full grid-cols-1 gap-2 min-[480px]:grid-cols-3 sm:grid-cols-1 md:grid-cols-3">
          {project.liveDemoLink ? (
            <Button
              href={project.liveDemoLink}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              className="w-full px-3! py-2! text-sm"
            >
              Live Demo <ExternalLink size={16} />
            </Button>
          ) : (
            <Button variant="disabled" className="w-full text-sm">
              Live Demo unavailable
            </Button>
          )}

          {project.githubLink ? (
            <Button
              href={project.githubLink}
              target="_blank"
              rel="noreferrer"
              variant="outline"
              className="w-full px-3! py-2! text-sm"
            >
              GitHub <FaGithub size={16} />
            </Button>
          ) : (
            <Button variant="disabled" className="w-full text-sm">
              GitHub unavailable
            </Button>
          )}

          <Button
            variant="primary"
            className="w-full text-sm"
            href={`/projects/${project.slug}`}
          >
            Details <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </Card>
  );
}
