"use client";

import { useEffect, useState } from "react";
import { FaEnvelope } from "react-icons/fa";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "../../ui/Card";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { ContactInfo } from "@/components/sections/contact/ContactInfo";
import { useInView } from "@/hooks/useInView";
import { apiRequest } from "@/lib/api";
import {
  contactInfo,
  type ContactContent,
  type SocialLink,
} from "@/lib/data/contact-data";

type ContactApiResponse = {
  description: string;
  email: string;
  linkedin_url: string;
  github_url: string;
};

export default function Contact() {
  const { ref, isVisible } = useInView();
  const [contact, setContact] = useState<ContactContent>(contactInfo);

  useEffect(() => {
    let isMounted = true;

    apiRequest<ContactApiResponse>("/api/contact")
      .then((data) => {
        if (!isMounted) return;

        const socialLinks: SocialLink[] = [
          {
            name: "Email",
            url: data.email ? `mailto:${data.email}` : "",
            iconType: "email",
          },
          {
            name: "LinkedIn",
            url: data.linkedin_url,
            iconType: "linkedin",
          },
          {
            name: "GitHub",
            url: data.github_url,
            iconType: "github",
          },
        ];

        const socials = socialLinks.filter(
          (social) => social.url.trim() !== "",
        );

        setContact({
          description: data.description,
          socials,
        });
      })
      .catch((error) => {
        console.error("Failed to fetch contact data:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="contact"
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-52"
      }`}
    >
      <Card className="p-6 mt-2">
        <SectionHeading title="Contact Me" icon={<FaEnvelope size={24} />} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 pt-2">
          <ContactInfo contact={contact} />
          <ContactForm />
        </div>
      </Card>
    </section>
  );
}
