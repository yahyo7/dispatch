"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { TextArea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PhotoUploader, UploaderPhoto } from "./photo-uploader";

type Props = {
  mode: "create" | "edit";
  initial?: {
    id?: string;
    title: string;
    body: string;
    location: string;
    photos: UploaderPhoto[];
  };
};

export function DispatchForm({ mode, initial }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [photos, setPhotos] = useState<UploaderPhoto[]>(initial?.photos ?? []);
  const [removePhotoIds, setRemovePhotoIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !location.trim() || !body.trim()) {
      setError("Please fill in title, location, and body.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "create") {
        const res = await fetch("/api/dispatches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            location,
            body,
            photos: photos.map((p) => ({ fileName: p.fileName, filePath: p.filePath })),
          }),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || "Failed to create");
        router.push(`/dispatches/${json.data.id}`);
        router.refresh();
      } else {
        const newPhotos = photos.filter((p) => !p.id);
        const res = await fetch(`/api/dispatches/${initial!.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            location,
            body,
            newPhotos: newPhotos.map((p) => ({ fileName: p.fileName, filePath: p.filePath })),
            removePhotoIds,
          }),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || "Failed to update");
        router.push(`/dispatches/${initial!.id}`);
        router.refresh();
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="A line that captures the moment..."
        required
      />
      <Input
        label="Location"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="City, Country"
        required
      />
      <TextArea
        label="Your letter"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Dear everyone back home..."
        rows={14}
        required
      />
      <PhotoUploader
        photos={photos}
        onChange={setPhotos}
        onRemoveExisting={(id) => setRemovePhotoIds((prev) => [...prev, id])}
      />

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : mode === "create" ? "Send Dispatch" : "Save Changes"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
