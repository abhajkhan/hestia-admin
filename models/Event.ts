import { Schema, model, models, type Model } from "mongoose";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/event-constants";

export interface ICoordinator {
  name: string;
  phone: string;
}

export interface IEvent {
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
  coordinators: ICoordinator[];
  category: EventCategory;
  createdAt?: Date;
  updatedAt?: Date;
}

const CoordinatorSchema = new Schema<ICoordinator>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  {
    _id: false,
  },
);

const EventSchema = new Schema<IEvent>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    tagline: { type: String, trim: true, default: "" },
    description: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, trim: true, default: "" },
    venue: { type: String, trim: true, default: "" },
    regFee: { type: String, trim: true, default: "" },
    prizePool: { type: String, trim: true, default: null },
    registrationLink: { type: String, trim: true, default: "" },
    instagram: { type: String, trim: true, default: "" },
    coordinators: {
      type: [CoordinatorSchema],
      default: [],
    },
    category: {
      type: String,
      enum: EVENT_CATEGORIES,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Event = (models.Event as Model<IEvent>) || model<IEvent>("Event", EventSchema);

export default Event;
