"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import { ProjectFilter } from "./_components/ProjectFilter";
import { ProjectSearch, type ProjectSort } from "./_components/ProjectSearch";
import { projectsData, type Project } from "@/lib/data/projects-data";
import { useInView } from "@/hooks/useInView";
import { ProjectListItem } from "./_components/ProjectListItem";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import { apiRequest } from "@/lib/api";

const categories = ["All", "Web", "Mobile"];
const PROJECTS_PER_PAGE = 3;
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

type ProjectWithCreatedAt = Project & {
  createdAt: string;
};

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
  created_at: string;
};

function getImageUrl(imageUrl: string): string {
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${API_BASE_URL}${imageUrl}`;
}

function mapProjectResponse(data: ProjectApiResponse): ProjectWithCreatedAt {
  const staticProject = projectsData.find(
    (project) => project.slug === data.slug,
  );

  const images =
    data.images?.length > 0
      ? data.images.map((image) => getImageUrl(image.image_url))
      : (staticProject?.image ?? ["/images/project-placeholder.png"]);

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
    createdAt: data.created_at,
  };
}

function AnimatedProjectListItem({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const { ref, isVisible } = useInView();
  const isEven = index % 2 === 0;

  return (
    <div
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible
          ? "opacity-100 translate-x-0"
          : `opacity-0 ${isEven ? "-translate-x-12" : "translate-x-12"}`
      }`}
    >
      <ProjectListItem project={project} />
    </div>
  );
}

export default function AllProjectsPage() {
  const [allProjects, setAllProjects] = useState<ProjectWithCreatedAt[]>(
    projectsData.map((project) => ({
      ...project,
      createdAt: "",
    })),
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ProjectSort>("newest");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    let isActive = true;

    apiRequest<ProjectApiResponse[]>("/api/projects")
      .then((data) => {
        if (!isActive) return;

        setAllProjects(data.map(mapProjectResponse));
      })
      .catch((error) => {
        console.error("Failed to load projects:", error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const projects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return allProjects
      .filter((project) => {
        const matchesCategory =
          activeCategory === "All" ||
          (activeCategory === "Web" && project.type === "Web App") ||
          (activeCategory === "Mobile" && project.type === "Mobile App");

        const searchableProject = [
          project.title,
          project.overview,
          project.type,
          ...project.techStack,
        ]
          .join(" ")
          .toLowerCase();

        return matchesCategory && searchableProject.includes(normalizedQuery);
      })
      .sort((first, second) => {
        if (sort === "title") {
          return first.title.localeCompare(second.title);
        }

        const firstDate = Date.parse(first.createdAt) || 0;
        const secondDate = Date.parse(second.createdAt) || 0;

        return sort === "newest"
          ? secondDate - firstDate
          : firstDate - secondDate;
      });
  }, [allProjects, activeCategory, query, sort]);

  const {
    pagedItems: pagedProjects,
    currentPage,
    totalPages,
    setPage,
  } = usePagination(projects, PROJECTS_PER_PAGE);

  const listRef = useRef<HTMLDivElement>(null);

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setPage(1);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleSortChange = (value: ProjectSort) => {
    setSort(value);
    setPage(1);
  };

  const handlePageChange = (page: number) => {
    setPage(page);
    listRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-8 py-10 md:py-16">
      <div
        className={`transition-all duration-2000 ease-out ${
          isMounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-12"
        }`}
      >
        <p className="text-sm font-medium text-primary">Portfolio</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-white md:text-6xl">
          All <span className="text-primary">Projects</span>
        </h1>
        <p className="mt-3 max-w-xl text-text-secondary">
          A collection of my web and mobile app projects.
        </p>
      </div>

      <div
        className={`mt-10 space-y-5 transition-all duration-2000 ease-out ${
          isMounted ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"
        }`}
      >
        <ProjectSearch
          query={query}
          onQueryChange={handleQueryChange}
          sort={sort}
          onSortChange={handleSortChange}
        />

        <ProjectFilter
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />
      </div>

      <div ref={listRef} className="mt-6 scroll-mt-28 space-y-4">
        {projects.length > 0 ? (
          pagedProjects.map((project, index) => (
            <AnimatedProjectListItem
              key={project.slug}
              project={project}
              index={index}
            />
          ))
        ) : (
          <div className="rounded-xl border border-border bg-card/30 px-6 py-12 text-center text-text-secondary">
            No projects match your search or filter.
          </div>
        )}
      </div>

      <div className="mt-8">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>
    </section>
  );
}
