export type AboutIconName =
  | "MapPin"
  | "Phone"
  | "Envelope"
  | "Linkedin"
  | "Github"
  | "Briefcase";

export type AboutInfo = {
  description: string;
  details: {
    title: string;
    value: string;
    iconName: AboutIconName;
  }[];
};

export type AboutFormData = {
  description: string;
  location: string;
  phone: string;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
  availability: string;
};

export const initialAboutData: AboutFormData = {
  description: "",
  location: "",
  phone: "",
  email: "",
  linkedinUrl: "",
  githubUrl: "",
  availability: "",
};
