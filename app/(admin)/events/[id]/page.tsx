import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Instagram,
  MapPin,
  PencilLine,
  Tag,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import mongoose from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import Event from "@/models/Event";

type EventViewPageProps = {
  params: Promise<{ id: string }>;
};

type EventLean = {
  _id: { toString: () => string };
  slug: string;
  title: string;
  tagline?: string;
  description: string;
  image: string;
  date: string;
  time?: string;
  venue?: string;
  regFee?: string;
  prizePool?: string | null;
  registrationLink?: string;
  instagram?: string;
  coordinators?: Array<{ name?: string; phone?: string }>;
  category: string;
};

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}

function hasValue(value: string | null | undefined) {
  return Boolean(value?.trim());
}

export default async function ViewEventPage({ params }: EventViewPageProps) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();

  const event = (await Event.findById(id).lean()) as EventLean | null;

  if (!event) {
    notFound();
  }

  const coordinatorCount = event.coordinators?.length ?? 0;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Event Details</h2>
          <p className="text-sm text-slate-600">Review all details before publishing updates.</p>
        </div>
        <div className="inline-flex items-center gap-2">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <Link
            href={`/admin/events/${event._id.toString()}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm font-medium text-cyan-700 transition hover:border-cyan-300 hover:bg-cyan-100"
          >
            <PencilLine className="h-4 w-4" />
            Edit
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          {hasValue(event.image) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={event.image} alt={event.title} className="h-64 w-full object-cover sm:h-80" />
          ) : (
            <div className="flex h-64 items-center justify-center bg-slate-100 text-sm text-slate-500 sm:h-80">
              No event image
            </div>
          )}
          <div className="space-y-4 p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">{event.category}</p>
              <h3 className="text-2xl font-bold text-slate-900">{event.title}</h3>
              {hasValue(event.tagline) ? <p className="mt-1 text-slate-600">{event.tagline}</p> : null}
              <p className="mt-2 text-xs text-slate-500">/{event.slug}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900">Description</h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {event.description}
              </p>
            </div>
          </div>
        </article>

        <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Quick Facts</h4>
          <div className="space-y-2 text-sm text-slate-700">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-500" />
              <span>{formatDate(event.date)}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-500" />
              <span>{hasValue(event.venue) ? event.venue : "Venue TBD"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-slate-500" />
              <span>{hasValue(event.time) ? event.time : "Time TBD"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-slate-500" />
              <span>{hasValue(event.regFee) ? event.regFee : "Free / Not specified"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-slate-500" />
              <span>{hasValue(event.prizePool) ? event.prizePool : "Not specified"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-500" />
              <span>
                {coordinatorCount} coordinator{coordinatorCount === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          {hasValue(event.registrationLink) ? (
            <Link
              href={event.registrationLink!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-cyan-700 transition hover:text-cyan-600"
            >
              Registration Link
              <ExternalLink className="h-4 w-4" />
            </Link>
          ) : null}

          {hasValue(event.instagram) ? (
            <Link
              href={event.instagram!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-pink-700 transition hover:text-pink-600"
            >
              Instagram
              <Instagram className="h-4 w-4" />
            </Link>
          ) : null}
        </aside>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Coordinators</h4>
        {!event.coordinators || event.coordinators.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">No coordinators added.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Phone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {event.coordinators.map((coordinator, index) => (
                  <tr key={`${coordinator.name ?? "coordinator"}-${index}`}>
                    <td className="px-3 py-2 text-slate-800">{coordinator.name || "-"}</td>
                    <td className="px-3 py-2 text-slate-700">{coordinator.phone || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
