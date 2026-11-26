"use client";

import { Card } from "@/components/ui/Card";
import { SaveChangesButton } from "@/components/form/SaveChangesButton";
import { TextInputField } from "@/components/form/TextInputField";
import { ImageUploadField } from "@/components/form/ImageUploadField";
import type { HeroCmsFormData } from "@/lib/data/hero-data";

type HeroContentFormProps = {
  formData: HeroCmsFormData;
  imageUrl: string;
  onFieldChange: (field: keyof HeroCmsFormData, value: string) => void;
  onImageChange: (url: string, fileName?: string, file?: File | null) => void;
  onSave: () => void;
  isSaving: boolean;
};

type HeroTextFieldConfig = {
  key: keyof Pick<
    HeroCmsFormData,
    "greeting" | "name" | "headline" | "workButton" | "contactButton"
  >;
  label: string;
  placeholder: string;
};

const HERO_TEXT_FIELDS: readonly HeroTextFieldConfig[] = [
  {
    key: "greeting",
    label: "Greeting Text",
    placeholder: "Hi, I'm",
  },
  {
    key: "name",
    label: "Display Name",
    placeholder: "Zuhal",
  },
  {
    key: "headline",
    label: "Role / Headline",
    placeholder: "Computer Science Graduate & Developer",
  },
  {
    key: "workButton",
    label: "Work Button Text",
    placeholder: "View My Work",
  },
  {
    key: "contactButton",
    label: "Contact Button Text",
    placeholder: "Contact Me",
  },
];

export function HeroContentForm({
  formData,
  imageUrl,
  onFieldChange,
  onImageChange,
  onSave,
  isSaving,
}: HeroContentFormProps) {
  return (
    <Card className="flex flex-col gap-6 bg-card/60 p-6 md:p-8">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex flex-col gap-4">
          {HERO_TEXT_FIELDS.map((field) => (
            <TextInputField
              key={field.key}
              label={field.label}
              value={formData[field.key]}
              onChange={(value) => onFieldChange(field.key, value)}
              placeholder={field.placeholder}
              disabled={isSaving}
              required
            />
          ))}
        </div>

        <div className="flex flex-col gap-5">
          <TextInputField
            label="Email"
            value={formData.email}
            onChange={(value) => onFieldChange("email", value)}
            placeholder="your@email.com"
            disabled={isSaving}
            required
          />

          <TextInputField
            label="LinkedIn URL"
            value={formData.linkedinUrl}
            onChange={(value) => onFieldChange("linkedinUrl", value)}
            placeholder="https://linkedin.com/in/username"
            disabled={isSaving}
            required
          />

          <TextInputField
            label="GitHub URL"
            value={formData.githubUrl}
            onChange={(value) => onFieldChange("githubUrl", value)}
            placeholder="https://github.com/username"
            disabled={isSaving}
            required
          />

          <ImageUploadField
            label="Hero Image"
            imageUrl={imageUrl}
            fileName={formData.profileImageName}
            onChange={onImageChange}
            disabled={isSaving}
            required
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-border/60 pt-4">
        <SaveChangesButton onClick={onSave} className="w-full sm:w-auto" />
      </div>
    </Card>
  );
}
