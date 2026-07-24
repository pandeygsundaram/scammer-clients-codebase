import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { RecentActivityCard } from "./RecentActivityCard";
import type { ActivityItem } from "@/features/dashboard";

/**
 * Regression for the "Aura booking for 2026-07-07 06:36:28.223557+00:00" leak.
 * The raw timestamp arrives inside entity.label (the backend description), not
 * the free text, so the card must humanize the label too.
 */
describe("RecentActivityCard", () => {
  const base: ActivityItem = {
    id: "1",
    actor_name: "Jayanth",
    actor_avatar: null,
    action: "booking",
    text: "Booking Created by the Producer",
    entity: {
      type: "orderitem",
      id: "abc",
      label: "Aura booking for 2026-07-07 06:36:28.223557+00:00",
    },
    created_at: "2026-07-07T06:36:28.223557+00:00",
  };

  it("humanizes a raw timestamp embedded in the entity label", () => {
    const { container } = render(<RecentActivityCard items={[base]} />);
    const text = container.textContent ?? "";

    expect(text).not.toContain("06:36:28.223557");
    expect(text).not.toContain("+00:00");
    expect(text).toContain("Aura booking for");
    // Rendered in local time; the FE humanizer omits the year for current-year
    // dates, so assert on the human shape rather than an exact clock or year.
    expect(text).toMatch(/Aura booking for \d{1,2} Jul, \d{1,2}:\d{2} (AM|PM)/);
  });

  it("renders an empty state with no rows", () => {
    const { container } = render(<RecentActivityCard items={[]} />);
    expect(container.textContent).toContain("No activity");
  });
});
