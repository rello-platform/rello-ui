import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { SetupGuide, SetupGuideLayout } from "./SetupGuide";
import { SETUP_GUIDE_STATE_INITIAL, type SetupDone, type SetupGuideState, type SetupGuideStep } from "../../lib/setup-guide";

/**
 * The approved mockup's flow (v6), with fake pages: a top bar with an account menu, Get Started, Settings (Lenders /
 * Compliance tabs), Rates, Rate Widget and Email Signature. Each place the guide points at carries a `data-guide`
 * key, exactly as an app marks its own menu, tabs and sections. "Done" turns on only when the fake data is filled in,
 * because `done` is computed from that data, never from a click in the guide (R2).
 */

type Page = "home" | "setup" | "settings" | "rates" | "widget" | "signature";
type Tab = "lenders" | "compliance";

interface Data {
  name: string;
  nmls: string;
  company: string;
  cnmls: string;
  lenders: string[];
  pay: string;
  loan: string;
  down: string;
  fico: string;
  reviewed: boolean;
  preset: string;
  sig: string;
}

const START: Data = {
  name: "Jordan Reyes",
  nmls: "",
  company: "Summit Peak Mortgage",
  cnmls: "1928374",
  lenders: [],
  pay: "",
  loan: "400,000",
  down: "20",
  fico: "740",
  reviewed: false,
  preset: "",
  sig: "",
};

const LENDERS: [string, string][] = [
  ["United Wholesale Mortgage", "Conventional, FHA, VA, Jumbo"],
  ["Orion Lending", "Conventional, FHA, VA, Non-QM"],
  ["PennyMac TPO", "Conventional, FHA, VA"],
  ["Kind Lending", "Conventional, FHA, VA"],
];

const filled = (v: string) => v.trim() !== "";

function buildSteps(d: Data, unknownIds: string[] = []): SetupGuideStep[] {
  const steps: SetupGuideStep[] = [
    {
      id: "license",
      title: "Your license",
      required: true,
      href: "#setup",
      findPath: ["menu", "nav:setup"],
      section: "section:license",
      coach: {
        find: "It's on Get Started, in your menu.",
        tip: "This goes on everything borrowers see: your rates, signature and disclosures.",
        todo: ["Your name and personal NMLS.", "Company NMLS.", "Logo (optional)."],
      },
      done: filled(d.name) && filled(d.nmls) && filled(d.cnmls),
      missing: [!filled(d.name) && "your name", !filled(d.nmls) && "personal NMLS", !filled(d.cnmls) && "company NMLS"].filter(
        (x): x is string => typeof x === "string",
      ),
    },
    {
      id: "lenders",
      title: "Turn on your lenders",
      required: true,
      href: "#settings/lenders",
      findPath: ["menu", "nav:settings", "tab:lenders"],
      section: "section:lenders",
      coach: {
        find: "Lenders are in Settings, in your menu.",
        tip: "Your rates come from these lenders' rate sheets every day.",
        todo: ["Turn on each lender you send loans to."],
      },
      done: d.lenders.length > 0,
      missing: d.lenders.length > 0 ? [] : ["at least one lender"],
    },
    {
      id: "pay",
      title: "Set how you're paid",
      required: true,
      href: "#rates",
      findPath: ["menu", "nav:rates"],
      section: "section:pay",
      coach: {
        find: "Your comp is on the Rates page.",
        tip: "We add your comp to each lender's price, so borrowers see a rate you can offer.",
        todo: ["Your comp as a % of the loan."],
      },
      done: filled(d.pay),
      missing: filled(d.pay) ? [] : ["your comp"],
    },
    {
      id: "disclosures",
      title: "Check your disclosures",
      required: true,
      href: "#settings/compliance",
      findPath: ["menu", "nav:settings", "tab:compliance"],
      section: "section:disclosures",
      coach: {
        find: "Disclosures are in Settings, under Compliance.",
        tip: "We built these from your license. They show under your rates everywhere.",
        todo: ["Read them, fix anything wrong, then tick the box."],
      },
      done: d.reviewed,
      missing: d.reviewed ? [] : ["the reviewed box"],
    },
    {
      id: "widget",
      title: "Put rates on your website",
      required: false,
      href: "#widget",
      findPath: ["menu", "nav:widget"],
      section: "section:widget",
      coach: {
        find: "It's the Rate Widget page, in your menu.",
        tip: "Choose a look, then copy one line of code into your site.",
        todo: ["Pick a preset.", "Press Share and copy the code."],
      },
      done: filled(d.preset),
    },
    {
      id: "signature",
      title: "Set up your email signature",
      required: false,
      href: "#signature",
      findPath: ["menu", "nav:signature"],
      section: "section:signature",
      coach: {
        find: "It's the Email Signature page, in your menu.",
        tip: "Every email you send shows today's rate and a link to get a quote.",
        todo: ["Pick a design."],
      },
      done: filled(d.sig),
    },
  ];
  return steps.map((s) => (unknownIds.includes(s.id) ? { ...s, done: "unknown" as SetupDone, missing: undefined } : s));
}

