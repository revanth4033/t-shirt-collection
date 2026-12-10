"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";

import { IMAGE_ACCEPT, imageUrl, newImagePath, validateImageFile } from "@/lib/storage/images";
import { uploadImage, UploadError } from "@/lib/storage/upload";

import { buttonClass } from "./ui";

interface ImageFieldProps {
  label: string;
  hint?: string;
  value: string | null;
  onChange: (path: string | null) => void;
  /** Storage folder, e.g. products/<id>. */
  folder: string;
  /** File name prefix, e.g. "front". */
  kind: string;
  error?: string;
  aspect?: "portrait" | "square" | "wide";
  /** Called with a path that was uploaded in this session and is now unused. */
  onDiscard?: (path: string) => void;
}

const aspectClass = { portrait: "aspect-4/5", square: "aspect-square", wide: "aspect-video" };

export function ImageField({ label, hint, value, onChange, folder, kind, error, aspect = "portrait", onDiscard }: ImageFieldProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sessionUpload, setSessionUpload] = useState<string | null>(null);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const invalid = validateImageFile(file);
    if (invalid) {
      setUploadError(invalid);
      return;
    }
    setUploadError(null);
    setPreview(URL.createObjectURL(file));
    setProgress(0);
    try {
      const path = await uploadImage(file, newImagePath(folder, kind, file.type), setProgress);
      if (sessionUpload && sessionUpload !== path) onDiscard?.(sessionUpload);
      setSessionUpload(path);
      onChange(path);
    } catch (caught) {
      setUploadError(caught instanceof UploadError ? caught.message : "Upload failed. Try again.");
    } finally {
      setProgress(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = () => {
    if (value && value === sessionUpload) {
      onDiscard?.(value);
      setSessionUpload(null);
    }
    onChange(null);
  };

  const shown = preview ?? (value ? imageUrl(value) : null);
  const uploading = progress !== null;
  const message = uploadError ?? error;

  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-medium text-bone">
        {label}
      </p>
      <div
        className={`relative mt-1.5 overflow-hidden border bg-void ${aspectClass[aspect]} ${message ? "border-danger" : "border-line-strong"}`}
      >
        {shown ? (
          <Image
            src={shown}
            alt={`${label} preview`}
            fill
            unoptimized={Boolean(preview)}
            sizes="240px"
            className={`object-contain p-2 ${uploading ? "opacity-50" : ""}`}
          />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-ash transition-colors hover:bg-forest/30 hover:text-bone"
          >
            <ImagePlus aria-hidden size={22} strokeWidth={1.5} />
            <span className="text-sm">Upload image</span>
          </button>
        )}
        {uploading ? (
          <div className="absolute inset-x-0 bottom-0 bg-void/90 px-3 py-2" role="status" aria-live="polite">
            <div className="h-1 bg-line">
              <div className="h-1 bg-signal transition-[width]" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-1 text-xs text-bone">Uploading… {progress}%</p>
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        aria-labelledby={`${id}-label`}
        tabIndex={-1}
        onChange={(event) => pick(event.target.files?.[0])}
      />

      {shown && !uploading ? (
        <div className="mt-2 flex flex-wrap gap-1">
          <button type="button" className={buttonClass.ghost} onClick={() => inputRef.current?.click()}>
            <RefreshCw aria-hidden size={14} /> Replace
          </button>
          <button type="button" className={buttonClass.ghost} onClick={remove}>
            <Trash2 aria-hidden size={14} /> Remove
          </button>
        </div>
      ) : null}
      {message ? (
        <p className="mt-1.5 text-sm text-danger-soft" role="alert">
          {message}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ash">{hint}</p>
      ) : null}
    </div>
  );
}
