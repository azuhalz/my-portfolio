import type { ExperienceFormLabels } from "@/lib/data/experience-data";

export type Organization = {
  id?: number;
  role: string;
  organization: string;
  period: string;
  startDate?: string;
  endDate?: string;
  points: string[];
};

export const organizationFormLabels: ExperienceFormLabels = {
  heading: "Add New Organizational Experience",
  titleLabel: "Position / Role",
  titlePlaceholder: "e.g., Head of Basketball Division",
  companyLabel: "Organization",
  companyPlaceholder: "e.g., Badan Internal Olahraga & Seni",
  endDateLabel: "End Date (or Expected)",
  pointPlaceholder: "Add description...",
  submitLabel: "Save Experience",
};
