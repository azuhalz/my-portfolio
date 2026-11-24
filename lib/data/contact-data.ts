export type SocialIconType = "email" | "linkedin" | "github";

export type SocialLink = {
  name: string;
  url: string;
  iconType: SocialIconType;
};

export type ContactContent = {
  description: string;
  socials: SocialLink[];
};

export const contactSocials: SocialLink[] = [
  {
    name: "Email",
    url: "",
    iconType: "email",
  },
  {
    name: "LinkedIn",
    url: "",
    iconType: "linkedin",
  },
  {
    name: "GitHub",
    url: "",
    iconType: "github",
  },
];
