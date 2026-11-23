"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { initialHeroData, type HeroFormData } from "@/lib/data/hero-data";
import { apiRequest } from "@/lib/api";
import { HeroContent } from "./HeroContent";
import { HeroSocialLinks } from "./HeroSocialLinks";
import { HeroProfileImage } from "./HeroProfileImage";
import { HeroBackdrop } from "./HeroBackdrop";

type HeroApiResponse = {
  id: number;
  greeting: string;
  name: string;
  headline: string;
  work_button: string;
  contact_button: string;
  profile_image_url: string;
  email: string;
  linkedin_url: string;
  github_url: string;
};

type HeroProps = {
  data?: HeroFormData;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function getImageUrl(url: string) {
  if (!url) return initialHeroData.profileImageUrl;

  if (/^(https?:|blob:|data:)/.test(url)) {
    return url;
  }

  if (url.startsWith("/api/") && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }

  return url;
}

function mapHeroResponse(hero: HeroApiResponse): HeroFormData {
  return {
    greetingText: hero.greeting,
    displayName: hero.name,
    headline: hero.headline,
    workButton: hero.work_button,
    contactButton: hero.contact_button,
    socials: [
      {
        name: "GitHub",
        iconType: "github",
        url: hero.github_url,
      },
      {
        name: "LinkedIn",
        iconType: "linkedin",
        url: hero.linkedin_url,
      },
      {
        name: "Email",
        iconType: "email",
        url: `mailto:${hero.email}`,
      },
    ],
    profileImageUrl: getImageUrl(hero.profile_image_url),
    profileImageName: "Hero profile image",
  };
}

export default function Hero({ data }: HeroProps) {
  const { ref, isVisible } = useInView();

  const [heroData, setHeroData] = useState<HeroFormData>(
    data ?? initialHeroData,
  );

  useEffect(() => {
    if (data) return;

    let isActive = true;

    apiRequest<HeroApiResponse>("/api/hero")
      .then((response) => {
        if (!isActive) return;

        setHeroData(mapHeroResponse(response));
      })
      .catch((error: unknown) => {
        console.error("Failed to load Hero data:", error);
      });

    return () => {
      isActive = false;
    };
  }, [data]);

  const displayData = data ?? heroData;

  return (
    <section
      id="home"
      ref={ref}
      className={`relative flex items-center pt-10 pb-8 transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-52"
      }`}
    >
      <HeroBackdrop />

      <div className="relative z-10 mx-auto w-full flex flex-col-reverse gap-10 md:grid md:grid-cols-2 md:gap-12">
        <div className="flex flex-col justify-center text-center md:text-left">
          <HeroContent data={displayData} />
          <HeroSocialLinks socials={displayData.socials} />
        </div>

        <HeroProfileImage
          imageUrl={displayData.profileImageUrl}
          imageName={displayData.profileImageName}
        />
      </div>
    </section>
  );
}
