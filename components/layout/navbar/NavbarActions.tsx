import { Button } from "@/components/ui/Button";
import { Download, Menu, X } from "lucide-react";

interface NavbarActionsProps {
  isMenuOpen: boolean;
  onMenuToggle: () => void;
  cvUrl: string;
}

export function NavbarActions({
  isMenuOpen,
  onMenuToggle,
  cvUrl,
}: NavbarActionsProps) {
  return (
    <div className="flex items-center gap-3">
      {cvUrl && (
        <div className="hidden lg:block">
          <Button
            href={cvUrl}
            variant="outline"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Download CV</span>
            <Download className="h-5 w-5" />
          </Button>
        </div>
      )}

      <button
        className="lg:hidden text-white p-2"
        onClick={onMenuToggle}
        aria-label="Toggle menu"
      >
        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>
    </div>
  );
}
