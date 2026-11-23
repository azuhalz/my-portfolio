import { Download } from "lucide-react";
import type { MouseEvent } from "react";
import { Button } from "@/components/ui/Button";
import { NavbarLinks } from "./NavbarLinks";
import type { NavLink } from "@/lib/data/nav-links";

type NavbarMobileMenuProps = {
  isOpen: boolean;
  pathname: string;
  activeMenu: string;
  onLinkClick: (
    event: MouseEvent<HTMLAnchorElement>,
    link: NavLink,
    isMobile: boolean,
  ) => void;
  cvUrl: string;
};

export function NavbarMobileMenu({
  isOpen,
  pathname,
  activeMenu,
  onLinkClick,
  cvUrl,
}: NavbarMobileMenuProps) {
  if (!isOpen) return null;

  return (
    <div className="lg:hidden px-6 pb-4 pt-2 flex flex-col gap-2 bg-background border-t border-border">
      <NavbarLinks
        pathname={pathname}
        activeMenu={activeMenu}
        variant="mobile"
        onLinkClick={onLinkClick}
      />

      {cvUrl && (
        <div className="mt-2">
          <Button
            href={cvUrl}
            variant="outline"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full"
          >
            <span>Download CV</span>
            <Download className="h-5 w-5" />
          </Button>
        </div>
      )}
    </div>
  );
}
