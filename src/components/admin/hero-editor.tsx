"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Monitor, Smartphone } from "lucide-react";

import { saveHeroExperience, type HeroSaveResult } from "@/app/admin/(protected)/hero/actions";
import { normalizeHeroExperience } from "@/lib/hero/normalize";
import { PREVIEW_DRAFT, PREVIEW_READY } from "@/lib/hero/preview-protocol";
import { COMMON_TIME_ZONES, zonedToUtcIso } from "@/lib/hero/time";
import { defaultHeroExperience } from "@/data/doomsday-hero";
import type { HeroAssetKind } from "@/lib/storage/hero-assets";
import { discardHeroUploads } from "@/lib/storage/hero-upload";
import type { HeroExperience, HeroVariant } from "@/types/hero";

import { HeroAssetField } from "./hero-asset-field";
import { buttonClass, describedBy, Field, inputClass, Notice, Panel } from "./ui";
import { useSave } from "./use-save";


const DEVICES = {
  desktop: { width: 1440, height: 900, label: "Desktop", icon: Monitor },
  mobile: { width: 390, height: 844, label: "Mobile", icon: Smartphone },
} as const;
type Device = keyof typeof DEVICES;

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

function Toggle({ label, checked, onChange, description }: { label: string; checked: boolean; onChange: (next: boolean) => void; description?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 border border-line-strong bg-void transition-colors peer-checked:border-signal peer-checked:bg-signal peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal after:absolute after:top-0.5 after:left-0.5 after:size-3.5 after:bg-ash after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-void"
      />
      <span>
        <span className="text-sm font-medium text-bone">{label}</span>
        {description ? <span className="mt-0.5 block text-xs text-ash">{description}</span> : null}
      </span>
    </label>
  );
}

function parsePosition(value: string): [number, number] {
  const match = /^(\d{1,3})% (\d{1,3})%$/.exec(value);
  return match ? [Number(match[1]), Number(match[2])] : [50, 50];
}

function PositionField({ label, value, onChange, error, id }: { label: string; value: string; onChange: (next: string) => void; error?: string; id: string }) {
  const [x, y] = parsePosition(value);
  return (
    <fieldset>
      <legend className="text-sm font-medium text-bone">{label}</legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {(["Horizontal", "Vertical"] as const).map((axis, index) => {
          const current = index === 0 ? x : y;
          return (
            <label key={axis} className="block text-xs text-ash">
              <span className="flex justify-between">
                <span>{axis}</span>
                <span className="text-bone tabular-nums">{current}%</span>
              </span>
              <input
                id={`${id}-${axis}`}
                type="range"
                min={0}
                max={100}
                step={1}
                value={current}
                onChange={(event) => onChange(index === 0 ? `${event.target.value}% ${y}%` : `${x}% ${event.target.value}%`)}
                className="mt-1 w-full accent-signal"
              />
            </label>
          );
        })}
      </div>
      {error ? <p className="mt-1.5 text-sm text-danger-soft">{error}</p> : <p className="mt-1.5 text-xs text-ash">Which part of the footage stays in view when the hero crops it ({value}).</p>}
    </fieldset>
  );
}

interface HeroEditorProps {
  saved: HeroExperience;
  /** True once a 'hero' document exists in the CMS. */
  stored: boolean;
}

