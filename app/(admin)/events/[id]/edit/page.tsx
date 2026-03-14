import mongoose from "mongoose";
import { notFound } from "next/navigation";
import EventForm from "@/app/(admin)/_components/event-form";
import { connectToDatabase } from "@/lib/mongodb";
import Event from "@/models/Event";

type EditPageProps = {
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
  category:
    | "Sports"
    | "Competitions"
    | "Talksessions"
    | "Workshops"
    | "Informals"
    | "Culturals";
};

export default async function EditEventPage({ params }: EditPageProps) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();

  const event = (await Event.findById(id).lean()) as EventLean | null;

  if (!event) {
    notFound();
  }

  return (
    <section className="space-y-2">
      <h2 className="text-2xl font-bold text-slate-900">Edit Event</h2>
      <p className="text-sm text-slate-600">Update event details and save changes.</p>
      <EventForm
        mode="edit"
        eventId={event._id.toString()}
        initialData={{
          slug: event.slug,
          title: event.title,
          tagline: event.tagline,
          description: event.description,
          image: event.image,
          date: event.date,
          time: event.time,
          venue: event.venue,
          regFee: event.regFee,
          prizePool: event.prizePool ?? "",
          registrationLink: event.registrationLink,
          instagram: event.instagram,
          coordinators: event.coordinators?.map((coordinator) => ({
            name: coordinator.name ?? "",
            phone: coordinator.phone ?? "",
          })),
          category: event.category,
        }}
      />
    </section>
  );
}
