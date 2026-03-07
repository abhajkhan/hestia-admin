import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Event from "@/models/Event";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getEventId(context: RouteContext) {
  const { id } = await context.params;
  return id;
}

function validateObjectId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  return null;
}

async function ensureAuthenticated() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authError = await ensureAuthenticated();
  if (authError) return authError;

  const eventId = await getEventId(context);
  const idError = validateObjectId(eventId);
  if (idError) return idError;

  try {
    await connectToDatabase();
    const deletedEvent = await Event.findByIdAndDelete(eventId);

    if (!deletedEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, id: eventId });
  } catch (error) {
    console.error("Failed to delete event:", error);
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 });
  }
}

async function updateEvent(request: Request, context: RouteContext) {
  const authError = await ensureAuthenticated();
  if (authError) return authError;

  const eventId = await getEventId(context);
  const idError = validateObjectId(eventId);
  if (idError) return idError;

  try {
    await connectToDatabase();
    const body = await request.json();

    const updatedEvent = await Event.findByIdAndUpdate(eventId, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(updatedEvent);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 },
      );
    }

    console.error("Failed to update event:", error);
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  return updateEvent(request, context);
}

export async function PATCH(request: Request, context: RouteContext) {
  return updateEvent(request, context);
}
