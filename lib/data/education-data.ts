export const emptyEducation = {
  institution: "",
  level: "",
  fieldOfStudy: "",
  startYear: "",
  endYear: "",
  gpa: "",
};

export type Education = typeof emptyEducation & {
  id?: number;
};

export const EDUCATION_ONGOING = "Present";

export const educationLevelOptions = [
  "High School",
  "Diploma",
  "Bachelor",
  "Master",
];

const YEAR_OPTIONS_COUNT = 40;
const latestYear = new Date().getFullYear() + 6;

export const educationYearOptions = Array.from(
  { length: YEAR_OPTIONS_COUNT },
  (_, index) => String(latestYear - index),
);
