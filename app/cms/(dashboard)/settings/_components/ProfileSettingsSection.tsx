"use client";

import { useEffect, useState } from "react";
import { User, Mail } from "lucide-react";
import { IconInputField } from "@/components/form/IconInputField";
import { Button } from "@/components/ui/Button";
import { SettingsSection } from "./SettingsSection";
import { useDialog } from "@/hooks/useDialog";
import { apiRequest } from "@/lib/api";
import type { AccountData } from "@/lib/data/settings-data";

export function ProfileSettingsSection() {
  const [profile, setProfile] = useState<AccountData>({
    name: "",
    email: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { confirm, notify } = useDialog();

  useEffect(() => {
    let isActive = true;

    async function fetchProfile() {
      try {
        const admin = await apiRequest<AccountData>("/api/admin");

        if (!isActive) return;

        setProfile({
          name: admin.name,
          email: admin.email,
        });
      } catch (error) {
        if (!isActive) return;

        await notify({
          tone: "danger",
          title: "Failed to load profile",
          description:
            error instanceof Error ? error.message : "Something went wrong.",
        });
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void fetchProfile();

    return () => {
      isActive = false;
    };
  }, [notify]);

  const handleSubmit = async () => {
    if (!profile.name.trim()) {
      await notify({
        tone: "warning",
        title: "Name required",
        description: "Please enter your name.",
      });
      return;
    }

    if (!profile.email.trim()) {
      await notify({
        tone: "warning",
        title: "Email required",
        description: "Please enter your email address.",
      });
      return;
    }

    const confirmed = await confirm({
      title: "Save profile changes?",
      description: `Your name will be set to "${profile.name}" and email to "${profile.email}".`,
      confirmLabel: "Update Profile",
    });

    if (!confirmed) return;

    setIsSaving(true);

    try {
      const updatedProfile = await apiRequest<AccountData>(
        "/api/admin/profile",
        {
          method: "PUT",
          body: {
            name: profile.name,
            email: profile.email,
          },
        },
      );

      setProfile({
        name: updatedProfile.name,
        email: updatedProfile.email,
      });

      window.dispatchEvent(
        new CustomEvent<AccountData>("admin-profile-updated", {
          detail: {
            name: updatedProfile.name,
            email: updatedProfile.email,
          },
        }),
      );

      await notify({
        tone: "success",
        title: "Profile updated",
        description: "Your profile information has been successfully saved.",
      });
    } catch (error) {
      await notify({
        tone: "danger",
        title: "Failed to update profile",
        description:
          error instanceof Error ? error.message : "Something went wrong.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SettingsSection
      icon={<User size={22} />}
      title="Profile Information"
      description="Update your account display name and login email address."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
        className="flex flex-col gap-5"
      >
        <IconInputField
          label="Name"
          type="text"
          autoComplete="name"
          icon={<User size={16} />}
          value={profile.name}
          onChange={(name) => setProfile((prev) => ({ ...prev, name }))}
          placeholder="Your Name"
          disabled={isLoading || isSaving}
          required
        />

        <IconInputField
          label="Email"
          type="email"
          autoComplete="email"
          icon={<Mail size={16} />}
          value={profile.email}
          onChange={(email) => setProfile((prev) => ({ ...prev, email }))}
          placeholder="your.email@example.com"
          disabled={isLoading || isSaving}
          required
        />

        <Button
          type="submit"
          variant="primary"
          disabled={isLoading || isSaving}
          className="w-full px-5! py-2.5! text-sm rounded-lg! hover:translate-y-0!"
        >
          <User size={16} />
          <span>
            {isLoading
              ? "Loading..."
              : isSaving
                ? "Updating..."
                : "Update Profile"}
          </span>
        </Button>
      </form>
    </SettingsSection>
  );
}
