import { notFound } from "next/navigation";
import { type Project } from "@/lib/data/projects-data";
import { ProjectDetail } from "./_components/ProjectDetail";
import { apiRequest, ApiError } from "@/lib/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

type ProjectApiResponse = {
  slug: string;
  title: string;
  type: string;
  role: string | null;
  timeline: string;
  overview: string;
  tech_stack: string[];
  learnings: unknown;
  images: {
    image_url: string;
  }[];
  live_demo_url: string | null;
  github_url: string | null;
};

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

function getImageUrl(imageUrl: string): string {
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${API_BASE_URL}${imageUrl}`;
}

function mapProjectResponse(data: ProjectApiResponse): Project {
  const images =
    data.images?.length > 0
      ? data.images.map((image) => getImageUrl(image.image_url))
      : ["/images/project-placeholder.png"];

  const learnings = Array.isArray(data.learnings)
    ? data.learnings.filter(
        (learning): learning is string => typeof learning === "string",
      )
    : [];

  return {
    slug: data.slug,
    title: data.title,
    type: data.type,
    role: data.role ?? "",
    timeline: data.timeline,
    overview: data.overview,
    techStack: data.tech_stack ?? [],
    learnings,
    image: images,
    liveDemoLink: data.live_demo_url ?? "",
    githubLink: data.github_url ?? "",
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;

  let projectData: ProjectApiResponse;

  try {
    projectData = await apiRequest<ProjectApiResponse>(
      `/api/projects/${encodeURIComponent(slug)}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    console.error("Failed to load project detail:", error);
    notFound();
  }

  const project = mapProjectResponse(projectData);

  return <ProjectDetail project={project} />;
}
