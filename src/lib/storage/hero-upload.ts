"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

import { checkHeroFile, formatBytes, HERO_ASSET_RULES, HERO_BUCKET, newHeroAssetPath, type HeroAssetKind } from "./hero-assets";

export class HeroUploadError extends Error {}
export class HeroUploadCancelled extends Error {}

/**
 * Uploads a hero asset straight from the browser to Supabase Storage with
 * the signed-in admin's session (Storage RLS: is_admin(), folder and type
 * rules). Never overwrites: every upload gets a new name. XMLHttpRequest for
 * progress and cancellation. The file is sent as-is, never re-encoded.
 */
export async function uploadHeroAsset(
  kind: HeroAssetKind,
  file: File,
  { onProgress, signal }: { onProgress?: (percent: number) => void; signal?: AbortSignal } = {},
): Promise<string> {
  const invalid = checkHeroFile(kind, file);
  if (invalid) throw new HeroUploadError(invalid);

  const supabase = createSupabaseBrowserClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new HeroUploadError("Your session has ended. Sign in again, then retry the upload.");
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) throw new HeroUploadError("Uploads aren't configured on this site.");

  const path = newHeroAssetPath(kind, file.type);
  const url = `${base}/storage/v1/object/${HERO_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
  const limit = formatBytes(HERO_ASSET_RULES[kind].maxBytes);

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    signal?.addEventListener("abort", abort, { once: true });
    xhr.open("POST", url);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", key);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      signal?.removeEventListener("abort", abort);
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      const body = xhr.responseText;
      if (xhr.status === 413 || /exceeded the maximum allowed size/i.test(body)) return reject(new HeroUploadError(`That file is larger than the ${limit} limit.`));
      if (xhr.status === 415 || /mime type .* is not supported/i.test(body)) return reject(new HeroUploadError(`That file type isn't allowed. Use ${HERO_ASSET_RULES[kind].formats}.`));
      if (xhr.status === 401 || xhr.status === 403 || /row-level security|Unauthorized/i.test(body)) {
        return reject(new HeroUploadError("Upload refused. Your session may have ended; sign in again."));
      }
      reject(new HeroUploadError(`Upload failed (error ${xhr.status}). Try again.`));
    };
    xhr.onerror = () => {
      signal?.removeEventListener("abort", abort);
      reject(new HeroUploadError("Upload failed. Check your connection and try again."));
    };
    xhr.onabort = () => reject(new HeroUploadCancelled("Upload cancelled."));
    xhr.send(file);
  });

  return path;
}

/** Deletes uploads made on this page that were replaced, removed or discarded before saving. Best effort. */
export function discardHeroUploads(paths: string[]) {
  if (!paths.length) return;
  createSupabaseBrowserClient()
    .storage.from(HERO_BUCKET)
    .remove(paths)
    .catch(() => undefined);
}

export interface MediaFacts {
  width: number;
  height: number;
  /** Seconds, for video. */
  duration?: number;
  /** For images: whether any pixel is transparent (sampled). */
  hasTransparency?: boolean;
}

/** Reads a file's real dimensions (and that the browser can decode it) before uploading. */
export function probeMedia(kind: HeroAssetKind, file: File): Promise<MediaFacts> {
  const url = URL.createObjectURL(file);
  const done = <T,>(value: T) => {
    URL.revokeObjectURL(url);
    return value;
  };
  if (kind === "desktop" || kind === "mobile") {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const timer = window.setTimeout(() => reject(done(new HeroUploadError("This video couldn't be read. Use an H.264 MP4."))), 20_000);
      video.preload = "metadata";
      video.muted = true;
      video.onloadedmetadata = () => {
        window.clearTimeout(timer);
        if (!video.videoWidth || !video.videoHeight) return reject(done(new HeroUploadError("This file has no video picture. Use an H.264 MP4.")));
        resolve(done({ width: video.videoWidth, height: video.videoHeight, duration: video.duration }));
      };
      video.onerror = () => {
        window.clearTimeout(timer);
        reject(done(new HeroUploadError("This video can't be played in a browser. Use an H.264 MP4.")));
      };
      video.src = url;
    });
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      let hasTransparency: boolean | undefined;
      if (kind === "logo") {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 256 / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (context) {
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
          hasTransparency = false;
          for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] < 250) {
              hasTransparency = true;
              break;
            }
          }
        }
      }
      resolve(done({ width: image.naturalWidth, height: image.naturalHeight, hasTransparency }));
    };
    image.onerror = () => reject(done(new HeroUploadError("This image couldn't be opened. Use a valid image file.")));
    image.src = url;
  });
}