/* ─── Fake app pieces (tokens with fallbacks, like any consumer) ─── */

const C = {
  card: "var(--card-background, #FFFFFF)",
  border: "var(--card-border, #D1D5DB)",
  text: "var(--foreground, #2D3339)",
  text2: "var(--secondary-text, #525B62)",
  brand: "var(--brand-primary, #3B5998)",
  brandInk: "var(--brand-primary-foreground, #FFFFFF)",
  bg: "var(--background, #FAFBFC)",
};

const box: React.CSSProperties = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, marginBottom: 16 };
const btn: React.CSSProperties = {
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 8,
  border: `1px solid ${C.border}`,
  background: C.card,
  color: C.text,
  font: "inherit",
  fontWeight: 600,
  cursor: "pointer",
};

function Field({ id, label, value, onChange, required }: { id: string; label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <label htmlFor={id} style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600, fontSize: 14, minWidth: 0 }}>
      <span>
        {label}
        {required ? <span style={{ marginLeft: 6, fontSize: 11, color: "var(--warning-text, #92400E)" }}>Required</span> : null}
      </span>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ minHeight: 44, border: `1px solid ${C.border}`, borderRadius: 8, padding: "0 12px", font: "inherit", minWidth: 0, background: C.card, color: C.text }}
      />
    </label>
  );
}

const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px 16px" };

interface DemoProps {
  initialState: SetupGuideState;
  initialPage?: Page;
  initialTab?: Tab;
  menuOpen?: boolean;
  /** K-1731: "direct" (the component's default) or the opt-in "menu" hop-by-hop pulse. */
  wayThere?: "direct" | "menu";
  /** 2686: the way-there button's words (default "Take me there"). */
  wayThereLabel?: string;
  /** Scroll the window this far down after the page loads (the "Scroll up to see it" hint). */
  scrollY?: number;
  data?: Partial<Data>;
  /** Steps the fake app "couldn't check". */
  unknownIds?: string[];
  /** D-25: start with the guide reopened, as if "Setup guide" had just been chosen in the account menu. */
  initialOpen?: boolean;
  /** D-25: what ends a reopened guide that isn't finished (default "minimize"). */
  reopenedExit?: "minimize" | "close";
  /** S-32 (2701): pass `closeEarly` with example lines (an X on the card and the corner button while steps remain). */
  closeEarly?: boolean;
}

/** S-32: example "what won't work yet" lines for the fake app's steps (an app writes its own from each step's real effect). */
const EXAMPLE_CLOSE_LINES: Record<string, string> = {
  license: "Your licensing details won't show on quotes until you add your personal NMLS.",
  lenders: "No rates show anywhere until you pick a lender.",
  pay: "Quotes can't include your pay until you set it.",
  disclosures: "Quotes go out without your disclosures until you review them.",
  // widget and signature: no line, so they are not listed.
};

