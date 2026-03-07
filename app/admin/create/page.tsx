import { redirect } from "next/navigation";

export default function LegacyCreatePage() {
  redirect("/admin/events/create");
}
