import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Event from "@/models/Event";

export const dynamic = "force-dynamic";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getEventId(context: RouteContext) {
  const { id } = await context.params;
  return id;
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function GET(_request: Request, context: RouteContext) {
  let eventSlug = "";

  try {
    eventSlug = decodeURIComponent(await getEventId(context));
  } catch {
    return NextResponse.json({ error: "Invalid event slug" }, { status: 400, headers: corsHeaders });
  }

  if (!eventSlug.trim()) {
    return NextResponse.json({ error: "Invalid event slug" }, { status: 400, headers: corsHeaders });
  }

  try {
    await connectToDatabase();
    const event = await Event.findOne({ slug: eventSlug }).lean();

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404, headers: corsHeaders });
    }

    return NextResponse.json(event, {
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("Failed to fetch event by slug:", error);
    return NextResponse.json({ error: "Failed to fetch event" }, { status: 500, headers: corsHeaders });
  }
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
