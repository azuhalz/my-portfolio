"use client";

import { useEffect, useState } from "react";
import { CmsPageContainer } from "@/app/cms/(dashboard)/_components/CmsPageContainer";
import { AddCertificationView } from "./AddCertificationView";
import { CertificationList } from "./CertificationList";
import { useDialog } from "@/hooks/useDialog";
import {
  type Certification,
  type CertificationFormData,
} from "@/lib/data/certifications-data";
import { moveItem } from "@/lib/utils/array";
import { apiRequest, ApiError } from "@/lib/api";

type CertificationAPI = {
  id: number;
  name: string;
  issuer: string;
  issued_date: string;
  expiry_date: string | null;
  credential_url: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

function mapCertification(data: CertificationAPI): Certification {
  return {
    id: data.id,
    name: data.name,
    issuer: data.issuer,
    issuedDate: data.issued_date.slice(0, 7),
    expiryDate: data.expiry_date?.slice(0, 7) ?? "",
    credentialUrl: data.credential_url,
  };
}

function mapCertificationPayload(
  formData: CertificationFormData,
  sortOrder = 0,
) {
  return {
    name: formData.name.trim(),
    issuer: formData.issuer.trim(),
    issued_date: `${formData.issuedDate}-01T00:00:00Z`,
    expiry_date: formData.expiryDate
      ? `${formData.expiryDate}-01T00:00:00Z`
      : null,
    credential_url: formData.credentialUrl.trim(),
    sort_order: sortOrder,
  };
}

export function CertificationsCmsPage() {
  const {
    confirmAdd,
    notifyAdded,
    confirmDelete,
    confirmSave,
    notifySaved,
    notify,
  } = useDialog();

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingCertification, setEditingCertification] =
    useState<CertificationAPI | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const isFormOpen = isAdding || editingCertification !== null;

  useEffect(() => {
    async function loadCertifications() {
      try {
        const data = await apiRequest<CertificationAPI[]>(
          "/api/certifications",
        );

        setCertifications((data ?? []).map(mapCertification));
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load certifications. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadCertifications();
  }, []);

  const handleCreate = async (formData: CertificationFormData) => {
    const confirmed = await confirmAdd("certification", formData.name);

    if (!confirmed) return;

    setFormError("");

    try {
      const createdCertification = await apiRequest<CertificationAPI>(
        "/api/certifications",
        {
          method: "POST",
          body: mapCertificationPayload(formData),
        },
      );

      setCertifications((prev) => [
        mapCertification(createdCertification),
        ...prev,
      ]);

      setIsAdding(false);
      await notifyAdded("certification");
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : "Unable to create certification. Please try again.",
      );
    }
  };

  const handleEdit = async (certification: Certification) => {
    if (!certification.id) return;

    setFormError("");

    try {
      const data = await apiRequest<CertificationAPI>(
        `/api/certifications/${certification.id}`,
      );

      setEditingCertification(data);
      setIsAdding(false);
    } catch (err) {
      await notify({
        tone: "danger",
        title: "Unable to load certification",
        description:
          err instanceof ApiError ? err.message : "Please try again.",
      });
    }
  };

  const handleUpdate = async (
    currentCertification: CertificationAPI,
    formData: CertificationFormData,
  ) => {
    const confirmed = await confirmSave("certification");

    if (!confirmed) return;

    setFormError("");

    try {
      const updatedCertification = await apiRequest<CertificationAPI>(
        `/api/certifications/${currentCertification.id}`,
        {
          method: "PUT",
          body: mapCertificationPayload(
            formData,
            currentCertification.sort_order,
          ),
        },
      );

      setCertifications((prev) =>
        prev.map((certification) =>
          certification.id === updatedCertification.id
            ? mapCertification(updatedCertification)
            : certification,
        ),
      );

      setEditingCertification(null);
      await notifySaved("certification");
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : "Unable to update certification. Please try again.",
      );
    }
  };

  const handleDelete = async (certification: Certification) => {
    if (!certification.id) return;

    const confirmed = await confirmDelete("certification", certification.name);

    if (!confirmed) return;

    try {
      await apiRequest(`/api/certifications/${certification.id}`, {
        method: "DELETE",
      });

      setCertifications((prev) =>
        prev.filter((item) => item.id !== certification.id),
      );

      await notify({
        tone: "success",
        title: "Certification deleted",
        description: `"${certification.name}" has been permanently deleted.`,
      });
    } catch (err) {
      await notify({
        tone: "danger",
        title: "Delete failed",
        description:
          err instanceof ApiError
            ? err.message
            : "Unable to delete certification. Please try again.",
      });
    }
  };

  const handleReorder = async (from: number, to: number) => {
    const previousCertifications = certifications;
    const reorderedCertifications = moveItem(certifications, from, to);

    const ids = reorderedCertifications.map(
      (certification) => certification.id,
    );

    if (ids.some((id) => id === undefined)) return;

    setCertifications(reorderedCertifications);

    try {
      await apiRequest("/api/certifications/reorder", {
        method: "PUT",
        body: { ids },
      });
    } catch (err) {
      setCertifications(previousCertifications);

      await notify({
        tone: "danger",
        title: "Reorder failed",
        description:
          err instanceof ApiError
            ? err.message
            : "Unable to save certification order. Please try again.",
      });
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingCertification(null);
    setFormError("");
  };

  if (loading) {
    return (
      <CmsPageContainer size="list">
        <p className="text-sm text-text-secondary">Loading certifications...</p>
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

          <AddCertificationView
            key={editingCertification?.id ?? "new-certification"}
            initialData={
              editingCertification
                ? mapCertification(editingCertification)
                : undefined
            }
            onSubmit={(formData) => {
              if (editingCertification) {
                return handleUpdate(editingCertification, formData);
              }

              return handleCreate(formData);
            }}
            onCancel={handleCancel}
          />
        </>
      ) : (
        <CertificationList
          certifications={certifications}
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
