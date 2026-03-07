"use client";

import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from "react";
import {
  EVENT_CATEGORIES,
  type EventCategory,
  type EventCoordinatorInput,
  type EventInput,
} from "@/lib/event-constants";

type EventFormMode = "create" | "edit";

interface EventFormProps {
  mode: EventFormMode;
  eventId?: string;
  initialData?: Partial<EventInput>;
}

const DEFAULT_COORDINATOR: EventCoordinatorInput = {
  name: "",
  phone: "",
};

const DEFAULT_FORM_VALUES: EventInput = {
  slug: "",
  title: "",
  tagline: "",
  description: "",
  image: "",
  date: "",
  time: "",
  venue: "",
  regFee: "",
  prizePool: "",
  registrationLink: "",
  instagram: "",
  coordinators: [],
  category: EVENT_CATEGORIES[0],
};

function normalizeString(value: string | null | undefined) {
  return (value ?? "").trim();
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TWENTY_FOUR_HOUR_TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const TWELVE_HOUR_TIME_REGEX = /^(1[0-2]|0?[1-9]):([0-5]\d)\s*([APap][Mm])$/;

function toDateInputValue(value: string | null | undefined) {
  const normalized = normalizeString(value);

  if (!normalized) {
    return "";
  }

  if (ISO_DATE_REGEX.test(normalized)) {
    return normalized;
  }

  const parsedDate = new Date(normalized);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toISOString().slice(0, 10);
}

function toTimeInputValue(value: string | null | undefined) {
  const normalized = normalizeString(value);

  if (!normalized) {
    return "";
  }

  const twentyFourHourMatch = normalized.match(TWENTY_FOUR_HOUR_TIME_REGEX);
  if (twentyFourHourMatch) {
    return `${twentyFourHourMatch[1]}:${twentyFourHourMatch[2]}`;
  }

  const twelveHourMatch = normalized.match(TWELVE_HOUR_TIME_REGEX);
  if (twelveHourMatch) {
    let hour = Number(twelveHourMatch[1]) % 12;
    const isPm = twelveHourMatch[3].toLowerCase() === "pm";

    if (isPm) {
      hour += 12;
    }

    return `${hour.toString().padStart(2, "0")}:${twelveHourMatch[2]}`;
  }

  return "";
}

function mapInitialData(initialData?: Partial<EventInput>): EventInput {
  if (!initialData) {
    return DEFAULT_FORM_VALUES;
  }

  return {
    ...DEFAULT_FORM_VALUES,
    ...initialData,
    date: toDateInputValue(initialData.date),
    time: toTimeInputValue(initialData.time),
    category: (initialData.category as EventCategory | undefined) ?? EVENT_CATEGORIES[0],
    coordinators: Array.isArray(initialData.coordinators)
      ? initialData.coordinators.map((coordinator) => ({
          name: coordinator.name ?? "",
          phone: coordinator.phone ?? "",
        }))
      : [],
  };
}

type CloudinaryUploadResponse = {
  secure_url?: string;
  error?: {
    message?: string;
  };
};

async function uploadImageToCloudinary(
  file: File,
  cloudName: string,
  uploadPreset: string,
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  const responseBody = (await response.json().catch(() => null)) as CloudinaryUploadResponse | null;

  if (!response.ok || !responseBody?.secure_url) {
    throw new Error(responseBody?.error?.message ?? "Failed to upload image to Cloudinary.");
  }

  return responseBody.secure_url;
}

export default function EventForm({ mode, eventId, initialData }: EventFormProps) {
  const router = useRouter();
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

  const [formValues, setFormValues] = useState<EventInput>(() => mapInitialData(initialData));
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [selectedImagePreviewUrl, setSelectedImagePreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedImageFile) {
      setSelectedImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImageFile);
    setSelectedImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedImageFile]);

  const submitButtonLabel = useMemo(() => {
    if (isSubmitting) {
      return mode === "create" ? "Creating..." : "Saving...";
    }

    return mode === "create" ? "Create Event" : "Save Changes";
  }, [isSubmitting, mode]);
  const cancelHref = mode === "edit" && eventId ? `/admin/events/${eventId}` : "/admin/dashboard";

  const previewImageSource = selectedImagePreviewUrl ?? formValues.image;

  function updateField<K extends keyof EventInput>(field: K, value: EventInput[K]) {
    setFormValues((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function addCoordinator() {
    setFormValues((previous) => ({
      ...previous,
      coordinators: [...previous.coordinators, { ...DEFAULT_COORDINATOR }],
    }));
  }

  function removeCoordinator(index: number) {
    setFormValues((previous) => ({
      ...previous,
      coordinators: previous.coordinators.filter((_, coordinatorIndex) => coordinatorIndex !== index),
    }));
  }

  function updateCoordinator(index: number, field: keyof EventCoordinatorInput, value: string) {
    setFormValues((previous) => ({
      ...previous,
      coordinators: previous.coordinators.map((coordinator, coordinatorIndex) => {
        if (coordinatorIndex !== index) return coordinator;

        return {
          ...coordinator,
          [field]: value,
        };
      }),
    }));
  }

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setSelectedImageFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const payload: EventInput = {
      slug: normalizeString(formValues.slug),
      title: normalizeString(formValues.title),
      tagline: normalizeString(formValues.tagline),
      description: normalizeString(formValues.description),
      image: normalizeString(formValues.image),
      date: normalizeString(formValues.date),
      time: normalizeString(formValues.time),
      venue: normalizeString(formValues.venue),
      regFee: normalizeString(formValues.regFee),
      prizePool: normalizeString(formValues.prizePool ?? ""),
      registrationLink: normalizeString(formValues.registrationLink),
      instagram: normalizeString(formValues.instagram),
      coordinators: formValues.coordinators
        .map((coordinator) => ({
          name: normalizeString(coordinator.name),
          phone: normalizeString(coordinator.phone),
        }))
        .filter((coordinator) => coordinator.name && coordinator.phone),
      category: formValues.category,
    };

    if (!payload.slug || !payload.title || !payload.description || !payload.date) {
      setError("Please fill all required fields.");
      return;
    }

    if (mode === "edit" && !eventId) {
      setError("Missing event ID for update.");
      return;
    }

    if (selectedImageFile && (!cloudName || !uploadPreset)) {
      setError(
        "Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.",
      );
      return;
    }

    if (mode === "create" && !selectedImageFile && !payload.image) {
      if (!isCloudinaryConfigured) {
        setError(
          "Cloudinary is not configured. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.",
        );
      } else {
        setError("Please select an event image.");
      }
      return;
    }

    setIsSubmitting(true);

    try {
      if (selectedImageFile && cloudName && uploadPreset) {
        const uploadedImageUrl = await uploadImageToCloudinary(
          selectedImageFile,
          cloudName,
          uploadPreset,
        );

        payload.image = normalizeString(uploadedImageUrl);
        updateField("image", payload.image);
      }

      if (!payload.image) {
        throw new Error("Image upload failed. Please try again.");
      }

      const endpoint = mode === "create" ? "/api/events" : `/api/events/${eventId}`;
      const method = mode === "create" ? "POST" : "PUT";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const responseBody = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;

        throw new Error(responseBody?.error ?? "Request failed");
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Something went wrong";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Title *</span>
          <input
            required
            value={formValues.title}
            onChange={(event) => updateField("title", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Robo Race"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Slug *</span>
          <input
            required
            value={formValues.slug}
            onChange={(event) => updateField("slug", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="robo-race"
          />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-slate-700">Tagline</span>
          <input
            value={formValues.tagline}
            onChange={(event) => updateField("tagline", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Build fast. Think faster."
          />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium text-slate-700">Description *</span>
          <textarea
            required
            value={formValues.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={5}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Describe the event format, rounds, and key details."
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Category *</span>
          <select
            value={formValues.category}
            onChange={(event) => updateField("category", event.target.value as EventCategory)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
          >
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Date *</span>
          <input
            required
            type="date"
            value={formValues.date}
            onChange={(event) => updateField("date", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Time</span>
          <input
            type="time"
            step={60}
            value={formValues.time}
            onChange={(event) => updateField("time", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Venue</span>
          <input
            value={formValues.venue}
            onChange={(event) => updateField("venue", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Main Auditorium"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Registration Fee</span>
          <input
            value={formValues.regFee}
            onChange={(event) => updateField("regFee", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Rs. 200"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Prize Pool</span>
          <input
            value={formValues.prizePool ?? ""}
            onChange={(event) => updateField("prizePool", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Rs. 10,000"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Registration Link</span>
          <input
            value={formValues.registrationLink}
            onChange={(event) => updateField("registrationLink", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="https://example.com/register"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Instagram</span>
          <input
            value={formValues.instagram}
            onChange={(event) => updateField("instagram", event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="https://instagram.com/yourfest"
          />
        </label>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Event Poster</h2>
            <p className="text-sm text-slate-600">
              Select from your device. The image uploads to Cloudinary when you submit.
            </p>
          </div>
        </div>

        {!isCloudinaryConfigured ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
            Add <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> and <code>NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET</code> in `.env.local`.
          </p>
        ) : null}

        <div className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Image File {mode === "create" ? "*" : ""}</span>
          <div className="flex items-center gap-3">
            <label
              htmlFor="event-image-file"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm font-medium text-cyan-700 transition hover:border-cyan-300 hover:bg-cyan-100"
            >
              <ImagePlus className="h-4 w-4" />
              Choose Image
            </label>

            <input
              id="event-image-file"
              type="file"
              accept="image/*"
              onChange={handleImageSelection}
              disabled={!isCloudinaryConfigured || isSubmitting}
              className="sr-only"
            />

            <span className="text-sm text-slate-600">
              {selectedImageFile ? selectedImageFile.name : "No file selected"}
            </span>
          </div>
        </div>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-700">Stored Image URL *</span>
          <input
            value={formValues.image}
            readOnly
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
            placeholder="Filled automatically after successful upload"
          />
        </label>

        {previewImageSource ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewImageSource}
            alt="Event preview"
            className="h-44 w-full rounded-lg border border-slate-200 object-cover"
          />
        ) : null}
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Coordinators</h2>
            <p className="text-sm text-slate-600">Add one or more event coordinators (name + phone).</p>
          </div>

          <button
            type="button"
            onClick={addCoordinator}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
          >
            <Plus className="h-4 w-4" />
            Add Coordinator
          </button>
        </div>

        {formValues.coordinators.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-sm text-slate-600">
            No coordinators added yet.
          </p>
        ) : (
          <div className="space-y-3">
            {formValues.coordinators.map((coordinator, index) => (
              <div key={index} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-[1fr_1fr_auto]">
                <input
                  value={coordinator.name}
                  onChange={(event) => updateCoordinator(index, "name", event.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
                  placeholder="Coordinator name"
                />
                <input
                  value={coordinator.phone}
                  onChange={(event) => updateCoordinator(index, "phone", event.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-cyan-300 transition focus:border-cyan-500 focus:ring-2"
                  placeholder="Phone number"
                />
                <button
                  type="button"
                  onClick={() => removeCoordinator(index)}
                  className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:border-red-300 hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {mode === "edit" ? (
          <Link
            href={cancelHref}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
          >
            Cancel
          </Link>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitButtonLabel}
        </button>
      </div>
    </form>
  );
}
