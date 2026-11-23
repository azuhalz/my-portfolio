"use client";

import { useCallback, useEffect, useState } from "react";
import { CmsPageContainer } from "@/app/cms/(dashboard)/_components/CmsPageContainer";
import { HeroContentForm } from "./HeroContentForm";
import { useDialog } from "@/hooks/useDialog";
import { apiRequest } from "@/lib/api";
import { initialHeroCmsData, type HeroCmsFormData } from "@/lib/data/hero-data";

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
  updated_at: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function getImageUrl(url: string) {
  if (!url) return "";

  if (/^(https?:|blob:|data:)/.test(url)) {
    return url;
  }

  if (url.startsWith("/api/") && API_BASE_URL) {
    return `${API_BASE_URL}${url}`;
  }

  return url;
}

function mapHeroResponse(hero: HeroApiResponse): HeroCmsFormData {
  return {
    greeting: hero.greeting,
    name: hero.name,
    headline: hero.headline,
    workButton: hero.work_button,
    contactButton: hero.contact_button,
    email: hero.email,
    linkedinUrl: hero.linkedin_url,
    githubUrl: hero.github_url,
    profileImageUrl: hero.profile_image_url,
    profileImageName:
      hero.profile_image_url === "/api/hero/image"
        ? "Current hero image"
        : hero.profile_image_url.split("/").pop() || "Hero image",
  };
}

export function HeroCmsPage() {
  const { confirmSave, notifySaved, notify } = useDialog();

  const [formData, setFormData] = useState<HeroCmsFormData>(initialHeroCmsData);

  const [imagePreviewUrl, setImagePreviewUrl] = useState(
    getImageUrl(initialHeroCmsData.profileImageUrl),
  );

  const [pendingImage, setPendingImage] = useState<File | null>(null);
  const [shouldDeleteImage, setShouldDeleteImage] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadHero = useCallback(async () => {
    const hero = await apiRequest<HeroApiResponse>("/api/hero");

    const mappedHero = mapHeroResponse(hero);

    setFormData(mappedHero);
    setImagePreviewUrl(getImageUrl(mappedHero.profileImageUrl));
  }, []);

  useEffect(() => {
    let isActive = true;

    async function fetchHero() {
      try {
        const hero = await apiRequest<HeroApiResponse>("/api/hero");

        if (!isActive) return;

        const mappedHero = mapHeroResponse(hero);

        setFormData(mappedHero);
        setImagePreviewUrl(getImageUrl(mappedHero.profileImageUrl));
      } catch (error) {
        if (!isActive) return;

        await notify({
          tone: "danger",
          title: "Failed to load Hero",
          description:
            error instanceof Error ? error.message : "Something went wrong.",
        });
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void fetchHero();

    return () => {
      isActive = false;
    };
  }, [notify]);

  const handleFieldChange = (field: keyof HeroCmsFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageChange = (
    url: string,
    fileName?: string,
    file?: File | null,
  ) => {
    setImagePreviewUrl(url);

    if (file) {
      setPendingImage(file);
      setShouldDeleteImage(false);

      setFormData((prev) => ({
        ...prev,
        profileImageName: fileName || file.name,
      }));

      return;
    }

    if (!url) {
      setPendingImage(null);
      setShouldDeleteImage(true);

      setFormData((prev) => ({
        ...prev,
        profileImageName: "",
      }));
    }
  };

  const handleSave = async () => {
    if (isSaving) return;

    if (!(await confirmSave("Hero section"))) return;

    setIsSaving(true);

    try {
      // Jika gambar sebelumnya berasal dari upload API,
      // gunakan URL fallback yang disimpan di database.
      const fallbackImageUrl =
        formData.profileImageUrl === "/api/hero/image"
          ? initialHeroCmsData.profileImageUrl
          : formData.profileImageUrl;

      await apiRequest<HeroApiResponse>("/api/hero", {
        method: "PUT",
        body: {
          greeting: formData.greeting,
          name: formData.name,
          headline: formData.headline,
          work_button: formData.workButton,
          contact_button: formData.contactButton,
          profile_image_url: fallbackImageUrl,
          email: formData.email,
          linkedin_url: formData.linkedinUrl,
          github_url: formData.githubUrl,
        },
      });

      if (pendingImage) {
        const form = new FormData();
        form.append("image", pendingImage);

        await apiRequest<HeroApiResponse>("/api/hero/image", {
          method: "POST",
          body: form,
        });
      } else if (shouldDeleteImage) {
        await apiRequest<void>("/api/hero/image", {
          method: "DELETE",
        });
      }

      await loadHero();

      setPendingImage(null);
      setShouldDeleteImage(false);

      await notifySaved("Hero section");
    } catch (error) {
      await notify({
        tone: "danger",
        title: "Failed to save Hero",
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <CmsPageContainer>
      {isLoading ? (
        <p className="py-10 text-center text-sm text-text-secondary">
          Loading Hero content...
        </p>
      ) : (
        <HeroContentForm
          formData={formData}
          imageUrl={imagePreviewUrl}
          onFieldChange={handleFieldChange}
          onImageChange={handleImageChange}
          onSave={handleSave}
          isSaving={isSaving}
        />
      )}
    </CmsPageContainer>
  );
}
