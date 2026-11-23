"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { apiRequest } from "@/lib/api";
import {
  certificationsData,
  type Certification,
} from "@/lib/data/certifications-data";
import CertificationCarousel from "./CertificationCarousel";

type CertificationApiResponse = {
  id: number;
  name: string;
  issuer: string;
  issued_date: string;
  expiry_date: string | null;
  credential_url: string;
};

function mapCertificationResponse(
  data: CertificationApiResponse,
): Certification {
  return {
    id: data.id,
    name: data.name,
    issuer: data.issuer,
    issuedDate: data.issued_date.slice(0, 7),
    expiryDate: data.expiry_date?.slice(0, 7) ?? "",
    credentialUrl: data.credential_url,
  };
}

export default function Certifications() {
  const { ref, isVisible } = useInView();

  const [certifications, setCertifications] =
    useState<Certification[]>(certificationsData);

  useEffect(() => {
    let isActive = true;

    apiRequest<CertificationApiResponse[]>("/api/certifications")
      .then((data) => {
        if (!isActive) return;

        setCertifications(data.map(mapCertificationResponse));
      })
      .catch((error) => {
        console.error("Failed to load certifications:", error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section
      id="certifications"
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-52"
      }`}
    >
      <CertificationCarousel certifications={certifications} />
    </section>
  );
}
