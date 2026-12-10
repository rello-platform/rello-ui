import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HelpUnavailable } from "./HelpUnavailable";

/*
 * v2.65.0 (HELP PAGES P-6), HelpUnavailable as R-20 item 3 words it: "Help couldn't load right now." with "Try again"
 * (onRetry) and "Message us" (onMessageUs); with no onMessageUs, the support address the app passes shows instead.
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("HelpUnavailable", () => {
  it("says help couldn't load, with both buttons working", () => {
    const onRetry = vi.fn();
    const onMessageUs = vi.fn();
    render(<HelpUnavailable onRetry={onRetry} onMessageUs={onMessageUs} />);
    expect(screen.getByText("Help couldn't load right now.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Message us" }));
    expect(onMessageUs).toHaveBeenCalledTimes(1);
  });

  it("no onMessageUs: the support address the app passes shows instead, as a mail link", () => {
    render(<HelpUnavailable onRetry={vi.fn()} supportEmail="help@example.com" />);
    expect(screen.queryByRole("button", { name: "Message us" })).toBeNull();
    const link = screen.getByRole("link", { name: "help@example.com" });
    expect(link).toHaveAttribute("href", "mailto:help@example.com");
  });

  it("neither: only Try again, and it is logged", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<HelpUnavailable onRetry={vi.fn()} supportEmail="not an address" />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.queryByRole("link")).toBeNull();
    expect(err).toHaveBeenCalled();
  });

  it("a retry that returns a promise reads 'Trying again…' and can't be pressed twice until it settles", async () => {
    let settle: () => void = () => undefined;
    const onRetry = vi.fn(() => new Promise<void>((r) => (settle = r)));
    render(<HelpUnavailable onRetry={onRetry} onMessageUs={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    const busy = screen.getByRole("button", { name: "Trying again…" });
    expect(busy).toBeDisabled();
    fireEvent.click(busy);
    expect(onRetry).toHaveBeenCalledTimes(1);
    await act(async () => settle());
    expect(screen.getByRole("button", { name: "Try again" })).not.toBeDisabled();
  });

  it("a retry that throws is logged and the button stays usable", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <HelpUnavailable
        onRetry={() => {
          throw new Error("down");
        }}
        onMessageUs={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(err).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Try again" })).not.toBeDisabled();
  });
});
