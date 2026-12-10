import * as React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createHelpSearch } from "@rello-platform/help-content/search";
import { HelpSearch, type HelpSearchProps } from "./HelpSearch";
import { HELP_HOME_CSS } from "../help-center-home/help-home-styles";
import { HOME_TOPICS, fixtureSearch } from "../../test/help-home-fixture";

/*
 * v2.66.0 (HELP PAGES P-7), HelpSearch (platform spec §4.5; approved M1 and M3; R-10, R-34): the combobox and its
 * keyboard, the live results count, <mark>, the M3 zero-result words, and onZeroResults: once per distinct query, on
 * Enter or blur, only for help-content's "no-match" with 2 or more characters, never per keystroke.
 */

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const ID = { clientEventId: expect.stringMatching(/^[A-Za-z0-9_-]{8,100}$/) };
const topicTitle = (key: string) => HOME_TOPICS.find((t) => t.key === key)?.title ?? null;

function setup(over: Partial<HelpSearchProps> = {}) {
  const props: HelpSearchProps = { search: fixtureSearch(), onPick: vi.fn(), topicTitle, onZeroResults: vi.fn(), ...over };
  const user = userEvent.setup();
  render(
    <>
      <HelpSearch {...props} />
      <button type="button">elsewhere</button>
    </>,
  );
  const box = screen.getByRole("combobox", { name: "Search the Help Center" }) as HTMLInputElement;
  return { props, user, box };
}

