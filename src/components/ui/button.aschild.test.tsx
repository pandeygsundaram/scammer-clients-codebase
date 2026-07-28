import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "./button";

/**
 * Regression: Button rendered `{loading && <Loader2/>}{children}`, which handed
 * Slot a two-entry array whenever asChild was set, so every asChild call site
 * crashed with "React.Children.only expected to receive a single React element
 * child". The dashboard screens are the first consumers to use asChild.
 */
describe("Button asChild", () => {
  it("renders a single child element through Slot without crashing", () => {
    expect(() =>
      render(
        <Button asChild>
          <a href="/movies/create">New Project</a>
        </Button>,
      ),
    ).not.toThrow();

    const link = screen.getByRole("link", { name: "New Project" });
    expect(link).toHaveAttribute("href", "/movies/create");
    // Button styling must still be forwarded onto the slotted element.
    expect(link.className).toContain("inline-flex");
  });

  it("supports a child with multiple nested children", () => {
    render(
      <Button asChild>
        <a href="/rental/orders">
          <svg data-testid="icon" />
          New Booking
        </a>
      </Button>,
    );

    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveTextContent("New Booking");
  });

  it("still renders the spinner on a normal loading button", () => {
    const { container } = render(<Button loading>Saving</Button>);

    expect(container.querySelector("svg.animate-spin")).not.toBeNull();
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
