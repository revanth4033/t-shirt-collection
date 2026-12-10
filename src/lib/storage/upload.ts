"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

import { IMAGE_BUCKET, validateImageFile } from "./images";

export class UploadError extends Error {}

/**
 * Uploads an image straight from the browser to Supabase Storage, using the
 * signed-in admin's session. Storage RLS (is_admin()) decides whether the
 * upload is allowed; nothing here grants access.
 *
 * Uses XMLHttpRequest because it reports upload progress.
 */
export async function uploadImage(file: File, path: string, onProgress?: (percent: number) => void): Promise<string> {
  const invalid = validateImageFile(file);
  if (invalid) throw new UploadError(invalid);

  const supabase = createSupabaseBrowserClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new UploadError("Your session has ended. Sign in again, then retry the upload.");

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) throw new UploadError("Image uploads aren't configured on this site.");

  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const url = `${base}/storage/v1/object/${IMAGE_BUCKET}/${encoded}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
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
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      if (xhr.status === 401 || xhr.status === 403) {
        return reject(new UploadError("Upload refused. Your session may have ended; sign in again."));
      }
      if (xhr.status === 413) return reject(new UploadError("That image is larger than the 5 MB limit."));
      if (xhr.status === 415) return reject(new UploadError("That file type isn't allowed. Use JPG, PNG, WebP or AVIF."));
      reject(new UploadError(`Upload failed (error ${xhr.status}). Try again.`));
    };
    xhr.onerror = () => reject(new UploadError("Upload failed. Check your connection and try again."));
    xhr.send(file);
  });

  return path;
}

/**
 * Deletes an image uploaded in this editing session that is no longer used
 * (replaced or removed before saving). Best effort: a failure only leaves an
 * unused file behind, which product deletion later cleans up.
 */
export function discardImage(path: string) {
  createSupabaseBrowserClient()
    .storage.from(IMAGE_BUCKET)
    .remove([path])
    .catch(() => undefined);
}
