import { render, screen } from "@testing-library/react";
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { StoreProvider } from "@/lib/store";
import { RelationMap } from "@/components/RelationMap";

describe("RelationMap rendering", () => {
  it("renders branches and a text list with one item per relation kind present", async () => {
    const rootRoute = createRootRoute({ component: () => <StoreProvider><RelationMap domainId="web" /></StoreProvider> });
    const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: ["/"] }) });
    const { container } = render(<RouterProvider router={router} />);
    expect(await screen.findByRole("heading", { name: /HTML/ })).toBeInTheDocument();
    const kinds = Array.from(container.querySelectorAll("li[data-kind]")).map((li) => li.getAttribute("data-kind"));
    expect(kinds).toContain("belongs-to");
    expect(kinds).toContain("prerequisite");
    expect(kinds.filter((k) => k === "works-with")).toHaveLength(1);
  });
});
