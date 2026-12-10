import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PlanBadge } from "./PlanBadge";
import { FIXTURE_PLANS } from "../../test/help-article-fixture";

/*
 * v2.65.0 (HELP PAGES P-6), PlanBadge as R-20 item 2 rules it: the pill always reads "Included in: Rates"; a reader
 * without the plan (plan known) also gets "Part of the Rates plan. You're on Signature." and one "See plans" link; an
 * unknown plan gets the pill only, never a guess and never a lock.
 */

afterEach(cleanup);
const RATES = FIXTURE_PLANS.filter((p) => p.key === "rates");
const badge = (userPlanKeys: string[] | null) =>
  render(<PlanBadge plans={RATES} allPlans={FIXTURE_PLANS} userPlanKeys={userPlanKeys} seePlansHref="/dashboard/upgrade" />);

describe("PlanBadge", () => {
  it("unlocked (the reader has Rates): the pill only", () => {
    const { container } = badge(["rates"]);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.queryByText(/Part of the/)).toBeNull();
    expect(screen.queryByRole("link", { name: "See plans" })).toBeNull();
    expect(container.querySelector("[data-plan-status]")?.getAttribute("data-plan-status")).toBe("included");
  });

  it("locked (the reader is on Signature): the pill stays 'Included in: Rates' and the plan line shows with one See plans link", () => {
    const { container } = badge(["signature"]);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.getByText("Part of the Rates plan. You're on Signature.")).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("See plans");
    expect(links[0]).toHaveAttribute("href", "/dashboard/upgrade");
    expect(container.querySelector("[data-plan-status]")?.getAttribute("data-plan-status")).toBe("not-included");
  });

  it("null (the app doesn't know the reader's plan): the pill only, no line, no link", () => {
    badge(null);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.queryByText(/Part of the/)).toBeNull();
    expect(screen.queryByText(/You're on/)).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("a plan the bundle can't name: the line is left out, never a guess", () => {
    badge(["rates-plus"]);
    expect(screen.getByText("Included in: Rates")).toBeInTheDocument();
    expect(screen.queryByText(/Part of the/)).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("text plus an icon, never colour alone", () => {
    badge(["signature"]);
    const pill = screen.getByText("Included in: Rates");
    expect(pill.querySelector("svg[aria-hidden='true']")).not.toBeNull();
  });

  it("a See plans address we won't link keeps the words and drops the link", () => {
    render(<PlanBadge plans={RATES} allPlans={FIXTURE_PLANS} userPlanKeys={["signature"]} seePlansHref="javascript:alert(1)" />);
    expect(screen.getByText("Part of the Rates plan. You're on Signature.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("every word is a copy key", () => {
    render(
      <PlanBadge
        plans={RATES}
        allPlans={FIXTURE_PLANS}
        userPlanKeys={["signature"]}
        seePlansHref="/p"
        copy={{ includedIn: (n) => `Comes with ${n.join("+")}`, seePlans: "Compare plans", partOf: () => "Part.", youreOn: () => "Yours." }}
      />,
    );
    expect(screen.getByText("Comes with Rates")).toBeInTheDocument();
    expect(screen.getByText("Part. Yours.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Compare plans" })).toBeInTheDocument();
  });
});
