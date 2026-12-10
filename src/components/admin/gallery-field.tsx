"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";

import { GALLERY_MAX_IMAGES, IMAGE_ACCEPT, imageUrl, newImagePath, validateImageFile } from "@/lib/storage/images";
import { uploadImage, UploadError } from "@/lib/storage/upload";

import { buttonClass } from "./ui";

interface GalleryFieldProps {
  value: string[];
  onChange: (paths: string[]) => void;
  folder: string;
  error?: string;
  onDiscard?: (path: string) => void;
}

interface Pending {
  key: string;
  name: string;
  progress: number;
}

/** Ordered extra images. Upload several at once; reorder with the arrow buttons. */
export function GalleryField({ value, onChange, folder, error, onDiscard }: GalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [sessionUploads, setSessionUploads] = useState<Set<string>>(new Set());
  const latest = useRef(value);
  latest.current = value;

  const room = GALLERY_MAX_IMAGES - value.length - pending.length;

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    const problems: string[] = [];
    if (list.length > room) problems.push(`Only ${room} more image${room === 1 ? "" : "s"} can be added (limit ${GALLERY_MAX_IMAGES}).`);
    const accepted = list.slice(0, Math.max(room, 0)).filter((file) => {
      const invalid = validateImageFile(file);
      if (invalid) problems.push(`${file.name}: ${invalid}`);
      return !invalid;
    });
    setErrors(problems);
    if (inputRef.current) inputRef.current.value = "";

    for (const file of accepted) {
      const key = crypto.randomUUID();
      setPending((items) => [...items, { key, name: file.name, progress: 0 }]);
      try {
        const path = await uploadImage(file, newImagePath(folder, "gallery", file.type), (progress) =>
          setPending((items) => items.map((item) => (item.key === key ? { ...item, progress } : item))),
        );
        setSessionUploads((set) => new Set(set).add(path));
        onChange([...latest.current, path]);
      } catch (caught) {
        setErrors((current) => [...current, `${file.name}: ${caught instanceof UploadError ? caught.message : "Upload failed."}`]);
      } finally {
        setPending((items) => items.filter((item) => item.key !== key));
      }
    }
  };

  const move = (index: number, offset: -1 | 1) => {
    const next = [...value];
    const target = index + offset;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    const path = value[index];
    if (sessionUploads.has(path)) onDiscard?.(path);
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-bone">Additional gallery images</p>
        <p className="text-xs text-ash">
          {value.length} of {GALLERY_MAX_IMAGES}. Shown after the front, back and artwork, in this order.
        </p>
      </div>

      {value.length || pending.length ? (
        <ol className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((path, index) => (
            <li key={path} className="border border-line-strong bg-void">
              <div className="relative aspect-4/5">
                <Image src={imageUrl(path)} alt={`Gallery image ${index + 1}`} fill sizes="180px" className="object-contain p-2" />
                <span className="absolute top-1.5 left-1.5 bg-void/85 px-1.5 text-xs text-bone">{index + 1}</span>
              </div>
              <div className="flex border-t border-line">
                <button type="button" className={`${buttonClass.ghost} flex-1`} onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move image ${index + 1} earlier`}>
                  <ArrowUp aria-hidden size={14} />
                </button>
                <button type="button" className={`${buttonClass.ghost} flex-1`} onClick={() => move(index, 1)} disabled={index === value.length - 1} aria-label={`Move image ${index + 1} later`}>
                  <ArrowDown aria-hidden size={14} />
                </button>
                <button type="button" className={`${buttonClass.ghost} flex-1`} onClick={() => remove(index)} aria-label={`Remove image ${index + 1}`}>
                  <Trash2 aria-hidden size={14} />
                </button>
              </div>
            </li>
          ))}
          {pending.map((item) => (
            <li key={item.key} className="flex aspect-4/5 flex-col justify-end border border-line-strong bg-void p-3" role="status">
              <p className="truncate text-xs text-ash">{item.name}</p>
              <div className="mt-2 h-1 bg-line">
                <div className="h-1 bg-signal transition-[width]" style={{ width: `${item.progress}%` }} />
              </div>
              <p className="mt-1 text-xs text-bone">Uploading… {item.progress}%</p>
            </li>
          ))}
        </ol>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label="Add gallery images"
        onChange={(event) => add(event.target.files)}
      />
      <button type="button" className={`${buttonClass.secondary} mt-3`} onClick={() => inputRef.current?.click()} disabled={room <= 0}>
        <ImagePlus aria-hidden size={16} /> Add images
      </button>

      {[...errors, ...(error ? [error] : [])].map((message) => (
        <p key={message} className="mt-1.5 text-sm text-danger-soft" role="alert">
          {message}
        </p>
      ))}
    </div>
  );
}
