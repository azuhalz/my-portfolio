"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { InfoCard } from "../ui/InfoCard";
import { MapPin, Phone, UserRound } from "lucide-react";
import { FaEnvelope, FaGithub, FaLinkedin, FaBriefcase } from "react-icons/fa";
import {
  aboutData,
  type AboutIconName,
  type AboutInfo,
} from "@/lib/data/about-data";
import type { ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { apiRequest } from "@/lib/api";

type AboutApiResponse = {
  id: number;
  description: string;
  location: string;
  phone: string;
  email: string;
  linkedin_url: string;
  github_url: string;
  availability_status: string;
  updated_at: string;
};

const iconMap: Record<AboutIconName, ReactNode> = {
  MapPin: <MapPin size={24} />,
  Phone: <Phone size={24} />,
  Envelope: <FaEnvelope size={24} />,
  Linkedin: <FaLinkedin size={24} />,
  Github: <FaGithub size={24} />,
  Briefcase: <FaBriefcase size={24} />,
};

function mapAboutResponse(data: AboutApiResponse): AboutInfo {
  return {
    description: data.description,
    details: [
      {
        title: "Location",
        value: data.location,
        iconName: "MapPin",
      },
      {
        title: "Phone",
        value: data.phone,
        iconName: "Phone",
      },
      {
        title: "Email",
        value: data.email,
        iconName: "Envelope",
      },
      {
        title: "LinkedIn",
        value: data.linkedin_url,
        iconName: "Linkedin",
      },
      {
        title: "GitHub",
        value: data.github_url,
        iconName: "Github",
      },
      {
        title: "Available",
        value: data.availability_status,
        iconName: "Briefcase",
      },
    ],
  };
}

export default function AboutMe() {
  const { ref, isVisible } = useInView();
  const [data, setData] = useState<AboutInfo>(aboutData);

  useEffect(() => {
    apiRequest<AboutApiResponse>("/api/about")
      .then((response) => {
        setData(mapAboutResponse(response));
      })
      .catch((error) => {
        console.error("Failed to load About data:", error);
      });
  }, []);

  return (
    <section
      id="about"
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-52"
      }`}
    >
      <Card className="p-6">
        <SectionHeading title="About Me" icon={<UserRound size={24} />} />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 pt-2">
          <p className="text-justify text-text-secondary col-span-1 md:col-span-5">
            {data.description}
          </p>

          <div className="hidden md:grid md:col-span-7 md:grid-cols-2 gap-2">
            {data.details.map((item) => (
              <InfoCard
                key={item.title}
                icon={iconMap[item.iconName]}
                title={item.title}
                value={item.value}
              />
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