describe("HelpSearch — the combobox (M1)", () => {
  it("role combobox, aria-expanded false and aria-controls naming the listbox before anything is typed", () => {
    const { box } = setup();
    expect(box).toHaveAttribute("aria-expanded", "false");
    expect(box).toHaveAttribute("aria-autocomplete", "list");
    const listId = box.getAttribute("aria-controls")!;
    expect(document.getElementById(listId)).toHaveAttribute("role", "listbox");
    expect(box).toHaveAttribute("placeholder", "What do you need help with?");
  });

  it("results as you type: options with the topic, the matched words in <mark>, the count in a live region", async () => {
    const { user, box } = setup();
    await user.type(box, "website rates");
    expect(box).toHaveAttribute("aria-expanded", "true");
    const list = screen.getByRole("listbox");
    const opts = within(list).getAllByRole("option");
    expect(opts).toHaveLength(1);
    expect(opts[0]).toHaveTextContent("Put your rates on your website");
    expect(opts[0]).toHaveTextContent("Rates");
    expect([...opts[0]!.querySelectorAll("mark")].map((m) => m.textContent)).toEqual(["rates", "website"]);
    const live = screen.getByRole("status");
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(live).toHaveTextContent("1 result");
  });

  it("arrow keys move through the options (wrapping), aria-activedescendant follows, Enter opens the marked one", async () => {
    const { user, box, props } = setup();
    await user.type(box, "rates");
    const opts = screen.getAllByRole("option");
    expect(opts).toHaveLength(3);
    expect(box).not.toHaveAttribute("aria-activedescendant");
    await user.keyboard("{ArrowDown}");
    expect(box).toHaveAttribute("aria-activedescendant", opts[0]!.id);
    expect(opts[0]).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(box).toHaveAttribute("aria-activedescendant", opts[0]!.id);
    await user.keyboard("{ArrowUp}");
    expect(box).toHaveAttribute("aria-activedescendant", opts[2]!.id);
    expect(opts[2]).toHaveAttribute("aria-selected", "true");
    expect(opts[0]).toHaveAttribute("aria-selected", "false");
    await user.keyboard("{Enter}");
    expect(props.onPick).toHaveBeenCalledWith("set-the-sample-borrower");
    expect(props.onZeroResults).not.toHaveBeenCalled();
  });

  it("Escape closes the list; a second Escape clears the box", async () => {
    const { user, box } = setup();
    await user.type(box, "rates");
    expect(box).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(box).toHaveAttribute("aria-expanded", "false");
    expect(box.value).toBe("rates");
    await user.keyboard("{Escape}");
    expect(box.value).toBe("");
  });

  it("an Escape it uses doesn't reach a bubble around it (HelpBubble closes on Esc)", async () => {
    const onOuter = vi.fn();
    const user = userEvent.setup();
    render(
      <div onKeyDown={(e) => e.key === "Escape" && onOuter()}>
        <HelpSearch search={fixtureSearch()} onPick={vi.fn()} topicTitle={topicTitle} />
      </div>,
    );
    await user.type(screen.getByRole("combobox"), "rates");
    await user.keyboard("{Escape}");
    expect(onOuter).not.toHaveBeenCalled();
  });

  it("HA-322 inline (the bubble's layout): the first Escape closes the list, the second clears; neither reaches an enclosing handler while the box holds text", async () => {
    const onOuter = vi.fn();
    const onWindow = vi.fn();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onWindow(); // HelpBubble.tsx closes on this
    window.addEventListener("keydown", onKey);
    try {
      const user = userEvent.setup();
      render(
        <div onKeyDown={(e) => e.key === "Escape" && onOuter()}>
          <HelpSearch search={fixtureSearch()} onPick={vi.fn()} topicTitle={topicTitle} layout="inline" />
        </div>,
      );
      const box = screen.getByRole("combobox") as HTMLInputElement;
      await user.type(box, "website rates");
      expect(box).toHaveAttribute("aria-expanded", "true");
      await user.keyboard("{Escape}");
      expect(box.value).toBe("website rates");
      expect(box).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByRole("option")).toBeNull();
      await user.keyboard("{Escape}");
      expect(box.value).toBe("");
      expect(onOuter).not.toHaveBeenCalled();
      expect(onWindow).not.toHaveBeenCalled();
      // Control: an empty box lets Escape through (both instruments can see one).
      await user.keyboard("{Escape}");
      expect(onOuter).toHaveBeenCalledTimes(1);
      expect(onWindow).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener("keydown", onKey);
    }
  });

  it("inline: typing, or an arrow key, after an Escape shows the results again", async () => {
    const user = userEvent.setup();
    render(<HelpSearch search={fixtureSearch()} onPick={vi.fn()} topicTitle={topicTitle} layout="inline" />);
    const box = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(box, "rates");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("option")).toBeNull();
    await user.keyboard(" "); // "rates " still finds the same three
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("option")).toBeNull();
    await user.keyboard("{ArrowDown}");
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(box).toHaveAttribute("aria-activedescendant", screen.getAllByRole("option")[0]!.id);
  });

  it("inline: the zero-result words close on the first Escape as well (the 'list' is whatever shows under the box)", async () => {
    const user = userEvent.setup();
    const onOuter = vi.fn();
    render(
      <div onKeyDown={(e) => e.key === "Escape" && onOuter()}>
        <HelpSearch search={fixtureSearch()} onPick={vi.fn()} topicTitle={topicTitle} layout="inline" />
      </div>,
    );
    const box = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(box, "wixx");
    expect(screen.getByText(/Nothing matches/, { selector: ".rhs-zero" })).toBeVisible();
    await user.keyboard("{Escape}");
    expect(box.value).toBe("wixx");
    expect(screen.queryByText(/Nothing matches/, { selector: ".rhs-zero" })).toBeNull();
    await user.keyboard("{Escape}");
    expect(box.value).toBe("");
    expect(onOuter).not.toHaveBeenCalled();
  });

  it("a click on an option picks it", async () => {
    const { user, box, props } = setup();
    await user.type(box, "signture");
    await user.click(screen.getByRole("option", { name: /Create and design your email signature/ }));
    expect(props.onPick).toHaveBeenCalledWith("create-your-signature");
  });

  it("'Try:' chips put their words in the box and search them", async () => {
    const { user, box } = setup({ suggestions: ["website rates", "signature"] });
    expect(screen.getByText("Try:")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "website rates" }));
    expect(box.value).toBe("website rates");
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("44 px targets: the box, the options and the chips", () => {
    expect(HELP_HOME_CSS).toMatch(/\.rhs-box input\{[^}]*min-height:44px/);
    expect(HELP_HOME_CSS).toMatch(/\.rhs-opt\{[^}]*min-height:44px/);
    expect(HELP_HOME_CSS).toMatch(/\.rhs-chip\{[^}]*min-height:44px/);
  });
});

