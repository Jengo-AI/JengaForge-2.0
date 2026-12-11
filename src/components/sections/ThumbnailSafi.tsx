import { useEffect, useRef, useState } from "react";
import { coverCrop, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, wrapThumbnailTitle } from "../../lib/thumbnailLayout";

import {
  compileCreatorMetadata, CREATOR_DESCRIPTION_LIMIT, CREATOR_TAGS_INPUT_LIMIT, CREATOR_TITLE_LIMIT,
} from "../../lib/thumbnailCreatorMetadata";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileBytes = 12 * 1024 * 1024;
const maxPixels = 24_000_000;

function CreatorMetadata({ overlayTitle }: { overlayTitle: string }) {
  const [draft, setDraft] = useState({ title: "", description: "", tags: "" });
  const [status, setStatus] = useState("");
  const [format, setFormat] = useState<"text" | "json">("text");

  let output: string | undefined;
  let error: string | undefined;
  try { output = compileCreatorMetadata(draft, format).output; }
  catch (cause) { error = cause instanceof Error ? cause.message : "Could not prepare the metadata."; }

  async function copyMetadata() {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); setStatus("Copied metadata."); }
    catch { setStatus("Couldn't copy. Download the metadata instead."); }
  }

  function downloadMetadata() {
    if (!output) return;
    const url = URL.createObjectURL(new Blob([output], {type: format === "json" ? "application/json" : "text/plain;charset=utf-8"}));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = format === "json" ? "thumbnail-safi-metadata.json" : "thumbnail-safi-metadata.txt";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Metadata download started.");
  }

  return <div className="grid gap-4 rounded-md border-2 p-4">
    <div>
      <h2 className="font-display text-xl font-bold">Video metadata</h2>
      <p className="mt-1 text-sm text-[#57564e]">Draft the video title, description, and tags alongside your cover. This exports your own text and doesn't publish or predict performance.</p>
    </div>
    <label className="grid gap-1 text-sm font-semibold">Video title
      <input className="rounded border p-2" value={draft.title} maxLength={CREATOR_TITLE_LIMIT}
        onChange={(event) => { setDraft({ ...draft, title: event.currentTarget.value }); setStatus(""); }} />
    </label>
    <button type="button" disabled={!overlayTitle.trim()} className="w-fit text-sm underline disabled:opacity-40"
      onClick={() => { setDraft({ ...draft, title: overlayTitle.trim().slice(0, CREATOR_TITLE_LIMIT) }); setStatus(""); }}>Use thumbnail title</button>
    <label className="grid gap-1 text-sm font-semibold">Video description
      <textarea className="rounded border p-2" rows={4} value={draft.description} maxLength={CREATOR_DESCRIPTION_LIMIT}
        onChange={(event) => { setDraft({ ...draft, description: event.currentTarget.value }); setStatus(""); }} />
    </label>
    <label className="grid gap-1 text-sm font-semibold">Video tags (comma or line separated)
      <textarea className="rounded border p-2" rows={2} value={draft.tags} maxLength={CREATOR_TAGS_INPUT_LIMIT}
        onChange={(event) => { setDraft({ ...draft, tags: event.currentTarget.value }); setStatus(""); }} />
    </label>
    <label className="grid gap-1 text-sm font-semibold">Metadata export format
      <select className="rounded border p-2" value={format} onChange={(event) => {
        setFormat(event.currentTarget.value === "json" ? "json" : "text"); setStatus("");
      }}>
        <option value="text">Plain text</option>
        <option value="json">JSON</option>
      </select>
    </label>
    {error && <p className="text-sm text-[#57564e]">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={!output} onClick={copyMetadata} className="rounded border px-3 py-2 disabled:opacity-40">Copy metadata</button>
      <button type="button" disabled={!output} onClick={downloadMetadata} className="rounded bg-black px-3 py-2 text-[#ffe600] disabled:opacity-40">Download metadata</button>
    </div>
    <p role="status">{status}</p>
  </div>;
}

