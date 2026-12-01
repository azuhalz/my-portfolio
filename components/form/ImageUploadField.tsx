"use client";

import React, { useRef, useId, useEffect } from "react";
import { Upload, Trash2, Image as ImageIcon } from "lucide-react";

export type ImageUploadFieldProps = {
  label?: string;
  imageUrl: string;
  fileName?: string;
  onChange: (url: string, fileName?: string, file?: File | null) => void;
  className?: string;
  accept?: string;
  disabled?: boolean;
  required?: boolean;
};

export function ImageUploadField({
  label = "Image",
  imageUrl,
  fileName = "profile-image.png",
  onChange,
  className = "",
  accept = "image/png, image/jpeg, image/webp",
  disabled = false,
  required = false,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const inputId = useId();

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleOpenFileDialog = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const temporaryUrl = URL.createObjectURL(file);
    previewUrlRef.current = temporaryUrl;

    onChange(temporaryUrl, file.name, file);
  };

  const handleRemoveImage = () => {
    if (disabled) return;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    onChange("", "", null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <span className="text-sm font-medium text-text-secondary">
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </span>
      )}

      <div className="flex items-center gap-4">
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-8 w-8 text-text-secondary/50" />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div>
            <p className="max-w-56 truncate text-sm font-medium text-text-primary">
              {imageUrl ? fileName : "No image selected"}
            </p>

            <p className="text-xs text-text-secondary">
              Recommended: PNG, JPG, or WebP (Max size: 5MB)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id={inputId}
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={disabled}
              className="hidden"
              aria-label={label}
            />

            <button
              type="button"
              onClick={handleOpenFileDialog}
              disabled={disabled}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-primary/60 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload size={14} />
              <span>Change Image</span>
            </button>

            {imageUrl && (
              <button
                type="button"
                onClick={handleRemoveImage}
                disabled={disabled}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
