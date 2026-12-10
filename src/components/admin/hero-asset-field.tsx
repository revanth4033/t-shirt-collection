"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Film, ImagePlus, Loader2, RefreshCw, RotateCcw, Trash2, Upload, X } from "lucide-react";

import {
  checkHeroFile,
  formatBytes,
  HERO_ASSET_RULES,
  heroAccept,
  heroAssetName,
  heroAssetUrl,
  isHeroStoragePath,
  type HeroAssetKind,
} from "@/lib/storage/hero-assets";
import { HeroUploadCancelled, HeroUploadError, probeMedia, uploadHeroAsset } from "@/lib/storage/hero-upload";

import { ConfirmDialog } from "./confirm-dialog";
import { buttonClass } from "./ui";

interface HeroAssetFieldProps {
  kind: HeroAssetKind;
  label: string;
  hint?: string;
  value: string | null;
  /** The value currently live on the website, to mark unsaved changes. */
  savedValue: string | null;
  /** The bundled default file, offered as "Use built-in file" when something else is set. */
  builtIn?: string | null;
  /** A new upload (path) or a removal (null). */
  onChange: (path: string | null, uploaded: boolean) => void;
  error?: string;
}

const isVideo = (kind: HeroAssetKind) => kind === "desktop" || kind === "mobile";
const frameClass: Record<HeroAssetKind, string> = {
  desktop: "aspect-[12/5] w-full",
  mobile: "aspect-[3/4] w-full max-w-[13rem]",
  poster: "aspect-[12/5] w-full",
  logo: "aspect-[750/299] w-full max-w-[22rem] bg-[repeating-conic-gradient(rgb(233_237_226/0.06)_0_25%,transparent_0_50%)] bg-[length:16px_16px]",
};

