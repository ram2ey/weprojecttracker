export type ProjectStatus =
  "Planned" | "Ongoing" | "Completed" | "Delayed" | "Suspended" | "Cancelled";
// Ongoing work is amber and finished work green (1 Dec 2026). Planned stays
// neutral; Delayed, Suspended and Cancelled are red so they stand apart from
// ongoing work.
export function statusTone(
  status: string,
): "green" | "amber" | "red" | "neutral" {
  return status === "Completed"
    ? "green"
    : status === "Ongoing"
      ? "amber"
      : status === "Planned"
        ? "neutral"
        : "red";
}
