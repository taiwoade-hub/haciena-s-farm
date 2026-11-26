import { Check, Image as ImageIcon, Upload } from "lucide-react";
import React, { useRef, useState } from "react";
import { toast } from "sonner";

export type ImagePreset = {
  label: string;
  url: string;
};

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3MB

type AdminImageDropzoneProps = {
  label: string;
  value: string;
  onChange: (nextImage: string) => void;
  presets?: ImagePreset[];
  hint?: string;
};

export default function AdminImageDropzone({
  label,
  value,
  onChange,
  presets = [],
  hint = "PNG, JPG, or WebP up to 3MB",
}: AdminImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      toast.error("Please upload a valid PNG, JPG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image is too large. Please choose a file under 3MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
        toast.success("Image ready");
      }
    };
    reader.onerror = () => {
      toast.error("Could not read image file.");
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  return (
    <div className="admin-dropzone-field">
      <label className="admin-dropzone-label">{label}</label>

      <div
        className={`admin-dropzone ${isDragging ? "is-dragging" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label={`Upload ${label}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          style={{ display: "none" }}
          onChange={(e) => {
            processFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        <div className="admin-dropzone-preview">
          {value ? (
            <img src={value} alt="Selected preview" />
          ) : (
            <span className="admin-dropzone-placeholder">
              <ImageIcon size={20} />
            </span>
          )}
        </div>

        <div className="admin-dropzone-copy">
          <div className="admin-dropzone-cta">
            <Upload size={14} />
            <span>
              {isDragging ? "Drop image to upload" : "Drag & drop image here, or click to browse"}
            </span>
          </div>
          <small>{hint}</small>
        </div>
      </div>

      {presets.length > 0 && (
        <div className="admin-preset-strip" aria-label="Farm photo presets">
          {presets.map((img) => {
            const isSelected = value === img.url;
            return (
              <button
                type="button"
                key={img.url}
                className={`admin-preset-thumb ${isSelected ? "selected" : ""}`}
                onClick={() => onChange(img.url)}
              >
                <div className="admin-preset-img-wrap">
                  <img src={img.url} alt={img.label} />
                  {isSelected && (
                    <span className="admin-preset-check">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <span>{img.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
