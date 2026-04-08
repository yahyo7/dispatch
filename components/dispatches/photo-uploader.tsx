"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export type UploaderPhoto = {
  id?: string; // present for existing photos
  fileName: string;
  filePath: string;
};

type Props = {
  photos: UploaderPhoto[];
  onChange: (photos: UploaderPhoto[]) => void;
  onRemoveExisting?: (id: string) => void;
};

export function PhotoUploader({ photos, onChange, onRemoveExisting }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    const next: UploaderPhoto[] = [...photos];
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || "Upload failed");
        next.push({ fileName: json.data.fileName, filePath: json.data.filePath });
      }
      onChange(next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  function remove(idx: number) {
    const photo = photos[idx];
    if (photo.id && onRemoveExisting) onRemoveExisting(photo.id);
    onChange(photos.filter((_, i) => i !== idx));
  }

  return (
    <div>
      <label className="block text-sm font-medium text-brown-800 mb-2">Photos</label>
      <label className="block border-2 border-dashed border-brown-300 rounded-lg p-6 text-center cursor-pointer hover:border-olive-500 hover:bg-cream-100 transition">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading}
        />
        <div className="text-brown-600 text-sm">
          {uploading ? "Uploading..." : "Click to upload photos (JPG, PNG, WebP, HEIC, max 50MB each)"}
        </div>
      </label>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

      {photos.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
          {photos.map((p, idx) => (
            <div key={`${p.filePath}-${idx}`} className="relative aspect-square rounded-md overflow-hidden border border-brown-200">
              <Image src={p.filePath} alt={p.fileName} fill className="object-cover" sizes="200px" />
              <button
                type="button"
                onClick={() => remove(idx)}
                className="absolute top-1 right-1 bg-black/70 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
                aria-label="Remove photo"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      {photos.length > 0 && (
        <div className="mt-3">
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange([])}>
            Clear all
          </Button>
        </div>
      )}
    </div>
  );
}