export function ThumbnailSafi() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [downloadStatus, setDownloadStatus] = useState("");
  const [ready, setReady] = useState(false);
  const [asset, setAsset] = useState<{ file: File; image: ImageBitmap } | null>(null);
  const visibleAsset = asset?.file === file ? asset.image : null;

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    let image: ImageBitmap | undefined;
    void createImageBitmap(file).then((bitmap) => {
      image = bitmap;
      if (cancelled) { bitmap.close(); return; }
      if (bitmap.width * bitmap.height > maxPixels) {
        bitmap.close();
        setNote("Choose a photo under 24 megapixels.");
        return;
      }
      setAsset({ file, image: bitmap });
    }).catch(() => {
      if (!cancelled) setNote("That image could not be opened. Try a JPG, PNG or WebP.");
    });
    return () => { cancelled = true; image?.close(); };
  }, [file]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0a0a0a";
    ctx.fillRect(0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    if (visibleAsset) {
      const crop = coverCrop(visibleAsset.width, visibleAsset.height);
      ctx.drawImage(visibleAsset, crop.x, crop.y, crop.width, crop.height, 0, 0, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
    }
    if (title.trim()) {
      ctx.font = "bold 78px system-ui, sans-serif";
      const lines = wrapThumbnailTitle(title, (line) => ctx.measureText(line).width, 1030);
      if (!lines) { setReady(false); return; }
      const height = 96 * lines.length + 30;
      ctx.fillStyle = "#ffe600";
      ctx.fillRect(64, 720 - height - 64, 1152, height);
      ctx.fillStyle = "#000";
      ctx.textBaseline = "top";
      lines.forEach((line, index) => ctx.fillText(line, 104, 720 - height - 49 + index * 96));
    }
    setReady(Boolean((!file || visibleAsset) && (visibleAsset || title.trim())));
  }, [file, visibleAsset, title]);

  function download() {
    canvas.current?.toBlob((blob) => {
      if (!blob) { setDownloadStatus("Could not export the image."); return; }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "thumbnail-safi.png";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadStatus("PNG export started.");
    }, "image/png");
  }

  return <section className="space-y-5">
    <header><h1 className="font-display text-3xl font-bold">Thumbnail Safi</h1>
      <p className="mt-2 text-sm text-[#57564e]">Make a 16:9 thumbnail and export a 1280 × 720 PNG. Your image stays in this browser.</p>
    </header>
    <div className="grid gap-4 rounded-md border-2 p-4">
      <label className="grid gap-1 text-sm font-semibold">Background photo (optional)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
          const next = event.currentTarget.files?.[0];
          if (!next) return;
          setNote(""); setDownloadStatus("");
          if (!allowedTypes.has(next.type) || next.size > maxFileBytes) {
            setNote("Choose a JPG, PNG or WebP no larger than 12 MB.");
            event.currentTarget.value = "";
            return;
          }
          setAsset(null); setReady(false); setFile(next);
        }} />
      </label>
      {file && <button type="button" className="text-left text-sm underline" onClick={() => {
        setFile(null); setAsset(null); setNote(""); setDownloadStatus("");
      }}>Remove background</button>}
      <label className="grid gap-1 text-sm font-semibold">Thumbnail title
        <input className="rounded border p-2" value={title} maxLength={105}
          placeholder="Write a short, readable title"
          onChange={(event) => { setTitle(event.currentTarget.value); setDownloadStatus(""); }} />
      </label>
      {note && <p role="status">{note}</p>}
      <canvas ref={canvas} width={THUMBNAIL_WIDTH} height={THUMBNAIL_HEIGHT}
        className="w-full rounded border" aria-label="16:9 thumbnail preview" />
      {!note && title.trim() && !ready && (!file || visibleAsset) && <p role="status">Shorten the title so it fits in three lines.</p>}
      <button type="button" disabled={!ready} onClick={download}
        className="w-fit rounded bg-black px-4 py-2 font-semibold text-[#ffe600] disabled:opacity-40">Download PNG</button>
      <p role="status">{downloadStatus}</p>
    </div>
    <CreatorMetadata overlayTitle={title} />
  </section>;
}
