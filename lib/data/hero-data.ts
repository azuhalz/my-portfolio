export type HeroFormData = {
  greetingText: string;
  displayName: string;
  headline: string;
  workButton: string;
  contactButton: string;
  socials: {
    name: string;
    iconType: "github" | "linkedin" | "email";
    url: string;
  }[];
  profileImageUrl: string;
  profileImageName: string;
};

export type HeroCmsFormData = {
  greeting: string;
  name: string;
  headline: string;
  workButton: string;
  contactButton: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  profileImageUrl: string;
  profileImageName: string;
};

export const initialHeroCmsData: HeroCmsFormData = {
  greeting: "",
  name: "",
  headline: "",
  workButton: "",
  contactButton: "",
  email: "",
  linkedinUrl: "",
  githubUrl: "",
  profileImageUrl: "",
  profileImageName: "",
};
