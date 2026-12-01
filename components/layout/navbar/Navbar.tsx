"use client";

import { useEffect, useState } from "react";
import { NavbarLogo } from "./NavbarLogo";
import { NavbarLinks } from "./NavbarLinks";
import { NavbarActions } from "./NavbarActions";
import { NavbarMobileMenu } from "./NavbarMobileMenu";
import { useNavbarLogic } from "@/hooks/useNavbarLogic";
import { apiRequest } from "@/lib/api";

type ContactApiResponse = {
  cv_file_name: string | null;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export function Navbar() {
  const {
    pathname,
    activeMenu,
    isMenuOpen,
    handleNavLinkClick,
    handleMenuToggle,
  } = useNavbarLogic();

  const [cvUrl, setCvUrl] = useState("");

  useEffect(() => {
    let isMounted = true;

    apiRequest<ContactApiResponse>("/api/contact")
      .then((data) => {
        if (!isMounted) return;

        if (data.cv_file_name) {
          setCvUrl(`${API_BASE_URL}/api/contact/cv`);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch CV information:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <nav className="sticky top-0 z-10 bg-background">
      <div className="mx-auto px-6 pt-4 flex items-center justify-between">
        <NavbarLogo />

        <div className="hidden lg:flex gap-2 items-center border border-primary rounded-4xl py-1.5 px-6">
          <NavbarLinks
            pathname={pathname}
            activeMenu={activeMenu}
            onLinkClick={handleNavLinkClick}
          />
        </div>

        <NavbarActions
          isMenuOpen={isMenuOpen}
          onMenuToggle={handleMenuToggle}
          cvUrl={cvUrl}
        />
      </div>

      <NavbarMobileMenu
        isOpen={isMenuOpen}
        pathname={pathname}
        activeMenu={activeMenu}
        onLinkClick={handleNavLinkClick}
        cvUrl={cvUrl}
      />
    </nav>
  );
}