describe("HelpSearch — zero results and onZeroResults (R-10, R-34)", () => {
  it("found nothing: the M3 words, also in the live region", async () => {
    const { user, box } = setup();
    await user.type(box, "wixx");
    const words = 'Nothing matches "wixx" yet. Try other words, or message us and we\'ll answer.';
    expect(screen.getByText(words, { selector: ".rhs-zero" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(words);
    expect(box).toHaveAttribute("aria-expanded", "false");
  });

  it("typing 5 characters that find nothing → 0 calls (never per keystroke)", async () => {
    const { user, box, props } = setup();
    await user.type(box, "zzzzz");
    expect(screen.getByText(/Nothing matches "zzzzz" yet/, { selector: ".rhs-zero" })).toBeInTheDocument();
    expect(props.onZeroResults).toHaveBeenCalledTimes(0);
  });

  it("Enter → one call with the query and a minted clientEventId; the same query again (any case, spaces) → no more", async () => {
    const { user, box, props } = setup();
    await user.type(box, "zzzzz");
    await user.keyboard("{Enter}");
    expect(props.onZeroResults).toHaveBeenCalledTimes(1);
    expect(props.onZeroResults).toHaveBeenCalledWith("zzzzz", ID);
    await user.keyboard("{Enter}");
    await user.tab();
    expect(props.onZeroResults).toHaveBeenCalledTimes(1);
    await user.clear(box);
    await user.type(box, "  ZZZZZ ");
    await user.keyboard("{Enter}");
    expect(props.onZeroResults).toHaveBeenCalledTimes(1);
    await user.clear(box);
    await user.type(box, "qqqq");
    await user.keyboard("{Enter}");
    expect(props.onZeroResults).toHaveBeenCalledTimes(2);
    expect(props.onZeroResults).toHaveBeenLastCalledWith("qqqq", ID);
    const ids = (props.onZeroResults as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[1].clientEventId);
    expect(new Set(ids).size).toBe(2);
  });

  it("blur (focus leaves the box) → one call", async () => {
    const { user, box, props } = setup();
    await user.type(box, "nothing like it");
    expect(props.onZeroResults).not.toHaveBeenCalled();
    await user.tab();
    expect(props.onZeroResults).toHaveBeenCalledTimes(1);
    expect(props.onZeroResults).toHaveBeenCalledWith("nothing like it", ID);
  });

  it("a too-short query is not a miss: 0 calls on Enter or blur", async () => {
    const { user, box, props } = setup();
    await user.type(box, "a");
    await user.keyboard("{Enter}");
    await user.tab();
    await user.click(box);
    await user.clear(box);
    await user.type(box, "  b ");
    await user.keyboard("{Enter}");
    expect(props.onZeroResults).toHaveBeenCalledTimes(0);
    expect(screen.queryByText(/Nothing matches/, { selector: ".rhs-zero" })).toBeNull();
  });

  it("a query with results is not a miss", async () => {
    const { user, box, props } = setup();
    await user.type(box, "rates");
    await user.keyboard("{Enter}");
    await user.tab();
    expect(props.onZeroResults).not.toHaveBeenCalled();
  });

  it("an unreadable index (help-content's own 'unavailable') is not a miss, and says so (R-4)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const search = createHelpSearch({ app: "pathfinder-pro", search: { index: null, options: {} } } as never);
    const { user, box, props } = setup({ search });
    await user.type(box, "rates");
    expect(screen.getByText("Search isn't working right now. Browse the topics, or message us and we'll answer.", { selector: ".rhs-zero" })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    await user.tab();
    expect(props.onZeroResults).not.toHaveBeenCalled();
  });

  it("a search with no reason (a plain empty array) shows the words but reports nothing: only 'no-match' counts", async () => {
    const { user, box, props } = setup({ search: () => [] });
    await user.type(box, "wixx");
    expect(screen.getByText(/Nothing matches "wixx" yet/, { selector: ".rhs-zero" })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(props.onZeroResults).not.toHaveBeenCalled();
  });

  it("a search that throws is logged and reads as unavailable, never as a miss", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { user, box, props } = setup({
      search: () => {
        throw new Error("boom");
      },
    });
    await user.type(box, "rates");
    await user.keyboard("{Enter}");
    expect(props.onZeroResults).not.toHaveBeenCalled();
    expect(err).toHaveBeenCalledWith("[rello-ui.help-search] search threw", expect.anything());
  });

  it("an onZeroResults that throws is logged; the box keeps working", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { user, box } = setup({
      onZeroResults: () => {
        throw new Error("offline");
      },
    });
    await user.type(box, "zzzz");
    await user.keyboard("{Enter}");
    expect(err).toHaveBeenCalledWith("[rello-ui.help-search] onZeroResults threw", expect.anything());
    await user.clear(box);
    await user.type(box, "rates");
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });
});

describe("HelpSearch — inline (M3, inside the bubble)", () => {
  it("results sit in place under 'Results', with no list closing on blur", async () => {
    const user = userEvent.setup();
    render(<HelpSearch search={fixtureSearch()} onPick={vi.fn()} topicTitle={topicTitle} layout="inline" copy={{ label: "Search help", placeholder: "Search help" }} />);
    const box = screen.getByRole("combobox", { name: "Search help" });
    await user.type(box, "rates");
    expect(screen.getByText("Results")).toBeInTheDocument();
    act(() => {
      fireEvent.blur(box);
    });
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });
});
