import * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BuilderTopCard, type BuilderSaveStatus, type BuilderTopCardProps } from "./BuilderTopCard";

/**
 * S-34 (prompt 2701): the shared builder top card in the signature's look (PFP b67f802d SignatureEditor.tsx):
 * "Load <things>" (Duplicate last), "<Thing> name", "+ New <thing>", the save status. Every word from props.
 */

const ITEMS = [
  { id: "a", label: "Classic" },
  { id: "b", label: "Jumbo" },
  { id: "c", label: "Spring promo" },
];

type HarnessProps = Partial<BuilderTopCardProps>;

function Harness(props: HarnessProps) {
  const [name, setName] = React.useState(props.name ?? "Jumbo");
  return (
    <BuilderTopCard
      thing="signature"
      things="signatures"
      items={ITEMS}
      selectedId="b"
      onSelect={vi.fn()}
      onDuplicate={vi.fn()}
      onNew={vi.fn()}
      status={{ kind: "saved" }}
      {...props}
      name={name}
      onNameChange={(v) => {
        props.onNameChange?.(v);
        setName(v);
      }}
    />
  );
}

const loadButton = () => screen.getByRole("button", { name: /^Load signatures/ });
const openList = () => {
  fireEvent.click(loadButton());
  return screen.getByRole("listbox", { name: "Load signatures" });
};
const status = () => screen.getByRole("status");

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("S-34 — the words come from thing / things", () => {
  it("signature: Load signatures, Signature name, + New signature, the current item on the button", () => {
    render(<Harness />);
    expect(loadButton()).toHaveTextContent("Jumbo");
    expect(screen.getByLabelText("Signature name")).toHaveValue("Jumbo");
    expect(screen.getByRole("button", { name: "New signature" })).toBeInTheDocument();
  });

  it("another builder: Load rate widgets, Rate widget name, + New rate widget", () => {
    render(<Harness thing="rate widget" things="rate widgets" />);
    expect(screen.getByRole("button", { name: /^Load rate widgets/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Rate widget name")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New rate widget" })).toBeInTheDocument();
  });

  it("labels override any word", () => {
    render(
      <Harness
        thing="page"
        things="pages"
        labels={{ load: "Your pages", name: "Page title", new: "Add a page", duplicate: (n) => `Copy of ${n}`, saved: "Saved", placeholder: "Pick one" }}
      />,
    );
    expect(screen.getByRole("button", { name: /^Your pages/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Page title")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add a page" })).toBeInTheDocument();
    expect(status()).toHaveTextContent("Saved");
    fireEvent.click(screen.getByRole("button", { name: /^Your pages/ }));
    expect(screen.getAllByRole("option").at(-1)).toHaveTextContent("Copy of Jumbo");
  });
});

