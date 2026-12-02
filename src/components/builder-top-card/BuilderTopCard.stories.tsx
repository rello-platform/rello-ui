import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { BuilderTopCard, type BuilderSaveStatus, type BuilderTopCardItem } from "./BuilderTopCard";

/**
 * S-34 (2701): a builder's top card in the signature's look. The demo app owns the items and the save timing: like
 * the signature, every keystroke re-arms an ~800 ms autosave, shown as "Saving…" then "✓ All changes saved".
 */

const SAVED: BuilderTopCardItem[] = [
  { id: "a", label: "Classic" },
  { id: "b", label: "Jumbo" },
  { id: "c", label: "Spring promo" },
];

interface DemoProps {
  thing?: string;
  things?: string;
  initialItems?: BuilderTopCardItem[];
  initialSelected?: string | null;
  /** Hold the status here (no autosave), to show one state. */
  status?: BuilderSaveStatus;
}

function Demo({ thing = "signature", things = "signatures", initialItems = SAVED, initialSelected = "b", status: fixed }: DemoProps) {
  const [items, setItems] = React.useState(initialItems);
  const [selected, setSelected] = React.useState<string | null>(initialSelected);
  const [name, setName] = React.useState(initialItems.find((i) => i.id === initialSelected)?.label ?? "");
  const [status, setStatus] = React.useState<BuilderSaveStatus>({ kind: "saved" });
  const [log, setLog] = React.useState("");
  const timer = React.useRef<number | null>(null);
  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );
  const autosave = (next: string) => {
    setStatus({ kind: "saving" });
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setItems((prev) => prev.map((i) => (i.id === selected ? { ...i, label: next.trim() || i.label } : i)));
      setStatus({ kind: "saved" });
    }, 800);
  };
  return (
    <div style={{ background: "var(--background, #F8FAFB)", minHeight: "100vh", padding: 16, boxSizing: "border-box", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <BuilderTopCard
        thing={thing}
        things={things}
        items={items}
        selectedId={selected}
        onSelect={(id) => {
          setSelected(id);
          setName(items.find((i) => i.id === id)?.label ?? "");
          setLog(`Switched to ${items.find((i) => i.id === id)?.label ?? id}.`);
        }}
        onDuplicate={() => {
          const id = `copy-${Date.now()}`;
          const label = `${name.trim()} 01`;
          setItems((prev) => [...prev, { id, label }]);
          setSelected(id);
          setName(label);
          setLog(`Duplicated as ${label}.`);
        }}
        name={name}
        onNameChange={(v) => {
          setName(v);
          autosave(v);
        }}
        onNameBlur={(v) => setName(v.trim() === "" ? (items.find((i) => i.id === selected)?.label ?? "") : v.trim())}
        onNew={() => {
          const id = `new-${Date.now()}`;
          const label = `Default ${items.length + 1}`;
          setItems((prev) => [...prev, { id, label }]);
          setSelected(id);
          setName(label);
          setLog(`Created ${label}.`);
        }}
        status={fixed ?? status}
      />
      <p role="status" style={{ margin: "12px 4px 0", fontSize: 13, color: "var(--secondary-text, #6B7280)" }}>
        {log}
      </p>
    </div>
  );
}

const meta = {
  title: "Components/BuilderTopCard",
  component: Demo,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The signature's top card. Type in the name for "Saving…" then "✓ All changes saved"; open "Load signatures" for Duplicate (last). */
export const Signature: Story = {};

/** "Saving…" held. */
export const Saving: Story = { args: { status: { kind: "saving" } } };

/** An error line from the app with its "Go to …" action. */
export const ErrorWithAction: Story = {
  args: {
    status: {
      kind: "error",
      message: "Add your company NMLS before this saves.",
      action: { label: "Go to Licensing", onClick: () => undefined },
    },
  },
};

/** An error line with no action. */
export const ErrorNoAction: Story = { args: { status: { kind: "error", message: "A change wasn't saved. See the message by the field." } } };

/** No saved items yet: the listbox is disabled and reads "No pages yet". */
export const NoSavedItems: Story = { args: { thing: "page", things: "pages", initialItems: [], initialSelected: null } };

/** The rate widget's words. */
export const RateWidget: Story = {
  args: {
    thing: "rate widget",
    things: "rate widgets",
    initialItems: [
      { id: "w1", label: "Jumbo" },
      { id: "w2", label: "First-time buyers" },
    ],
    initialSelected: "w1",
  },
};
