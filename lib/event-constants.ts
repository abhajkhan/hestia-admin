export const EVENT_CATEGORIES = [
  "Sports",
  "Competitions",
  "Talksessions",
  "Workshops",
  "Informals",
  "Culturals",
  "Hiwaga",
"Proshow",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface EventCoordinatorInput {
  name: string;
  phone: string;
}

export interface EventInput {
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
  coordinators: EventCoordinatorInput[];
  category: EventCategory;
}