function Demo({
  initialState,
  initialPage = "home",
  initialTab = "lenders",
  menuOpen = false,
  scrollY = 0,
  data,
  unknownIds = [],
  wayThere,
  wayThereLabel,
  initialOpen = false,
  reopenedExit,
  closeEarly = false,
}: DemoProps) {
  const [state, setState] = React.useState<SetupGuideState>(initialState);
  const [d, setD] = React.useState<Data>({ ...START, ...data });
  const [pageId, setPage] = React.useState<Page>(initialPage);
  const [tab, setTab] = React.useState<Tab>(initialTab);
  const [menu, setMenu] = React.useState(menuOpen);
  const [unknown, setUnknown] = React.useState<string[]>(unknownIds);
  /** D-25: the app's own flag for "the guide is open again", set by the account menu's "Setup guide" item. */
  const [guideOpen, setGuideOpen] = React.useState(initialOpen);
  /** D-25: what the app recorded from onClose (a real app saves it so a finished guide stays away on later loads). */
  const [closedNote, setClosedNote] = React.useState<string | null>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const steps = React.useMemo(() => buildSteps(d, unknown), [d, unknown]);
  const set = <K extends keyof Data>(k: K, v: Data[K]) => setD((prev) => ({ ...prev, [k]: v }));

  React.useEffect(() => {
    if (scrollY <= 0) return undefined;
    const t = window.setTimeout(() => window.scrollTo(0, scrollY), 400);
    return () => window.clearTimeout(t);
  }, [scrollY]);

  const go = (href: string) => {
    const [p, t] = href.replace(/^#/, "").split("/");
    setPage(p as Page);
    if (t) setTab(t as Tab);
    setMenu(false);
  };

  const nav: [Page, string][] = [
    ["home", "Home"],
    ["setup", "Get Started"],
    ["rates", "Rates"],
    ["widget", "Rate Widget"],
    ["signature", "Email Signature"],
    ["settings", "Settings"],
  ];

  let content: React.ReactNode;
  if (pageId === "home") {
    content = (
      <>
        <h1 style={{ margin: "0 0 4px", fontSize: 28 }}>Pathfinder Pro</h1>
        <p style={{ margin: "0 0 22px", color: C.text2 }}>MLO Phone Call Workstation</p>
        <div style={{ ...grid, marginBottom: 24 }}>
          <div style={box}>
            <h2 style={{ margin: "0 0 8px", fontSize: 15 }}>Get set up</h2>
            <p style={{ margin: 0, color: C.text2 }}>
              {steps.filter((s) => s.done === true).length} of {steps.length} steps done
            </p>
          </div>
          <div style={box}>
            <h2 style={{ margin: "0 0 8px", fontSize: 15 }}>Your rates</h2>
            <p style={{ margin: 0, color: C.text2 }}>{d.lenders.length > 0 ? "30-yr fixed 6.125%" : "Market average until a lender is on"}</p>
          </div>
        </div>
        <h2 style={{ fontSize: 18 }}>Recent calls</h2>
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} style={{ ...box, padding: 14, marginBottom: 10, color: C.text2 }}>
            Example call {i + 1}: a borrower quote shows here.
          </div>
        ))}
      </>
    );
  } else if (pageId === "setup") {
    content = (
      <>
        <h1 style={{ fontSize: 24, margin: "0 0 4px" }}>Get started</h1>
        <p style={{ margin: "0 0 18px", color: C.text2 }}>Your licensing details and logo.</p>
        <div data-guide="section:license" style={box}>
          <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Licensing and logo</h2>
          <div style={grid}>
            <Field id="name" label="Your name" value={d.name} onChange={(v) => set("name", v)} required />
            <Field id="nmls" label="Your personal NMLS" value={d.nmls} onChange={(v) => set("nmls", v)} required />
            <Field id="company" label="Company" value={d.company} onChange={(v) => set("company", v)} required />
            <Field id="cnmls" label="Company NMLS" value={d.cnmls} onChange={(v) => set("cnmls", v)} required />
          </div>
        </div>
      </>
    );
  } else if (pageId === "settings") {
    content = (
      <>
        <h1 style={{ fontSize: 24, margin: "0 0 12px" }}>Settings</h1>
        <div role="tablist" aria-label="Settings" style={{ display: "flex", gap: 4, borderBottom: `1px solid ${C.border}`, marginBottom: 18 }}>
          {(["lenders", "compliance"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              data-guide={`tab:${t}`}
              onClick={() => setTab(t)}
              style={{ ...btn, border: 0, borderRadius: "8px 8px 0 0", borderBottom: `2px solid ${tab === t ? C.brand : "transparent"}`, color: tab === t ? C.brand : C.text2 }}
            >
              {t === "lenders" ? "Lenders" : "Compliance"}
            </button>
          ))}
        </div>
        {tab === "lenders" ? (
          <div data-guide="section:lenders" style={box}>
            <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Lenders</h2>
            {LENDERS.map(([name, sub]) => {
              const on = d.lenders.includes(name);
              return (
                <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 0", borderTop: `1px solid ${C.border}` }}>
                  <div>
                    <b>{name}</b>
                    <div style={{ fontSize: 12, color: C.text2 }}>{sub}</div>
                  </div>
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={name}
                    onClick={() => set("lenders", on ? d.lenders.filter((x) => x !== name) : [...d.lenders, name])}
                    style={{ ...btn, minWidth: 72, borderRadius: 999, background: on ? C.brand : C.card, color: on ? C.brandInk : C.text }}
                  >
                    {on ? "On" : "Off"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div data-guide="section:disclosures" style={box}>
            <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Disclosures</h2>
            <p style={{ color: C.text2, fontSize: 13 }}>
              {d.name} · {d.company} · NMLS #{d.cnmls}. Rates change daily and are not a commitment to lend. Equal Housing Opportunity.
            </p>
            <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44, fontWeight: 600 }}>
              <input type="checkbox" checked={d.reviewed} onChange={(e) => set("reviewed", e.target.checked)} style={{ width: 20, height: 20 }} />
              I've read these and they're right
            </label>
          </div>
        )}
      </>
    );
  } else if (pageId === "rates") {
    content = (
      <>
        <h1 style={{ fontSize: 24, margin: "0 0 18px" }}>Rates</h1>
        <div data-guide="section:pay" style={box}>
          <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>How you're paid</h2>
          <div style={grid}>
            <Field id="pay" label="Your comp (% of the loan)" value={d.pay} onChange={(v) => set("pay", v)} required />
          </div>
        </div>
        <div style={box}>
          <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Today's rates</h2>
          <p style={{ margin: 0, color: C.text2 }}>30-yr fixed · 15-yr fixed · FHA 30-yr</p>
        </div>
      </>
    );
  } else {
    const isWidget = pageId === "widget";
    const options = isWidget ? ["Purchase Essentials", "Refinance", "First-Time Buyer"] : ["Classic", "Banner", "Minimal"];
    const value = isWidget ? d.preset : d.sig;
    content = (
      <>
        <h1 style={{ fontSize: 24, margin: "0 0 18px" }}>{isWidget ? "Rate Widget" : "Email Signature"}</h1>
        <div data-guide={isWidget ? "section:widget" : "section:signature"} style={box}>
          <h2 style={{ margin: "0 0 12px", fontSize: 16 }}>Design</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {options.map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={value === o}
                onClick={() => set(isWidget ? "preset" : "sig", o)}
                style={{ ...btn, borderRadius: 999, borderColor: value === o ? C.brand : undefined, color: value === o ? C.brand : C.text }}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      </>
    );
  }

  const guide = (
    <SetupGuide
      steps={steps}
      state={state}
      onStateChange={setState}
      onNavigate={go}
      onRefresh={() => setUnknown([])}
      planLabel="Rates package"
      firstName={d.name.split(" ")[0]}
      wayThere={wayThere}
      wayThereLabel={wayThereLabel}
      open={guideOpen}
      onOpenChange={setGuideOpen}
      onClose={({ allDone }) => setClosedNote(allDone ? "Guide closed after every step was done." : "Guide closed before every step was done.")}
      openerRef={menuButtonRef}
      reopenedExit={reopenedExit}
      {...(closeEarly
        ? { closeEarly: { lines: EXAMPLE_CLOSE_LINES, onClosed: () => setClosedNote("Guide closed early. The app records it; Menu > Setup guide brings it back.") } }
        : {})}
    />
  );

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <SetupGuideLayout guide={guide}>
        <div style={{ position: "relative", background: C.card, borderBottom: `1px solid ${C.border}`, minHeight: 56, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 16, padding: "0 16px" }}>
          {closedNote ? (
            <span role="status" style={{ marginRight: "auto", fontSize: 13, color: C.text2 }}>
              {closedNote}
            </span>
          ) : null}
          <button type="button" style={{ ...btn, border: 0, color: C.brand }}>
            Upgrade
          </button>
          <button
            type="button"
            ref={menuButtonRef}
            data-guide="menu"
            aria-label="Account menu"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
            style={{ ...btn, border: 0, borderRadius: 999, display: "flex", alignItems: "center", gap: 8, padding: "0 6px" }}
          >
            <span style={{ width: 32, height: 32, borderRadius: "50%", background: C.brand, color: C.brandInk, display: "grid", placeItems: "center", fontSize: 12 }}>JR</span>
            <span>{d.name}</span>
          </button>
          {menu ? (
            <div role="menu" style={{ position: "absolute", right: 12, top: 52, width: 250, maxWidth: "calc(100vw - 24px)", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, boxShadow: "var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1))", padding: 6, zIndex: 50 }}>
              {nav.map(([p, label]) => (
                <button
                  key={p}
                  type="button"
                  role="menuitem"
                  data-guide={`nav:${p}`}
                  onClick={() => go(`#${p}`)}
                  style={{ ...btn, display: "flex", alignItems: "center", width: "100%", border: 0, textAlign: "left", fontWeight: 500 }}
                >
                  {label}
                </button>
              ))}
              {/* D-25 (L25): the guide can always be opened again from here, listing every step with its link. */}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setGuideOpen(true);
                  setMenu(false);
                }}
                style={{ ...btn, display: "flex", alignItems: "center", width: "100%", border: 0, borderTop: `1px solid ${C.border}`, borderRadius: 0, textAlign: "left", fontWeight: 500 }}
              >
                Setup guide
              </button>
            </div>
          ) : null}
        </div>
        <main style={{ maxWidth: 1024, margin: "0 auto", padding: "28px 24px 320px" }}>{content}</main>
      </SetupGuideLayout>
    </div>
  );
}

