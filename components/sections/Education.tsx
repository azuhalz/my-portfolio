"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GraduationCap } from "lucide-react";
import { Card } from "../ui/Card";
import { useInView } from "@/hooks/useInView";

import {
  educationsData,
  type Education,
  EDUCATION_ONGOING,
} from "@/lib/data/education-data";

import {
  formatEducationDegree,
  formatEducationGpa,
  formatEducationPeriod,
} from "@/lib/utils/format-education";

import { apiRequest } from "@/lib/api";

type EducationApiResponse = {
  id: number;
  institution: string;
  level: string;
  field_of_study: string;
  start_year: number;
  end_year: number | null;
  is_current: boolean;
  gpa: string | null;
};

function mapEducationResponse(data: EducationApiResponse): Education {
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

export default function Education() {
  const { ref, isVisible } = useInView();

  const [educations, setEducations] = useState<Education[]>(educationsData);

  useEffect(() => {
    let isActive = true;

    apiRequest<EducationApiResponse[]>("/api/educations")
      .then((data) => {
        if (!isActive) return;

        setEducations(data.map(mapEducationResponse));
      })
      .catch((error) => {
        console.error("Failed to load educations:", error);
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section
      id="education"
      ref={ref}
      className={`transition-all duration-2000 ease-out ${
        isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-52"
      }`}
    >
      <Card className="p-6 mt-2">
        <SectionHeading title="Education" icon={<GraduationCap size={24} />} />

        <div className="space-y-2 pt-2">
          {educations.map((edu) => (
            <Card
              key={edu.id ?? `${edu.institution}-${edu.startYear}`}
              className="px-6 py-4 hover:border-primary"
            >
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                <h2 className="text-white font-semibold">{edu.institution}</h2>

                <p className="text-text-secondary text-sm shrink-0">
                  {formatEducationPeriod(edu)}
                </p>
              </div>

              <p className="text-primary text-md">
                {formatEducationDegree(edu)}
              </p>

              {edu.gpa && (
                <p className="text-text-secondary text-sm mt-1">
                  {formatEducationGpa(edu.gpa)}
                </p>
              )}
            </Card>
          ))}
        </div>
      </Card>
    </section>
  );
}