export function HeroEditor({ saved: initialSaved, stored }: HeroEditorProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [draft, setDraft] = useState(() => clone(initialSaved));
  const [device, setDevice] = useState<Device>("desktop");
  /** Uploads made on this page that aren't saved yet (cleaned up if replaced, removed or discarded). */
  const sessionUploads = useRef(new Set<string>());
  const { pending, result, save, errors, clearError, reset } = useSave<unknown, HeroSaveResult>(saveHeroExperience);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);
  const d = draft.doomsday;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (change: (next: HeroExperience) => void, field?: string) => {
    setDraft((current) => {
      const next = clone(current);
      change(next);
      return next;
    });
    if (field) clearError(field);
    if (result) reset();
  };
  const updateDoomsday = (change: (next: HeroExperience["doomsday"]) => void, field?: string) => update((next) => change(next.doomsday), field);

  const savedAsset = (kind: HeroAssetKind) =>
    kind === "desktop" ? saved.doomsday.video.desktop : kind === "mobile" ? saved.doomsday.video.mobile : kind === "poster" ? saved.doomsday.poster : (saved.doomsday.logo?.path ?? null);

  const setAsset = (kind: HeroAssetKind, path: string | null, uploaded: boolean) => {
    const previous = kind === "desktop" ? d.video.desktop : kind === "mobile" ? d.video.mobile : kind === "poster" ? d.poster : (d.logo?.path ?? null);
    // A replaced or removed upload that was never saved is deleted straight away.
    if (previous && sessionUploads.current.has(previous) && previous !== savedAsset(kind)) {
      discardHeroUploads([previous]);
      sessionUploads.current.delete(previous);
    }
    if (uploaded && path) sessionUploads.current.add(path);
    updateDoomsday((next) => {
      if (kind === "desktop") next.video.desktop = path;
      else if (kind === "mobile") next.video.mobile = path;
      else if (kind === "poster") next.poster = path;
      else next.logo = path ? { path, alt: next.logo?.alt ?? "" } : null;
    }, kind);
  };

  const discard = () => {
    const live = new Set([saved.doomsday.video.desktop, saved.doomsday.video.mobile, saved.doomsday.poster, saved.doomsday.logo?.path]);
    discardHeroUploads([...sessionUploads.current].filter((path) => !live.has(path)));
    sessionUploads.current.clear();
    setDraft(clone(saved));
    reset();
  };

  const submit = () =>
    save(draft, (outcome) => {
      if (!outcome.saved) return;
      sessionUploads.current.clear();
      setSaved(outcome.saved);
      setDraft(clone(outcome.saved));
    });

  // ---- Preview frame: receives the (normalized) draft; never writes anything.
  const frameRef = useRef<HTMLIFrameElement>(null);
  const previewDraft = useMemo(() => normalizeHeroExperience(draft), [draft]);
  useEffect(() => {
    const send = () => frameRef.current?.contentWindow?.postMessage({ type: PREVIEW_DRAFT, draft: previewDraft }, window.location.origin);
    send();
    const onMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === PREVIEW_READY && event.source === frameRef.current?.contentWindow) send();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [previewDraft]);

  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(0);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => setStageWidth(entry.contentRect.width));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);
  const frame = DEVICES[device];
  const scale = stageWidth ? Math.min(1, stageWidth / frame.width, device === "mobile" ? 560 / frame.height : 1) : 0;

  const releaseAt = zonedToUtcIso(d.countdown.date, d.countdown.time, d.countdown.timeZone);
  const zones = useMemo(() => {
    const all = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [...COMMON_TIME_ZONES];
    return [...new Set([...COMMON_TIME_ZONES, ...all])];
  }, []);

  return (
    <div className="space-y-6 pb-24">
      {stored ? null : <Notice tone="info">Showing the approved defaults. Saving stores them in the CMS.</Notice>}

      {/* A. Version */}
      <Panel id="hero-version" title="Hero version" description="Which hero the homepage shows. Each keeps its own saved content, so switching never changes or loses either one.">
        <div role="radiogroup" aria-label="Hero version" className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["doomsday", "Doomsday cinematic hero", "Background video, film logo, countdown and the collection button."],
              ["eclipse", "Original Eclipse hero", "The eclipse artwork with the headline and image from Homepage Content."],
            ] as [HeroVariant, string, string][]
          ).map(([variant, title, body]) => (
            <label
              key={variant}
              className="relative flex cursor-pointer flex-col gap-1 border border-line-strong p-4 transition-colors hover:border-bone has-checked:border-signal has-checked:bg-forest/40 has-focus-visible:outline-2 has-focus-visible:outline-signal"
            >
              <input type="radio" name="activeVariant" value={variant} className="sr-only" checked={draft.activeVariant === variant} onChange={() => update((next) => void (next.activeVariant = variant), "activeVariant")} />
              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-bone">
                {title}
                {saved.activeVariant === variant ? <span className="border border-moss px-1.5 text-[0.6875rem] font-medium text-signal">Live</span> : null}
              </span>
              <span className="text-xs text-ash">{body}</span>
            </label>
          ))}
        </div>
      </Panel>

      {/* Preview */}
      <Panel id="hero-preview" title="Preview" description="Shows your unsaved changes. Nothing here reaches the website until you save.">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Preview size" className="inline-flex border border-line-strong">
            {(Object.keys(DEVICES) as Device[]).map((key) => {
              const Icon = DEVICES[key].icon;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={device === key}
                  onClick={() => setDevice(key)}
                  className={`inline-flex h-9 items-center gap-2 px-3 text-sm transition-colors ${device === key ? "bg-forest/70 text-bone" : "text-ash hover:text-bone"}`}
                >
                  <Icon aria-hidden size={15} /> {DEVICES[key].label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ash">
            {frame.width} × {frame.height}
            {dirty ? <span className="ml-2 border border-moss px-1.5 text-signal">Unsaved changes</span> : null}
          </p>
        </div>
        <div ref={stageRef} className="w-full">
          {scale ? (
            <div className="mx-auto overflow-hidden border border-line-strong bg-void" style={{ width: frame.width * scale, height: frame.height * scale }}>
              <iframe
                ref={frameRef}
                src="/admin/hero-preview"
                title={`Hero preview, ${frame.label.toLowerCase()} (unsaved changes)`}
                className="origin-top-left border-0"
                style={{ width: frame.width, height: frame.height, transform: `scale(${scale})` }}
              />
            </div>
          ) : null}
        </div>
      </Panel>

      {/* B. Video and poster */}
      <Panel id="hero-media" title="Background video and poster" description="Separate cuts for desktop and phones: each visitor downloads only one. The poster shows while the video loads, when it can't play, and for visitors who prefer reduced motion.">
        <HeroAssetField kind="desktop" builtIn={defaultHeroExperience.doomsday.video.desktop} label="Desktop video" hint="Used on screens wider than 760px." value={d.video.desktop} savedValue={saved.doomsday.video.desktop} onChange={(path, uploaded) => setAsset("desktop", path, uploaded)} error={errors.desktop ?? errors.video} />
        <HeroAssetField kind="mobile" builtIn={defaultHeroExperience.doomsday.video.mobile} label="Mobile video" hint="Used at 760px and narrower. Without it, phones play the desktop video." value={d.video.mobile} savedValue={saved.doomsday.video.mobile} onChange={(path, uploaded) => setAsset("mobile", path, uploaded)} error={errors.mobile} />
        <HeroAssetField kind="poster" builtIn={defaultHeroExperience.doomsday.poster} label="Poster image" hint="Without a poster, a plain dark background shows until the video plays." value={d.poster} savedValue={saved.doomsday.poster} onChange={(path, uploaded) => setAsset("poster", path, uploaded)} error={errors.poster} />
      </Panel>

      {/* C. Logo */}
      <Panel id="hero-logo" title="Film logo" description="Fits inside the reserved space above the headline without cropping or stretching. Without a logo the space stays empty, so the layout never moves.">
        <HeroAssetField kind="logo" label="Logo" hint="A transparent PNG or WebP works best." value={d.logo?.path ?? null} savedValue={saved.doomsday.logo?.path ?? null} onChange={(path, uploaded) => setAsset("logo", path, uploaded)} error={errors.logo} />
        {d.logo ? (
          <Field label="Logo description" htmlFor="logo-alt" error={errors.logoAlt} hint="Read out by screen readers, e.g. the film title.">
            <input id="logo-alt" name="logoAlt" className={inputClass} maxLength={120} value={d.logo.alt} onChange={(event) => updateDoomsday((next) => void (next.logo && (next.logo.alt = event.target.value)), "logoAlt")} {...describedBy("logo-alt", errors.logoAlt, true)} />
          </Field>
        ) : null}
      </Panel>

      {/* D + E. Text */}
      <Panel id="hero-text" title="Headline and disclaimer">
        <Field label="Headline" htmlFor="hero-headline" error={errors.headline} hint="Shown in capitals above the countdown.">
          <input id="hero-headline" name="headline" className={inputClass} maxLength={60} value={d.headline} onChange={(event) => updateDoomsday((next) => void (next.headline = event.target.value), "headline")} {...describedBy("hero-headline", errors.headline, true)} />
        </Field>
        <Toggle label="Show the disclaimer" description="A small line under the navigation." checked={d.disclaimer.visible} onChange={(on) => updateDoomsday((next) => void (next.disclaimer.visible = on), "disclaimer")} />
        <Field label="Disclaimer" htmlFor="hero-disclaimer" error={errors.disclaimer} hint="Wraps onto two lines on small phones.">
          <input id="hero-disclaimer" name="disclaimer" className={inputClass} maxLength={120} value={d.disclaimer.text} disabled={!d.disclaimer.visible} onChange={(event) => updateDoomsday((next) => void (next.disclaimer.text = event.target.value), "disclaimer")} {...describedBy("hero-disclaimer", errors.disclaimer, true)} />
        </Field>
      </Panel>

      {/* F. Countdown */}
      <Panel id="hero-countdown" title="Countdown" description="Counts down to this moment for every visitor, wherever they are. It never shows negative numbers.">
        <Toggle label="Show the countdown" checked={d.countdown.enabled} onChange={(on) => updateDoomsday((next) => void (next.countdown.enabled = on))} />
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Release date" htmlFor="countdown-date" error={errors.countdownDate}>
            <input id="countdown-date" name="countdownDate" type="date" className={inputClass} value={d.countdown.date} onChange={(event) => updateDoomsday((next) => void (next.countdown.date = event.target.value), "countdownDate")} {...describedBy("countdown-date", errors.countdownDate)} />
          </Field>
          <Field label="Time (24-hour)" htmlFor="countdown-time" error={errors.countdownTime}>
            <input id="countdown-time" name="countdownTime" type="time" className={inputClass} value={d.countdown.time} onChange={(event) => updateDoomsday((next) => void (next.countdown.time = event.target.value), "countdownTime")} {...describedBy("countdown-time", errors.countdownTime)} />
          </Field>
          <Field label="Time zone" htmlFor="countdown-zone" error={errors.timeZone}>
            <select id="countdown-zone" name="timeZone" className={inputClass} value={d.countdown.timeZone} onChange={(event) => updateDoomsday((next) => void (next.countdown.timeZone = event.target.value), "timeZone")} {...describedBy("countdown-zone", errors.timeZone)}>
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <p className="text-xs text-ash" role="status">
          {releaseAt
            ? `Counts down to ${new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: d.countdown.timeZone }).format(new Date(releaseAt))} (${d.countdown.timeZone.replaceAll("_", " ")}), which is ${new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(releaseAt))} UTC.`
            : "Enter a valid date and time."}
        </p>
        <Field label="Message after the countdown ends" htmlFor="countdown-released" error={errors.releasedMessage}>
          <input id="countdown-released" name="releasedMessage" className={inputClass} maxLength={60} value={d.countdown.releasedMessage} onChange={(event) => updateDoomsday((next) => void (next.countdown.releasedMessage = event.target.value), "releasedMessage")} {...describedBy("countdown-released", errors.releasedMessage)} />
        </Field>
      </Panel>

      {/* G. Playback */}
      <Panel id="hero-playback" title="Video playback" description="The poster is always the fallback: while loading, if the video fails or autoplay is blocked, and for reduced motion.">
        <Toggle label="Play the background video" description="Off: the poster only, and no video is downloaded." checked={d.video.enabled} onChange={(on) => updateDoomsday((next) => void (next.video.enabled = on), "video")} />
        <Toggle label="Play video on phones" description="Off: phones (760px and narrower) show the poster and download no video." checked={d.video.mobileEnabled} onChange={(on) => updateDoomsday((next) => void (next.video.mobileEnabled = on))} />
        <div className="grid gap-6 lg:grid-cols-2">
          <PositionField id="pos-desktop" label="Desktop framing" value={d.position.desktop} onChange={(value) => updateDoomsday((next) => void (next.position.desktop = value), "positionDesktop")} error={errors.positionDesktop} />
          <PositionField id="pos-mobile" label="Mobile framing" value={d.position.mobile} onChange={(value) => updateDoomsday((next) => void (next.position.mobile = value), "positionMobile")} error={errors.positionMobile} />
        </div>
        <label className="block max-w-md text-sm font-medium text-bone">
          <span className="flex justify-between">
            <span>Extra darkening</span>
            <span className="text-bone tabular-nums">{d.overlay}%</span>
          </span>
          <input type="range" name="overlay" min={0} max={60} step={5} value={d.overlay} onChange={(event) => updateDoomsday((next) => void (next.overlay = Number(event.target.value)), "overlay")} className="mt-1 w-full accent-signal" />
          <span className="mt-1 block text-xs font-normal text-ash">{errors.overlay ?? "0% is the approved look. Raise it if a brighter video makes the text hard to read."}</span>
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass.ghost} onClick={() => updateDoomsday((next) => void ((next.position = { desktop: "50% 30%", mobile: "50% 20%" }), (next.overlay = 0)))}>
            Reset framing and darkening to the approved values
          </button>
        </div>
      </Panel>

      {/* Save bar */}
      <div className="sticky bottom-0 z-10 -mx-1 border border-line-strong bg-coal/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={buttonClass.primary} disabled={pending || !dirty} onClick={submit}>
            {pending ? <Loader2 aria-hidden size={16} className="animate-spin" /> : null}
            Save and publish
          </button>
          <button type="button" className={buttonClass.secondary} disabled={pending || !dirty} onClick={discard}>
            Discard changes
          </button>
          <p className="text-xs text-ash" aria-live="polite">
            {pending ? "Saving…" : dirty ? "You have unsaved changes." : "All changes saved."}
          </p>
          {result ? (
            <div className="min-w-0 basis-full">
              <Notice tone={result.ok ? "success" : "error"}>
                {result.message}
                {!result.ok && Object.keys(errors).length ? " See the highlighted fields." : null}
              </Notice>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
