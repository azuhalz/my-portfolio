"use client";

import { useEffect, useState } from "react";
import { CmsPageContainer } from "@/app/cms/(dashboard)/_components/CmsPageContainer";
import { AboutContentForm } from "./AboutContentForm";
import { useDialog } from "@/hooks/useDialog";
import { apiRequest, ApiError } from "@/lib/api";
import { initialAboutData, type AboutFormData } from "@/lib/data/about-data";

type AboutAPI = {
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

function mapAboutToForm(data: AboutAPI): AboutFormData {
  return {
    description: data.description,
    location: data.location,
    phone: data.phone,
    email: data.email,
    linkedinUrl: data.linkedin_url,
    githubUrl: data.github_url,
    availability: data.availability_status,
  };
}

function mapAboutPayload(formData: AboutFormData) {
  return {
    description: formData.description.trim(),
    location: formData.location.trim(),
    phone: formData.phone.trim(),
    email: formData.email.trim(),
    linkedin_url: formData.linkedinUrl.trim(),
    github_url: formData.githubUrl.trim(),
    availability_status: formData.availability.trim(),
  };
}

export type { AboutFormData };

export function AboutCmsPage() {
  const { confirmSave, notifySaved, notify } = useDialog();

  const [formData, setFormData] = useState<AboutFormData>(initialAboutData);

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadAbout() {
      try {
        const data = await apiRequest<AboutAPI>("/api/about");

        if (isActive) {
          setFormData(mapAboutToForm(data));
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Unable to load About data. Please try again.",
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadAbout();

    return () => {
      isActive = false;
    };
  }, []);

  const handleFieldChange = (field: keyof AboutFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (isSaving) return;

    const confirmed = await confirmSave("About section");

    if (!confirmed) return;

    setIsSaving(true);

    try {
      const updatedAbout = await apiRequest<AboutAPI>("/api/about", {
        method: "PUT",
        body: mapAboutPayload(formData),
      });

      setFormData(mapAboutToForm(updatedAbout));

      await notifySaved("About section");
    } catch (err) {
      await notify({
        tone: "danger",
        title: "Unable to save About section",
        description:
          err instanceof ApiError ? err.message : "Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <CmsPageContainer>
        <p className="text-sm text-text-secondary">Loading About data...</p>
      </CmsPageContainer>
    );
  }

  if (error) {
    return (
      <CmsPageContainer>
        <p className="text-sm text-red-400">{error}</p>
      </CmsPageContainer>
    );
  }

  return (
    <CmsPageContainer>
      <AboutContentForm
        formData={formData}
        onFieldChange={handleFieldChange}
        onSave={handleSave}
        disabled={isSaving}
      />
    </CmsPageContainer>
  );
}
