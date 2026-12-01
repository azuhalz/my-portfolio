"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { Dropdown } from "@/components/ui/Dropdown";
import { apiRequest } from "@/lib/api";
import type { AccountData } from "@/lib/data/settings-data";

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

export function ProfileMenu() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<AccountData | null>(null);
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function fetchProfileData() {
      const [adminResult, heroResult] = await Promise.allSettled([
        apiRequest<AccountData>("/api/admin"),
        apiRequest<{ profile_image_url?: string }>("/api/hero"),
      ]);

      if (!isActive) return;

      if (adminResult.status === "fulfilled") {
        setAccount({
          name: adminResult.value.name,
          email: adminResult.value.email,
        });
      }

      if (heroResult.status === "fulfilled" && heroResult.value.profile_image_url) {
        setProfileImage(getImageUrl(heroResult.value.profile_image_url));
      }
    }

    void fetchProfileData();

    const handleProfileUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<AccountData>;
      if (customEvent.detail) {
        setAccount(customEvent.detail);
      }
    };

    window.addEventListener("admin-profile-updated", handleProfileUpdated);

    return () => {
      isActive = false;
      window.removeEventListener("admin-profile-updated", handleProfileUpdated);
    };
  }, []);

  async function handleLogout() {
    if (loading) return;

    setLoading(true);

    try {
      await apiRequest<{ message: string }>("/api/auth/logout", {
        method: "POST",
      });

      router.replace("/cms/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLoading(false);
    }
  }

  return (
    <Dropdown
      panelClassName="w-56"
      trigger={({ isOpen, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-label="Open account menu"
          aria-expanded={isOpen}
          aria-haspopup="menu"
          className="flex items-center gap-4 rounded-lg text-left"
        >
          {profileImage ? (
            <Image
              src={profileImage}
              alt={account?.name ?? "Admin"}
              width={46}
              height={46}
              unoptimized
              className="size-11 rounded-full border border-primary/60 object-cover"
            />
          ) : (
            <div className="flex size-11 items-center justify-center rounded-full border border-primary/60 bg-primary/15 text-sm font-semibold text-primary">
              {(account?.name ?? "A").charAt(0).toUpperCase()}
            </div>
          )}
          <div className="leading-5">
            <p className="text-sm font-medium">{account?.name ?? "Admin"}</p>
            <p className="text-xs text-text-secondary">
              {account?.email ?? "..."}
            </p>
          </div>
          <ChevronDown
            size={18}
            className={`transition-transform ${
              isOpen ? "rotate-180 text-primary" : "text-text-secondary"
            }`}
          />
        </button>
      )}
    >
      {({ close }) => (
        <div role="menu" className="p-2">
          <button
            type="button"
            role="menuitem"
            disabled={loading}
            onClick={() => {
              close();
              handleLogout();
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
          >
            <LogOut size={18} />
            <span>{loading ? "Logging out..." : "Logout"}</span>
          </button>
        </div>
      )}
    </Dropdown>
  );
}
