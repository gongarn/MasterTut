import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BeforeAfter } from "@/components/site/before-after";

afterEach(cleanup);

describe("before/after slider", () => {
  it("renders a draggable comparison when both photos exist", () => {
    const { container, getAllByRole } = render(
      <BeforeAfter before="/before.webp" after="/after.webp" alt="Ремонт кухни" />,
    );
    const slider = container.querySelector('[data-testid="before-after-slider"]');
    expect(slider?.getAttribute("type")).toBe("range");
    expect(getAllByRole("slider")).toHaveLength(1);
    expect(container.querySelectorAll("img")).toHaveLength(2);
  });

  it("renders a plain image when only one photo exists", () => {
    const { container } = render(<BeforeAfter before={null} after="/after.webp" alt="Ремонт кухни" />);
    expect(container.querySelector('[data-testid="before-after-slider"]')).toBeNull();
    expect(container.querySelectorAll("img")).toHaveLength(1);
  });
});