const meta = {
  title: "Components/SetupGuide",
  component: Demo,
  parameters: { layout: "fullscreen" },
  args: { initialState: { ...SETUP_GUIDE_STATE_INITIAL, later: [] } },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

const at = (id: string, over: Partial<SetupGuideState> = {}): SetupGuideState => ({
  ...SETUP_GUIDE_STATE_INITIAL,
  later: [],
  started: true,
  currentStepId: id,
  ...over,
});

/** First sign-in: the welcome. Click through the whole flow from here. */
export const Welcome: Story = {};

/** K-1731, the default: away from the step's page, the card says what to do there and "Take me there" goes straight to it. Nothing in the menu pulses. */
export const TakeMeThere: Story = { args: { initialState: at("lenders") } };

/** Opt-in `wayThere="menu"` — Find: the menu is open and "Get Started" pulses, with "Click here". */
export const FindMenuOpen: Story = { args: { initialState: at("license"), menuOpen: true, wayThere: "menu" } };

/** 2686: PathfinderPro's wording, `wayThere="menu"` with `wayThereLabel="Show me where"` (Kelly 2026-12-01). */
export const ShowMeWhere: Story = { args: { initialState: at("lenders"), wayThere: "menu", wayThereLabel: "Show me where" } };

/** Opt-in `wayThere="menu"` — Find, one hop earlier: the menu button pulses. */
export const FindMenuButton: Story = { args: { initialState: at("lenders"), wayThere: "menu" } };

/** Fill: the license section outlined with its coach note; "Done" stays off until personal NMLS is saved. */
export const FillSection: Story = { args: { initialState: at("license"), initialPage: "setup" } };

/** Fill on Settings → Lenders. */
export const FillLenders: Story = { args: { initialState: at("lenders"), initialPage: "settings", initialTab: "lenders" } };

/** Opt-in `wayThere="menu"`: scrolled away from the pulsing menu button: "↑ Scroll up to see it". */
export const ScrollUpHint: Story = { args: { initialState: at("lenders"), scrollY: 900, wayThere: "menu" } };

/** Minimized to the corner button. */
export const Minimized: Story = { args: { initialState: at("license", { minimized: true }) } };

/** The app couldn't read a step: neither done nor not done, with Retry. */
export const CouldNotCheck: Story = {
  args: { initialState: at("license"), initialPage: "setup", unknownIds: ["license"] },
};

/** Every step filled in: the "You're all set" card. The button still says "Minimize" and minimizes; the X beside it closes the guide at once (Q317). */
export const AllDone: Story = {
  args: {
    initialState: at("license", { currentStepId: null }),
    data: { nmls: "2847391", lenders: ["Orion Lending"], pay: "1.0", reviewed: true, preset: "Refinance", sig: "Classic" },
  },
};

/** D-25: the account menu is open with its "Setup guide" item. The guide is minimized; choosing the item opens it again with every step as a link. */
export const ReopenFromMenu: Story = { args: { initialState: at("lenders", { minimized: true }), menuOpen: true } };

/** D-25: reopened and not finished. Every step with its done mark in words and a link; the button is "Minimize" (the default). */
export const ReopenedUnfinished: Story = { args: { initialState: at("lenders", { minimized: true }), initialOpen: true } };

/** D-25: reopened and not finished, with `reopenedExit="close"`: the button is "Close guide". */
export const ReopenedUnfinishedClosesOnExit: Story = {
  args: { initialState: at("lenders", { minimized: true }), initialOpen: true, reopenedExit: "close" },
};

/** D-25: reopened and finished: "You're all set", every step Done with its link, "Minimize" and the X. Escape minimizes (Q317) and focus returns to the account menu. */
export const ReopenedAllDone: Story = {
  args: {
    initialState: at("license", { currentStepId: null }),
    initialOpen: true,
    data: { nmls: "2847391", lenders: ["Orion Lending"], pay: "1.0", reviewed: true, preset: "Refinance", sig: "Classic" },
  },
};

/** S-32 (2701): `closeEarly` passed, steps remain: an X ("Close the setup guide") beside Minimize. Press it for the warning. */
export const CloseBeforeFinished: Story = { args: { initialState: at("lenders"), closeEarly: true } };

/** S-32: minimized with `closeEarly`: the corner button carries its own X. */
export const CloseBeforeFinishedMinimized: Story = { args: { initialState: at("lenders", { minimized: true }), closeEarly: true } };

/** S-32: every step done with `closeEarly` passed: "Minimize", and the X closes at once with no warning (Q317). */
export const CloseBeforeFinishedAllDone: Story = {
  args: {
    initialState: at("license", { currentStepId: null }),
    closeEarly: true,
    data: { nmls: "2847391", lenders: ["Orion Lending"], pay: "1.0", reviewed: true, preset: "Refinance", sig: "Classic" },
  },
};