/** Upload field for one hero asset: preview, file facts, progress, cancel, confirmed replace and remove. */
export function HeroAssetField({ kind, label, hint, value, savedValue, builtIn = null, onChange, error }: HeroAssetFieldProps) {
  const id = useId();
  const rules = HERO_ASSET_RULES[kind];
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "warning"; text: string } | null>(null);
  const [confirm, setConfirm] = useState<"replace" | "remove" | null>(null);
  const [size, setSize] = useState<{ url: string; bytes: number | null } | null>(null);
  const [dimensions, setDimensions] = useState<{ url: string; width: number; height: number } | null>(null);

  const url = value ? heroAssetUrl(value) : null;
  const uploading = progress !== null;
  const changed = value !== savedValue;

  // File size of the current asset (uploads and bundled files alike), from a HEAD request.
  useEffect(() => {
    if (!url) return;
    let live = true;
    fetch(url, { method: "HEAD" })
      .then((response) => {
        const length = Number(response.headers.get("content-length"));
        if (live) setSize({ url, bytes: response.ok && length > 0 ? length : null });
      })
      .catch(() => live && setSize({ url, bytes: null }));
    return () => {
      live = false;
    };
  }, [url]);
  // Dimensions from a separate probe: the preview element may load before hydration, so its own load event can be missed.
  useEffect(() => {
    if (!url) return;
    if (isVideo(kind)) {
      const probe = document.createElement("video");
      probe.preload = "metadata";
      probe.muted = true;
      probe.onloadedmetadata = () => setDimensions({ url, width: probe.videoWidth, height: probe.videoHeight });
      probe.src = url;
      return () => {
        probe.onloadedmetadata = null;
        probe.removeAttribute("src");
        probe.load();
      };
    }
    const probe = new Image();
    probe.onload = () => setDimensions({ url, width: probe.naturalWidth, height: probe.naturalHeight });
    probe.src = url;
    return () => {
      probe.onload = null;
    };
  }, [url, kind]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const pick = async (file: File | undefined) => {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setUploadError(null);
    setNotice(null);
    const invalid = checkHeroFile(kind, file);
    if (invalid) return setUploadError(invalid);
    try {
      const facts = await probeMedia(kind, file);
      const warnings: string[] = [];
      if (rules.recommended) {
        const [w, h] = rules.recommended;
        if (Math.abs(facts.width / facts.height - w / h) > 0.04) warnings.push(`It's ${facts.width} × ${facts.height}; ${w} × ${h} is recommended, so more of it will be cropped.`);
        else if (facts.width < w * 0.66) warnings.push(`It's ${facts.width} × ${facts.height}, smaller than the recommended ${w} × ${h}; it may look soft.`);
      }
      if (kind === "poster" && facts.width < 1280) warnings.push(`It's ${facts.width} px wide; at least 1920 px is recommended.`);
      if (kind === "logo" && facts.hasTransparency === false) warnings.push("This logo has no transparent areas, so its background will show as a box over the video.");

      abortRef.current = new AbortController();
      setProgress(0);
      const path = await uploadHeroAsset(kind, file, { onProgress: setProgress, signal: abortRef.current.signal });
      onChange(path, true);
      setNotice(
        warnings.length
          ? { tone: "warning", text: `Uploaded. ${warnings.join(" ")} Save to publish it.` }
          : { tone: "success", text: "Uploaded. Save to publish it; the current file stays live until then." },
      );
    } catch (caught) {
      if (caught instanceof HeroUploadCancelled) setNotice({ tone: "warning", text: "Upload cancelled. Nothing changed." });
      else setUploadError(caught instanceof HeroUploadError ? caught.message : "Upload failed. Try again.");
    } finally {
      abortRef.current = null;
      setProgress(null);
    }
  };

  const describedById = `${id}-desc`;
  const message = uploadError ?? error;
  const knownSize = size && size.url === url ? size.bytes : null;
  const knownDims = dimensions && dimensions.url === url ? dimensions : null;

  return (
    <div data-hero-asset={kind}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p id={`${id}-label`} className="text-sm font-medium text-bone">
          {label}
        </p>
        <p className="text-xs text-ash">
          {rules.formats} · up to {formatBytes(rules.maxBytes)}
          {rules.recommended ? ` · ${rules.recommended[0]} × ${rules.recommended[1]} recommended` : ""}
        </p>
      </div>

      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className={`relative shrink-0 overflow-hidden border bg-void sm:w-[min(100%,24rem)] ${frameClass[kind]} ${message ? "border-danger" : "border-line-strong"}`}>
          {url ? (
            isVideo(kind) ? (
              <video
                key={url}
                src={url}
                muted
                loop
                playsInline
                controls
                preload="metadata"
                aria-label={`${label} preview`}
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary upload at its natural ratio
              <img
                key={url}
                src={url}
                alt={`${label} preview`}
                className={`absolute inset-0 size-full ${kind === "logo" ? "object-contain p-3" : "object-cover"}`}
              />
            )
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              aria-describedby={describedById}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-ash transition-colors hover:bg-forest/30 hover:text-bone"
            >
              {isVideo(kind) ? <Film aria-hidden size={22} strokeWidth={1.5} /> : <ImagePlus aria-hidden size={22} strokeWidth={1.5} />}
              <span className="text-sm">Upload {isVideo(kind) ? "video" : "image"}</span>
              <span className="sr-only">{label}</span>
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

        <div id={describedById} className="min-w-0 flex-1 space-y-2 text-sm">
          {value ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
              <dt className="text-ash">File</dt>
              <dd className="truncate text-bone" title={heroAssetName(value)}>
                {heroAssetName(value)}
              </dd>
              <dt className="text-ash">Size</dt>
              <dd className="text-bone">{knownSize ? formatBytes(knownSize) : "…"}</dd>
              <dt className="text-ash">Dimensions</dt>
              <dd className="text-bone">{knownDims ? `${knownDims.width} × ${knownDims.height}` : "…"}</dd>
              <dt className="text-ash">Source</dt>
              <dd className="text-bone">
                {isHeroStoragePath(value) ? "Uploaded" : "Built-in default"}
                {changed ? <span className="ml-2 border border-moss px-1.5 text-[0.6875rem] text-signal">Unsaved</span> : null}
              </dd>
            </dl>
          ) : (
            <p className="text-xs text-ash">
              {changed ? <span className="mr-2 border border-moss px-1.5 text-[0.6875rem] text-signal">Unsaved</span> : null}
              No file. {hint}
            </p>
          )}

          <div className="flex flex-wrap gap-1">
            {uploading ? (
              <button type="button" className={buttonClass.ghost} onClick={() => abortRef.current?.abort()}>
                <X aria-hidden size={14} /> Cancel upload
              </button>
            ) : value ? (
              <>
                <button type="button" className={buttonClass.ghost} onClick={() => setConfirm("replace")}>
                  <RefreshCw aria-hidden size={14} /> Replace
                </button>
                <button type="button" className={buttonClass.ghost} onClick={() => setConfirm("remove")}>
                  <Trash2 aria-hidden size={14} /> Remove
                </button>
              </>
            ) : (
              <button type="button" className={buttonClass.ghost} onClick={() => inputRef.current?.click()}>
                <Upload aria-hidden size={14} /> Choose file
              </button>
            )}
            {!uploading && builtIn && value !== builtIn ? (
              <button
                type="button"
                className={buttonClass.ghost}
                onClick={() => {
                  setUploadError(null);
                  setNotice({ tone: "success", text: "Built-in file selected. Save to publish it." });
                  onChange(builtIn, false);
                }}
              >
                <RotateCcw aria-hidden size={14} /> Use built-in file
              </button>
            ) : null}
            {uploading ? <Loader2 aria-hidden size={16} className="mt-2.5 animate-spin text-ash" /> : null}
          </div>

          {message ? (
            <p className="text-sm text-danger-soft" role="alert">
              {message}
            </p>
          ) : notice ? (
            <p className={`text-xs ${notice.tone === "success" ? "text-signal" : "text-bone"}`} role="status">
              {notice.text}
            </p>
          ) : value && hint ? (
            <p className="text-xs text-ash">{hint}</p>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={heroAccept(kind)}
        className="sr-only"
        aria-labelledby={`${id}-label`}
        tabIndex={-1}
        onChange={(event) => pick(event.target.files?.[0])}
      />

      <ConfirmDialog
        open={confirm === "replace"}
        title={`Replace the ${label.toLowerCase()}?`}
        confirmLabel="Choose new file"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          inputRef.current?.click();
        }}
      >
        <p>The new file uploads now but goes live only when you save. The current file stays on the website until then.</p>
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === "remove"}
        title={`Remove the ${label.toLowerCase()}?`}
        confirmLabel="Remove"
        tone="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          setNotice(null);
          onChange(null, false);
        }}
      >
        <p>It disappears from the website when you save. An uploaded file is then deleted from storage.</p>
      </ConfirmDialog>
    </div>
  );
}
