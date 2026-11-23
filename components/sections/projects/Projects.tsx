"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { projectsData } from "@/lib/data/projects-data";
import { FolderKanban } from "lucide-react";
import { Card } from "../../ui/Card";
import {
  ProjectCard,
  type ProjectCardData,
} from "@/components/sections/projects/ProjectCard";
import { useInView } from "@/hooks/useInView";
import { apiRequest } from "@/lib/api";

type ProjectApiResponse = {
  id: number;
  slug: string;
  title: string;
  type: string;
  overview: string;
  tech_stack: string[];
  images: {
    image_url: string;
  }[];
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function mapProjectResponse(project: ProjectApiResponse): ProjectCardData {
  const fallbackImage = projectsData.find((item) => item.slug === project.slug)
    ?.image[0];

  const imageUrl = project.images[0]?.image_url;

  return {
    slug: project.slug,
    title: project.title,
    overview: project.overview,
    techStack: project.tech_stack ?? [],
    image: imageUrl
      ? [imageUrl.startsWith("http") ? imageUrl : `${API_BASE_URL}${imageUrl}`]
      : [fallbackImage ?? "/images/project-placeholder.png"],
  };
}

const initialProjects: ProjectCardData[] = projectsData
  .slice(0, 4)
  .map((project) => ({
    slug: project.slug,
    title: project.title,
    overview: project.overview,
    techStack: project.techStack,
    image: project.image,
  }));

export default function Projects() {
  const [projects, setProjects] = useState<ProjectCardData[]>(initialProjects);

  const { ref, isVisible } = useInView();

  useEffect(() => {
    apiRequest<ProjectApiResponse[]>("/api/projects")
      .then((response) => {
        setProjects(response.slice(0, 4).map(mapProjectResponse));
      })
      .catch((error) => {
        console.error("Failed to load projects:", error);
      });
  }, []);

  return (
    <section
      id="projects"
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-52"
      }`}
    >
      <Card className="p-6 mt-2">
        <div className="flex items-center justify-between">
          <SectionHeading title="Projects" icon={<FolderKanban size={24} />} />
          <Link
            href="/projects"
            className="text-primary text-md hover:underline"
          >
            View All Projects →
          </Link>
        </div>

        <div className="block md:hidden pt-2 px-4">
          {projects.slice(0, 1).map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>

        <div className="hidden md:grid grid-cols-2 gap-4 pt-2 px-16">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </Card>
    </section>
  );
}