describe("S-34 — Load <things>", () => {
  it("lists the saved items, the current one selected, then 'Duplicate <current name>' as the LAST entry", () => {
    render(<Harness />);
    const list = openList();
    const opts = within(list).getAllByRole("option");
    expect(opts.map((o) => o.textContent)).toEqual(["Classic", "Jumbo", "Spring promo", "Duplicate Jumbo"]);
    expect(opts[1]).toHaveAttribute("aria-selected", "true");
    expect(opts[3]).toHaveAttribute("aria-selected", "false");
  });

  it("choosing another item calls the app with its id, and closes the list (focus back on the button)", () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    fireEvent.click(within(openList()).getByRole("option", { name: "Spring promo" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("c");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(loadButton());
  });

  it("choosing the current item calls nothing", () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    fireEvent.click(within(openList()).getByRole("option", { name: "Jumbo" }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Duplicate calls the app (and never onSelect)", () => {
    const onSelect = vi.fn();
    const onDuplicate = vi.fn();
    render(<Harness onSelect={onSelect} onDuplicate={onDuplicate} />);
    fireEvent.click(within(openList()).getByRole("option", { name: "Duplicate Jumbo" }));
    expect(onDuplicate).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("Duplicate follows the name as it's typed", () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText("Signature name"), { target: { value: "Jumbo 2026" } });
    expect(within(openList()).getAllByRole("option").at(-1)).toHaveTextContent("Duplicate Jumbo 2026");
  });

  it("keyboard: ArrowDown opens at the current item; End reaches Duplicate; Enter chooses it", () => {
    const onDuplicate = vi.fn();
    render(<Harness onDuplicate={onDuplicate} />);
    fireEvent.keyDown(loadButton(), { key: "ArrowDown" });
    const list = screen.getByRole("listbox");
    expect(document.activeElement).toBe(list);
    expect(list.getAttribute("aria-activedescendant")).toBe(within(list).getByRole("option", { name: "Jumbo" }).id);
    fireEvent.keyDown(list, { key: "End" });
    expect(list.getAttribute("aria-activedescendant")).toBe(within(list).getByRole("option", { name: "Duplicate Jumbo" }).id);
    fireEvent.keyDown(list, { key: "Enter" });
    expect(onDuplicate).toHaveBeenCalledTimes(1);
  });

  it("keyboard: ArrowUp / Home move, Escape closes with focus back on the button", () => {
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    fireEvent.keyDown(loadButton(), { key: "Enter" });
    const list = screen.getByRole("listbox");
    // Home = Classic, ↓ Jumbo, ↓ Spring promo, ↓ Duplicate, ↑ Spring promo; Space chooses it.
    fireEvent.keyDown(list, { key: "Home" });
    fireEvent.keyDown(list, { key: "ArrowDown" });
    fireEvent.keyDown(list, { key: "ArrowDown" });
    fireEvent.keyDown(list, { key: "ArrowDown" });
    fireEvent.keyDown(list, { key: "ArrowDown" }); // stays on the last entry
    fireEvent.keyDown(list, { key: "ArrowUp" });
    fireEvent.keyDown(list, { key: " " });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("c");
    onSelect.mockClear();
    fireEvent.keyDown(loadButton(), { key: "Enter" });
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(loadButton());
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("a press outside closes the list", () => {
    render(
      <>
        <button type="button">elsewhere</button>
        <Harness />
      </>,
    );
    openList();
    fireEvent.mouseDown(screen.getByRole("button", { name: "elsewhere" }));
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("no onDuplicate: no Duplicate entry", () => {
    render(<Harness onDuplicate={undefined} />);
    expect(within(openList()).getAllByRole("option").map((o) => o.textContent)).toEqual(["Classic", "Jumbo", "Spring promo"]);
  });

  it("no saved items: the button is disabled and reads 'No signatures yet'; no list, no Duplicate", () => {
    render(<Harness items={[]} selectedId={null} name="" />);
    const b = loadButton();
    expect(b).toBeDisabled();
    expect(b).toHaveTextContent("No signatures yet");
    fireEvent.click(b);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("saved items but none chosen: 'Choose a signature', and no Duplicate", () => {
    render(<Harness selectedId={null} name="" />);
    expect(loadButton()).toHaveTextContent("Choose a signature");
    expect(within(openList()).queryByRole("option", { name: /^Duplicate/ })).toBeNull();
  });
});

describe("S-34 — <Thing> name", () => {
  it("typing reports each change, as typed (raw); leaving the box reports its value trimmed (GD-4138)", () => {
    const onNameChange = vi.fn();
    const onNameBlur = vi.fn();
    render(<Harness onNameChange={onNameChange} onNameBlur={onNameBlur} />);
    const box = screen.getByLabelText("Signature name");
    fireEvent.change(box, { target: { value: "Jumbo loans " } });
    expect(onNameChange).toHaveBeenLastCalledWith("Jumbo loans ");
    expect(box).toHaveValue("Jumbo loans ");
    fireEvent.blur(box);
    expect(onNameBlur).toHaveBeenCalledTimes(1);
    expect(onNameBlur).toHaveBeenCalledWith("Jumbo loans");
  });

  it("GD-4138: leading and inner spaces: blur trims the ends only; a whitespace-only name blurs as ''", () => {
    const onNameBlur = vi.fn();
    render(<Harness onNameBlur={onNameBlur} />);
    const box = screen.getByLabelText("Signature name");
    fireEvent.change(box, { target: { value: "  Spring  promo  " } });
    fireEvent.blur(box);
    expect(onNameBlur).toHaveBeenLastCalledWith("Spring  promo");
    fireEvent.change(box, { target: { value: "   " } });
    fireEvent.blur(box);
    expect(onNameBlur).toHaveBeenLastCalledWith("");
  });

  it("max length 120 by default; the app's own limit is used", () => {
    const { unmount } = render(<Harness />);
    expect(screen.getByLabelText("Signature name")).toHaveAttribute("maxLength", "120");
    unmount();
    render(<Harness nameMaxLength={60} />);
    expect(screen.getByLabelText("Signature name")).toHaveAttribute("maxLength", "60");
  });

  it("a name error shows under the box, is tied to it and marks it invalid", () => {
    render(<Harness nameError="That name is already used." />);
    const box = screen.getByLabelText("Signature name");
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toHaveAccessibleDescription("That name is already used.");
  });
});

describe("S-34 — + New <thing>", () => {
  it("calls the app", () => {
    const onNew = vi.fn();
    render(<Harness onNew={onNew} />);
    fireEvent.click(screen.getByRole("button", { name: "New signature" }));
    expect(onNew).toHaveBeenCalledTimes(1);
  });

  it("while creating: disabled and reads 'Creating…'", () => {
    const onNew = vi.fn();
    render(<Harness onNew={onNew} creating />);
    const b = screen.getByRole("button", { name: "Creating…" });
    expect(b).toBeDisabled();
    fireEvent.click(b);
    expect(onNew).not.toHaveBeenCalled();
  });
});

describe("S-34 — the save status", () => {
  const show = (s: BuilderSaveStatus) => render(<Harness status={s} />);

  it("saved: '✓ All changes saved' (an icon AND words), announced politely", () => {
    show({ kind: "saved" });
    const st = status();
    expect(st).toHaveAttribute("aria-live", "polite");
    expect(st).toHaveTextContent("All changes saved");
    expect(st.querySelector("svg")).not.toBeNull();
    expect(st).toHaveAttribute("data-kind", "saved");
  });

  it("saving: 'Saving…'", () => {
    show({ kind: "saving" });
    expect(status()).toHaveTextContent(/^Saving…$/);
    expect(status()).toHaveAttribute("data-kind", "saving");
  });

  it("error: the app's line, with an icon; its action button fires", () => {
    const go = vi.fn();
    show({ kind: "error", message: "Add your company NMLS first.", action: { label: "Go to Licensing", onClick: go } });
    expect(status()).toHaveTextContent("Add your company NMLS first.");
    expect(status()).toHaveAttribute("data-kind", "error");
    expect(status().querySelector("svg")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Go to Licensing" }));
    expect(go).toHaveBeenCalledTimes(1);
  });

  it("error with no action: just the line, no button", () => {
    show({ kind: "error", message: "A change wasn't saved. See the message by the field." });
    expect(status()).toHaveTextContent("A change wasn't saved.");
    expect(screen.queryByRole("button", { name: /^Go to/ })).toBeNull();
  });

  it("GD-4139: an error with a blank message stays an error: the default line, the error icon, and its action", () => {
    const go = vi.fn();
    show({ kind: "error", message: "   ", action: { label: "Retry", onClick: go } });
    expect(status()).toHaveAttribute("data-kind", "error");
    expect(status()).toHaveTextContent(/^Changes not saved\.$/);
    expect(status()).not.toHaveTextContent("All changes saved");
    expect(status().querySelector("circle")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(go).toHaveBeenCalledTimes(1);
  });

  it("GD-4139: the default error line can be overridden through labels.error", () => {
    render(<Harness status={{ kind: "error", message: "" }} labels={{ error: "Your page wasn't saved." }} />);
    expect(status()).toHaveAttribute("data-kind", "error");
    expect(status()).toHaveTextContent("Your page wasn't saved.");
  });

  it("a throwing callback is logged, never thrown into the page", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    show({
      kind: "error",
      message: "Couldn't save.",
      action: {
        label: "Retry",
        onClick: () => {
          throw new Error("boom");
        },
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(err).toHaveBeenCalledWith(expect.stringContaining("[BuilderTopCard] status action threw"), expect.anything());
  });
});
