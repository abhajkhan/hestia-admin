import EventForm from "@/app/(admin)/_components/event-form";

export default function CreateEventPage() {
  return (
    <section className="space-y-2">
      <h2 className="text-2xl font-bold text-slate-900">Create Event</h2>
      <p className="text-sm text-slate-600">Fill in event details and publish to the public API.</p>
      <EventForm mode="create" />
    </section>
  );
}
