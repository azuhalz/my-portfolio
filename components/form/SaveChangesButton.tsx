import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";

type SaveChangesButtonProps = {
  onClick: () => void;
  className?: string;
  disabled?: boolean;
};

export function SaveChangesButton({
  onClick,
  className = "",
  disabled = false,
}: SaveChangesButtonProps) {
  return (
    <Button
      type="button"
      onClick={onClick}
      variant="primary"
      disabled={disabled}
      className={`px-6 py-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${className}`}
    >
      <Save size={18} />
      <span>Save Changes</span>
    </Button>
  );
}
