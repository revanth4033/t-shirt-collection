/**
 * Hero Experience assets (videos, poster, logo), shared by browser and server.
 * Files live in the public hero-assets bucket; the folder and extension rules
 * below mirror its Storage policies (migration 20261210180000).
 */
import { BUNDLED_HERO_ASSETS } from "@/data/doomsday-hero";

export const HERO_BUCKET = "hero-assets";

export type HeroAssetKind = "desktop" | "mobile" | "poster" | "logo";

const MB = 1024 * 1024;

interface KindRules {
  folder: string;
  /** Accepted MIME types, with the extension used for each. */
  types: Record<string, string>;
  maxBytes: number;
  /** For messages, e.g. "MP4". */
  formats: string;
  /** Recommended pixel size, for guidance (not enforced). */
  recommended?: [number, number];
}

export const HERO_ASSET_RULES: Record<HeroAssetKind, KindRules> = {
  desktop: { folder: "doomsday/desktop", types: { "video/mp4": "mp4" }, maxBytes: 25 * MB, formats: "MP4", recommended: [1920, 800] },
  mobile: { folder: "doomsday/mobile", types: { "video/mp4": "mp4" }, maxBytes: 25 * MB, formats: "MP4", recommended: [1080, 1440] },
  poster: {
    folder: "doomsday/poster",
    types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" },
    maxBytes: 5 * MB,
    formats: "JPG, PNG or WebP",
  },
  logo: { folder: "doomsday/logo", types: { "image/png": "png", "image/webp": "webp" }, maxBytes: 5 * MB, formats: "PNG or WebP" },
};

export const heroAccept = (kind: HeroAssetKind) => Object.keys(HERO_ASSET_RULES[kind].types).join(",");

/** True for paths in the hero-assets bucket (as opposed to bundled /public files). */
export function isHeroStoragePath(path: string) {
  return !path.startsWith("/") && !/^https?:\/\//.test(path);
}

/** Public URL for a stored hero asset value. */
export function heroAssetUrl(path: string) {
  if (!isHeroStoragePath(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/${HERO_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** The file name shown to admins, e.g. "hero-3f2a….mp4" or "doomsday-hero-desktop.mp4". */
export function heroAssetName(path: string) {
  return path.split("/").pop() ?? path;
}

/** A new, unique object path: replacements never overwrite, so caches never serve a stale file. */
export function newHeroAssetPath(kind: HeroAssetKind, mimeType: string) {
  const rules = HERO_ASSET_RULES[kind];
  return `${rules.folder}/${kind}-${crypto.randomUUID()}.${rules.types[mimeType]}`;
}

const STORAGE_NAME = /^[a-z0-9-]{1,80}$/;

/**
 * Values the CMS may store for an asset: null, a bundled default, or a
 * Storage path in this kind's folder with an allowed extension. Returns
 * false for anything else (external URLs, other folders, traversal).
 */
export function allowedHeroAssetValue(kind: HeroAssetKind, value: unknown): string | null | false {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || value.length > 200) return false;
  if (!isHeroStoragePath(value)) return (BUNDLED_HERO_ASSETS[kind] as readonly string[]).includes(value) ? value : false;
  const rules = HERO_ASSET_RULES[kind];
  const prefix = `${rules.folder}/`;
  if (!value.startsWith(prefix)) return false;
  const file = value.slice(prefix.length);
  const dot = file.lastIndexOf(".");
  if (dot < 1) return false;
  const [name, extension] = [file.slice(0, dot), file.slice(dot + 1)];
  return STORAGE_NAME.test(name) && Object.values(rules.types).includes(extension) ? value : false;
}

export const formatBytes = (bytes: number) =>
  bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Type, size and emptiness checks (browser and server). Returns a message, or null when acceptable. */
export function checkHeroFile(kind: HeroAssetKind, file: { type: string; size: number; name?: string }): string | null {
  const rules = HERO_ASSET_RULES[kind];
  const extension = file.name?.split(".").pop()?.toLowerCase();
  const expected = rules.types[file.type];
  const extensionOk = !file.name || (expected && (extension === expected || (expected === "jpg" && extension === "jpeg")));
  if (!expected || !extensionOk) return `That file type isn't supported. Use ${rules.formats}.`;
  if (file.size === 0) return "That file is empty.";
  if (file.size > rules.maxBytes) return `That file is ${formatBytes(file.size)}. The limit is ${formatBytes(rules.maxBytes)}.`;
  return null;
}
