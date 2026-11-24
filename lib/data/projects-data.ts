export const projectTypeOptions = [
  "Web App",
  "Mobile App",
  "Desktop App",
  "Game",
  "Other",
];

export const projectRoleOptions = [
  "Frontend Developer",
  "Backend Developer",
  "Fullstack Developer",
  "iOS Developer",
  "Android Developer",
  "Game Developer",
];

export const emptyProject = {
  slug: "",
  title: "",
  type: projectTypeOptions[0],
  role: projectRoleOptions[0],
  timeline: String(new Date().getFullYear()),
  overview: "",
  techStack: [] as string[],
  learnings: ["", "", ""],
  image: [] as string[],
  liveDemoLink: "",
  githubLink: "",
};

export type Project = typeof emptyProject;
