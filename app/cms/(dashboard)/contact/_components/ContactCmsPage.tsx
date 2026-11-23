"use client";

import { useEffect, useState } from "react";
import { CmsPageContainer } from "@/app/cms/(dashboard)/_components/CmsPageContainer";
import { ContactContentForm } from "./ContactContentForm";
import { useDialog } from "@/hooks/useDialog";
import { apiRequest } from "@/lib/api";
import { contactInfo, type ContactContent } from "@/lib/data/contact-data";
import { updateItemAt } from "@/lib/utils/array";

type ContactApiResponse = {
  id: number;
  description: string;
  email: string;
  linkedin_url: string;
  github_url: string;
  cv_file_name: string | null;
  cv_content_type: string | null;
  updated_at: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function mapContactResponse(contact: ContactApiResponse): ContactContent {
  return {
    description: contact.description,
    socials: contactInfo.socials.map((social) => {
      switch (social.iconType) {
        case "email":
          return {
            ...social,
            url: contact.email.startsWith("mailto:")
              ? contact.email
              : `mailto:${contact.email}`,
          };

        case "linkedin":
          return {
            ...social,
            url: contact.linkedin_url,
          };

        case "github":
          return {
            ...social,
            url: contact.github_url,
          };

        default:
          return social;
      }
    }),
  };
}

function getEmailValue(url: string) {
  return url.replace(/^mailto:/, "");
}

export function ContactCmsPage() {
  const { confirmSave, notifySaved, notify } = useDialog();

  const [formData, setFormData] = useState<ContactContent>(contactInfo);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [currentCvFileName, setCurrentCvFileName] = useState<string | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function fetchContact() {
      try {
        const contact = await apiRequest<ContactApiResponse>("/api/contact");

        if (!isActive) return;

        setFormData(mapContactResponse(contact));
        setCurrentCvFileName(contact.cv_file_name);
      } catch (error) {
        if (!isActive) return;

        const message =
          error instanceof Error ? error.message : "Something went wrong.";

        setLoadError(message);

        await notify({
          tone: "danger",
          title: "Failed to load Contact",
          description: message,
        });
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void fetchContact();

    return () => {
      isActive = false;
    };
  }, [notify]);

  const handleDescriptionChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      description: value,
    }));
  };

  const handleSocialChange = (index: number, url: string) => {
    setFormData((prev) => ({
      ...prev,
      socials: updateItemAt(prev.socials, index, {
        ...prev.socials[index],
        url,
      }),
    }));
  };

  const handleSave = async () => {
    if (isSaving) return;

    if (!(await confirmSave("Contact section"))) return;

    setIsSaving(true);

    try {
      const email =
        formData.socials.find((social) => social.iconType === "email")?.url ??
        "";

      const linkedinUrl =
        formData.socials.find((social) => social.iconType === "linkedin")
          ?.url ?? "";

      const githubUrl =
        formData.socials.find((social) => social.iconType === "github")?.url ??
        "";

      await apiRequest<ContactApiResponse>("/api/contact", {
        method: "PUT",
        body: {
          description: formData.description,
          email: getEmailValue(email),
          linkedin_url: linkedinUrl,
          github_url: githubUrl,
        },
      });

      if (cvFile) {
        const form = new FormData();
        form.append("file", cvFile);

        await apiRequest("/api/contact/cv", {
          method: "POST",
          body: form,
        });
      }

      const updatedContact =
        await apiRequest<ContactApiResponse>("/api/contact");

      setFormData(mapContactResponse(updatedContact));
      setCurrentCvFileName(updatedContact.cv_file_name);
      setCvFile(null);

      await notifySaved("Contact section");
    } catch (error) {
      await notify({
        tone: "danger",
        title: "Failed to save Contact",
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <CmsPageContainer size="form">
      {isLoading ? (
        <p className="py-10 text-center text-sm text-text-secondary">
          Loading Contact content...
        </p>
      ) : loadError ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm text-red-400">
            Failed to load Contact content.
          </p>
          <p className="text-sm text-text-secondary">{loadError}</p>
        </div>
      ) : (
        <ContactContentForm
          formData={formData}
          cvFile={cvFile}
          currentCvFileName={currentCvFileName}
          currentCvUrl={
            currentCvFileName ? `${API_BASE_URL}/api/contact/cv` : ""
          }
          onDescriptionChange={handleDescriptionChange}
          onSocialChange={handleSocialChange}
          onCvChange={setCvFile}
          onSave={handleSave}
          isSaving={isSaving}
        />
      )}
    </CmsPageContainer>
  );
}
