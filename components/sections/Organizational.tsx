"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "../ui/Card";
import { UsersRound } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import {
  organizationsData,
  type Organization,
} from "@/lib/data/organizational-data";
import { formatExperiencePeriod } from "@/lib/utils/format-experience-period";
import { apiRequest } from "@/lib/api";

type OrganizationApiResponse = {
  id: number;
  title: string;
  organization: string;
  start_date: string;
  end_date: string | null;
  points: string[];
};

function mapOrganizationResponse(data: OrganizationApiResponse): Organization {
  const startDate = data.start_date.slice(0, 7);
  const endDate = data.end_date?.slice(0, 7) ?? "";

  return {
    id: data.id,
    role: data.title,
    organization: data.organization,
    period: formatExperiencePeriod(startDate, endDate),
    startDate,
    endDate,
    points: data.points ?? [],
  };
}

export default function Organizational() {
  const { ref, isVisible } = useInView();
  const [organizations, setOrganizations] =
    useState<Organization[]>(organizationsData);

  useEffect(() => {
    let isActive = true;

    apiRequest<OrganizationApiResponse[]>("/api/experiences?type=organization")
      .then((data) => {
        if (!isActive) return;

        setOrganizations(data.map(mapOrganizationResponse));
      })
      .catch((error) => {
        console.error("Failed to load organizational experiences:", error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section
      id="organizational"
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-52"
      }`}
    >
      <Card className="p-6 mt-2">
        <SectionHeading
          title="Organizational Experience"
          icon={<UsersRound size={24} />}
        />

        <div className="relative pt-2">
          <div className="absolute left-5 top-4 bottom-42 md:bottom-24 w-px bg-border" />

          <div className="space-y-3 pl-10">
            {organizations.map((organization) => (
              <div
                key={
                  organization.id ??
                  `${organization.role}-${organization.organization}`
                }
                className="relative"
              >
                <div className="absolute -left-7 top-1.5 w-4 h-4 rounded-full bg-primary border-2 border-background" />

                <div className="flex flex-col sm:flex-row justify-between">
                  <h2 className="text-white font-semibold">
                    {organization.role}
                  </h2>

                  <p className="text-text-secondary text-sm">
                    {organization.period}
                  </p>
                </div>

                <p className="text-primary mb-1">{organization.organization}</p>

                <ul className="list-disc space-y-1 pl-4">
                  {organization.points.map((point) => (
                    <li key={point} className="text-text-secondary text-md">
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </section>
  );
}
