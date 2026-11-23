export type AboutIconName =
  | "MapPin"
  | "Phone"
  | "Envelope"
  | "Linkedin"
  | "Github"
  | "Briefcase";

// Data Hero untuk website publik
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

export const initialHeroData: HeroFormData = {
  greetingText: "Hi, I'm",
  displayName: "Zhafran",
  headline: "Frontend & iOS Developer",
  workButton: "View My Work ↗",
  contactButton: "Contact Me ↗",
  socials: [
    {
      name: "GitHub",
      iconType: "github",
      url: "https://github.com/azuhalz",
    },
    {
      name: "LinkedIn",
      iconType: "linkedin",
      url: "https://linkedin.com/in/azuhalz",
    },
    {
      name: "Email",
      iconType: "email",
      url: "mailto:ahmadzuhalzhafran@gmail.com",
    },
  ],
  profileImageUrl: "/profile4.png",
  profileImageName: "hero-profile.png",
};

// Data khusus Hero CMS yang mengikuti backend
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
  greeting: initialHeroData.greetingText,
  name: initialHeroData.displayName,
  headline: initialHeroData.headline,
  workButton: initialHeroData.workButton,
  contactButton: initialHeroData.contactButton,
  email: "ahmadzuhalzhafran@gmail.com",
  linkedinUrl: "https://linkedin.com/in/azuhalz",
  githubUrl: "https://github.com/azuhalz",
  profileImageUrl: initialHeroData.profileImageUrl,
  profileImageName: initialHeroData.profileImageName,
};
