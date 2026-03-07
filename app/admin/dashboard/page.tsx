import { CalendarDays, Eye, MapPin, PencilLine, PlusCircle } from "lucide-react";
import Link from "next/link";
import DeleteEventButton from "@/app/admin/_components/delete-event-button";
import { connectToDatabase } from "@/lib/mongodb";
import Event from "@/models/Event";

export const dynamic = "force-dynamic";

type DashboardEvent = {
  _id: { toString: () => string };
  title: string;
  slug: string;
  category: string;
  date: string;
  venue?: string;
};

export default async function DashboardPage() {
  await connectToDatabase();

  const rawEvents = (await Event.find({})
    .sort({ createdAt: -1 })
    .lean()) as DashboardEvent[];

  const events = rawEvents.map((event) => ({
    ...event,
    id: event._id.toString(),
  }));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Event Dashboard</h2>
          <p className="text-sm text-slate-600">Manage all tech fest events from one place.</p>
        </div>

        <Link
          href="/admin/events/create"
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Event
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <p className="text-sm text-slate-600">No events available yet. Create your first event.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Event
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Date / Venue
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{event.title}</p>
                    <p className="text-xs text-slate-500">/{event.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{event.category}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{event.venue || "Venue TBD"}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/events/${event.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                      <Link
                        href={`/admin/events/${event.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
                      >
                        <PencilLine className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <DeleteEventButton eventId={event.id} title={event.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
