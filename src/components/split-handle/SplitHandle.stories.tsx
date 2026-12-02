import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { SplitHandle } from "./SplitHandle";

/**
 * S-33 (2701): a two-column builder (settings | preview) with the shared split handle between the columns. Drag it,
 * or Tab to it and use ← / → (Home / End go to the limits); double-click puts it back. Narrow the window below 860 px:
 * the columns stack and the handle goes away.
 */

const card: React.CSSProperties = {
  background: "var(--card-background, #FFFFFF)",
  border: "1px solid var(--card-border, #E5E7EB)",
  borderRadius: 20,
  padding: 22,
  minWidth: 0,
  boxSizing: "border-box",
};

interface DemoProps {
  initial?: number;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  stackBelow?: number;
}

function Demo({ initial = 58, min, max, step, defaultValue, stackBelow = 860 }: DemoProps) {
  const [value, setValue] = React.useState(initial);
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const stack = `@media (max-width: ${stackBelow - 0.02}px){.split-demo-row{flex-direction:column;gap:20px}.split-demo-row > section{flex:none !important;width:100%}}`;
  return (
    <div style={{ background: "var(--background, #F8FAFB)", minHeight: "100vh", padding: 16, boxSizing: "border-box", fontFamily: "system-ui, -apple-system, sans-serif", color: "var(--foreground, #111827)" }}>
      <style>{stack}</style>
      <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--secondary-text, #6B7280)" }} data-testid="split-value">
        Settings column: {Math.round(value)}%
      </p>
      <div ref={rowRef} className="split-demo-row" style={{ display: "flex", alignItems: "stretch" }}>
        <section id="split-demo-settings" aria-label="Settings" style={{ ...card, flex: `0 0 ${value}%`, minHeight: 520 }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 17 }}>Settings</h2>
          <p style={{ margin: 0, color: "var(--secondary-text, #6B7280)", fontSize: 14 }}>The builder's tabs and fields sit in this column.</p>
        </section>
        <SplitHandle
          value={value}
          onChange={setValue}
          rowRef={rowRef}
          aria-label="Resize the settings and the preview"
          controls="split-demo-settings"
          min={min}
          max={max}
          step={step}
          defaultValue={defaultValue}
          stackBelow={stackBelow}
        />
        <section aria-label="Preview" style={{ ...card, flex: "1 1 0" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 17 }}>Preview</h2>
          <div style={{ height: 160, borderRadius: 12, background: "var(--row-background, #F4F6F8)" }} />
        </section>
      </div>
    </div>
  );
}

const meta = {
  title: "Components/SplitHandle",
  component: Demo,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The signature's defaults: 35–75 %, step 2, double-click back to 58 %. */
export const TwoColumnBuilder: Story = {};

/** Dragged left: the preview gets the room (stops at the settings column's 35 % minimum). */
export const DraggedLeft: Story = { args: { initial: 35 } };

/** Dragged right: the settings get the room (stops at 75 %, keeping the preview's 25 %). */
export const DraggedRight: Story = { args: { initial: 75 } };

/** An app's own limits: 40–60 %, step 5, back to 50 %. */
export const CustomLimits: Story = { args: { initial: 50, min: 40, max: 60, step: 5, defaultValue: 50 } };
