import Link from "next/link";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import {
  type ContactContent,
  type SocialIconType,
} from "@/lib/data/contact-data";
import { getSocialDisplayValue } from "@/lib/utils/social-link";
import { getSocialHref } from "@/lib/utils/social-link";

type ContactInfoProps = {
  contact: ContactContent;
};

function renderSocialIcon(type: SocialIconType) {
  switch (type) {
    case "email":
      return <FaEnvelope size={20} />;
    case "linkedin":
      return <FaLinkedin size={20} />;
    case "github":
      return <FaGithub size={20} />;
  }
}

export function ContactInfo({ contact }: ContactInfoProps) {
  return (
    <div>
      <p className="text-text-secondary leading-relaxed mb-6">
        {contact.description}
      </p>

      <div className="flex flex-col gap-3">
        {contact.socials.map((social) => (
          <Link
            key={social.name}
            href={getSocialHref(social.url, social.iconType)}
            target={social.iconType !== "email" ? "_blank" : undefined}
            rel={
              social.iconType !== "email" ? "noopener noreferrer" : undefined
            }
            className="text-text-secondary hover:text-primary transition-colors"
          >
            <div className="flex gap-2 items-center">
              {renderSocialIcon(social.iconType)}
              {getSocialDisplayValue(social.url)}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
