import { CertificationForm } from "./CertificationForm";
import { useDialog } from "@/hooks/useDialog";
import { useFormFields } from "@/hooks/useFormFields";
import {
  emptyCertification,
  type Certification,
  type CertificationFormData,
} from "@/lib/data/certifications-data";

type AddCertificationViewProps = {
  initialData?: Certification;
  onSubmit: (formData: CertificationFormData) => void;
  onCancel: () => void;
};

export function AddCertificationView({
  initialData,
  onSubmit,
  onCancel,
}: AddCertificationViewProps) {
  const { formData, handleFieldChange } = useFormFields<CertificationFormData>(
    initialData ?? emptyCertification,
  );

  const { notify } = useDialog();

  const isEditing = Boolean(initialData);

  const handleSubmit = async () => {
    if (formData.expiryDate && formData.expiryDate < formData.issuedDate) {
      await notify({
        tone: "warning",
        title: "Invalid date range",
        description: "Expiration Date cannot be earlier than Issued Date.",
      });

      return;
    }

    onSubmit(formData);
  };

  return (
    <CertificationForm
      formData={formData}
      heading={isEditing ? "Edit Certification" : "Certification Information"}
      submitLabel={isEditing ? "Save Changes" : "Create Certification"}
      onFieldChange={handleFieldChange}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    />
  );
}
