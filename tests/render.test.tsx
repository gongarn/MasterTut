import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteRenderer } from "@/components/site/site-renderer";
import { makeProject, makeSite } from "./fixture";

afterEach(cleanup);

const layouts = ["portfolio", "trust", "price"] as const;

describe("public layouts", () => {
  it.each(layouts)("renders %s with a single object", (layout) => {
    const { container } = render(<SiteRenderer site={makeSite({ design: { layout } })} />);
    expect(screen.getAllByText("Ремонт").length).toBeGreaterThan(0);
    expect(screen.getAllByText("+7 900 000-00-01").length).toBeGreaterThan(0);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getAllByText("Объект 1").length).toBeGreaterThan(0);
  });

  it.each(layouts)("renders %s with twelve objects", (layout) => {
    const projects = Array.from({ length: 12 }, (_, index) => makeProject(index));
    const { container } = render(<SiteRenderer site={makeSite({ design: { layout }, projects })} />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    for (const project of projects) expect(screen.getAllByText(project.title).length).toBeGreaterThan(0);
  });

  it.each(layouts)("shows an initials placeholder for a %s object without a cover", (layout) => {
    const project = makeProject(0, { title: "Дом в Восточный", coverUrl: "" });
    const { container } = render(<SiteRenderer site={makeSite({ design: { layout }, projects: [project] })} />);
    const placeholder = container.querySelector('[data-testid="project-placeholder"]');
    expect(placeholder?.textContent).toBe("ДВ");
    expect(container.querySelectorAll('img[src=""]')).toHaveLength(0);
    expect(screen.getAllByText("Дом в Восточный").length).toBeGreaterThan(0);
  });

  it("renders objects without a before/after pair and without budgets", () => {
    const project = makeProject(0, { beforeUrl: null, afterUrl: null, budgetFrom: null, budgetTo: null, areaM2: null });
    const { container } = render(<SiteRenderer site={makeSite({ projects: [project] })} />);
    expect(screen.getByText("Бюджет по смете")).toBeTruthy();
    expect(container.querySelector('[data-testid="before-after-slider"]')).toBeNull();
  });
});
