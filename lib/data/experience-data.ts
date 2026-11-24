export const emptyExperience = {
  title: "",
  organization: "",
  startDate: "",
  endDate: "",
  points: [""],
};

export type Experience = typeof emptyExperience & {
  id?: number;
};

export type ExperienceFormLabels = {
  heading: string;
  titleLabel: string;
  titlePlaceholder: string;
  companyLabel: string;
  companyPlaceholder: string;
  endDateLabel: string;
  pointPlaceholder: string;
  submitLabel: string;
};

export const workExperienceFormLabels: ExperienceFormLabels = {
  heading: "Experience Information",
  titleLabel: "Role",
  titlePlaceholder: "Tech Learner",
  companyLabel: "Company",
  companyPlaceholder: "Apple Developer Academy @ UC",
  endDateLabel: "End Date",
  pointPlaceholder: "Describe what you did...",
  submitLabel: "Create Experience",
};
