import { EducationForm } from "./EducationForm";
import { useDialog } from "@/hooks/useDialog";
import { useFormFields } from "@/hooks/useFormFields";
import {
  EDUCATION_ONGOING,
  emptyEducation,
  type Education,
} from "@/lib/data/education-data";

type AddEducationViewProps = {
  initialData?: Education;
  onSubmit: (formData: Education) => void;
  onCancel: () => void;
};

export function AddEducationView({
  initialData,
  onSubmit,
  onCancel,
}: AddEducationViewProps) {
  const { formData, handleFieldChange } = useFormFields<Education>(
    initialData ?? emptyEducation,
  );

  const { notify } = useDialog();
  const isEditing = Boolean(initialData);

  const handleSubmit = async () => {
    if (
      formData.endYear !== EDUCATION_ONGOING &&
      Number(formData.endYear) < Number(formData.startYear)
    ) {
      await notify({
        tone: "warning",
        title: "Invalid year range",
        description: "End Year cannot be earlier than Start Year.",
      });
      return;
    }

    onSubmit(formData);
  };

  return (
    <EducationForm
      formData={formData}
      heading={isEditing ? "Edit Education" : "Add New Education"}
      submitLabel={isEditing ? "Save Changes" : "Save Education"}
      onFieldChange={handleFieldChange}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    />
  );
}
