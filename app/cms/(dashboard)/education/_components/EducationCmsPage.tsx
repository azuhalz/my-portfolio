"use client";

import { useEffect, useState } from "react";
import { CmsPageContainer } from "@/app/cms/(dashboard)/_components/CmsPageContainer";
import { AddEducationView } from "./AddEducationView";
import { EducationList } from "./EducationList";
import { useDialog } from "@/hooks/useDialog";
import { EDUCATION_ONGOING, type Education } from "@/lib/data/education-data";
import { moveItem } from "@/lib/utils/array";
import { apiRequest, ApiError } from "@/lib/api";

type EducationAPI = {
  id: number;
  institution: string;
  level: string;
  field_of_study: string;
  start_year: number;
  end_year: number | null;
  is_current: boolean;
  gpa: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

function mapEducation(data: EducationAPI): Education {
  return {
    id: data.id,
    institution: data.institution,
    level: data.level,
    fieldOfStudy: data.field_of_study,
    startYear: String(data.start_year),
    endYear: data.is_current ? EDUCATION_ONGOING : String(data.end_year ?? ""),
    gpa: data.gpa ?? "",
  };
}

function mapEducationPayload(formData: Education, sortOrder = 0) {
  const isCurrent = formData.endYear === EDUCATION_ONGOING;

  return {
    institution: formData.institution.trim(),
    level: formData.level.trim(),
    field_of_study: formData.fieldOfStudy.trim(),
    start_year: Number(formData.startYear),
    end_year: isCurrent ? null : Number(formData.endYear),
    is_current: isCurrent,
    gpa: formData.gpa.trim() || null,
    sort_order: sortOrder,
  };
}

export function EducationCmsPage() {
  const {
    confirmAdd,
    notifyAdded,
    confirmDelete,
    confirmSave,
    notifySaved,
    notify,
  } = useDialog();

  const [educations, setEducations] = useState<Education[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingEducation, setEditingEducation] = useState<EducationAPI | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const isFormOpen = isAdding || editingEducation !== null;

  useEffect(() => {
    async function loadEducations() {
      try {
        const data = await apiRequest<EducationAPI[]>("/api/educations");

        setEducations((data ?? []).map(mapEducation));
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load education data. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadEducations();
  }, []);

  const handleCreate = async (formData: Education) => {
    const confirmed = await confirmAdd("education", formData.institution);

    if (!confirmed) return;

    setFormError("");

    try {
      const createdEducation = await apiRequest<EducationAPI>(
        "/api/educations",
        {
          method: "POST",
          body: mapEducationPayload(formData),
        },
      );

      setEducations((prev) => [...prev, mapEducation(createdEducation)]);

      setIsAdding(false);
      await notifyAdded("education");
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : "Unable to create education. Please try again.",
      );
    }
  };

  const handleEdit = async (education: Education) => {
    if (!education.id) return;

    setFormError("");

    try {
      const data = await apiRequest<EducationAPI>(
        `/api/educations/${education.id}`,
      );

      setEditingEducation(data);
      setIsAdding(false);
    } catch (err) {
      await notify({
        tone: "danger",
        title: "Unable to load education",
        description:
          err instanceof ApiError ? err.message : "Please try again.",
      });
    }
  };

  const handleUpdate = async (
    currentEducation: EducationAPI,
    formData: Education,
  ) => {
    const confirmed = await confirmSave("education");

    if (!confirmed) return;

    setFormError("");

    try {
      const updatedEducation = await apiRequest<EducationAPI>(
        `/api/educations/${currentEducation.id}`,
        {
          method: "PUT",
          body: mapEducationPayload(formData, currentEducation.sort_order),
        },
      );

      setEducations((prev) =>
        prev.map((education) =>
          education.id === updatedEducation.id
            ? mapEducation(updatedEducation)
            : education,
        ),
      );

      setEditingEducation(null);
      await notifySaved("education");
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : "Unable to update education. Please try again.",
      );
    }
  };

  const handleDelete = async (education: Education) => {
    if (!education.id) return;

    const confirmed = await confirmDelete("education", education.institution);

    if (!confirmed) return;

    try {
      await apiRequest(`/api/educations/${education.id}`, {
        method: "DELETE",
      });

      setEducations((prev) => prev.filter((item) => item.id !== education.id));

      await notify({
        tone: "success",
        title: "Education deleted",
        description: `"${education.institution}" has been permanently deleted.`,
      });
    } catch (err) {
      await notify({
        tone: "danger",
        title: "Delete failed",
        description:
          err instanceof ApiError
            ? err.message
            : "Unable to delete education. Please try again.",
      });
    }
  };

  const handleReorder = async (from: number, to: number) => {
    const previousEducations = educations;
    const reorderedEducations = moveItem(educations, from, to);

    const ids = reorderedEducations.map((education) => education.id);

    if (ids.some((id) => id === undefined)) return;

    setEducations(reorderedEducations);

    try {
      await apiRequest("/api/educations/reorder", {
        method: "PUT",
        body: { ids },
      });
    } catch (err) {
      setEducations(previousEducations);

      await notify({
        tone: "danger",
        title: "Reorder failed",
        description:
          err instanceof ApiError
            ? err.message
            : "Unable to save education order. Please try again.",
      });
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingEducation(null);
    setFormError("");
  };

  if (loading) {
    return (
      <CmsPageContainer size="list">
        <p className="text-sm text-text-secondary">Loading education...</p>
      </CmsPageContainer>
    );
  }

  if (error) {
    return (
      <CmsPageContainer size="list">
        <p className="text-sm text-red-400">{error}</p>
      </CmsPageContainer>
    );
  }

  return (
    <CmsPageContainer size={isFormOpen ? "form" : "list"}>
      {isFormOpen ? (
        <>
          {formError && (
            <p className="mb-4 text-sm text-red-400">{formError}</p>
          )}

          <AddEducationView
            key={editingEducation?.id ?? "new-education"}
            initialData={
              editingEducation ? mapEducation(editingEducation) : undefined
            }
            onSubmit={(formData) => {
              if (editingEducation) {
                return handleUpdate(editingEducation, formData);
              }

              return handleCreate(formData);
            }}
            onCancel={handleCancel}
          />
        </>
      ) : (
        <EducationList
          educations={educations}
          onAdd={() => {
            setFormError("");
            setIsAdding(true);
          }}
          onReorder={handleReorder}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </CmsPageContainer>
  );
}
