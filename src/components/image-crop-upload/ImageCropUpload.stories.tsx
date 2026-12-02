import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { ImageCropUpload, type ImageCropUploadProps, type ImageCropUploadResult } from "./ImageCropUpload";

/**
 * D-16a — the one image upload window (pattern rule L24). Pick a JPEG or PNG: it is checked first, then a window shows
 * it with a crop you drag, a Zoom slider and the output line. Save shows the prepared image below, at its real size.
 * Nothing is uploaded: a real app stores the file `onConfirm` hands it.
 *
 * The guidance words are each caller's own (pattern rule L13): the ones below are samples of what each call site says.
 */
function Demo(props: Omit<ImageCropUploadProps, "onConfirm">) {
  const [result, setResult] = React.useState<{ url: string; r: ImageCropUploadResult } | null>(null);
  const urlRef = React.useRef<string | null>(null);
  React.useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 520 }}>
      <ImageCropUpload
        {...props}
        onConfirm={(r) => {
          if (urlRef.current) URL.revokeObjectURL(urlRef.current);
          urlRef.current = URL.createObjectURL(r.file);
          setResult({ url: urlRef.current, r });
        }}
      />
      {result ? (
        <figure style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL preview */}
          <img
            src={result.url}
            alt="The prepared image"
            width={result.r.width}
            height={result.r.height}
            style={{ display: "block", maxWidth: "100%", height: "auto", border: "1px dashed var(--card-border, #D1D5DB)", borderRadius: props.output.round ? "50%" : 4 }}
          />
          <figcaption style={{ fontSize: 12, color: "var(--muted-foreground, #525B62)", marginTop: 6 }}>
            {result.r.width}×{result.r.height}px · {result.r.type} · {result.r.file.size.toLocaleString("en-US")} bytes
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Components/ImageCropUpload",
  component: Demo,
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj<typeof Demo>;

/** PathfinderPro's email signature logo: a 320 × 80 transparent PNG box, its originals JPEG or PNG up to 1 MB. */
export const SignatureLogo: Story = {
  args: {
    output: { width: 320, height: 80, shape: "horizontal", type: "image/png" },
    accept: ["image/jpeg", "image/png"],
    maxBytes: 1024 * 1024,
    labels: { trigger: "Choose a logo", dialog: "Move and zoom your logo" },
    messages: { tooLarge: "The image must be 1 MB or smaller." },
    fileName: "logo",
    guidance: (
      <>
        Your company logo, shown under your details. PNG with a clear background (or JPEG), up to 1 MB, wide.
      </>
    ),
    advise: (f) =>
      f.type === "image/png" && f.hasAlpha ? null : "Cropping changes the shape only. It won't remove the background. To fix that, upload a PNG with a transparent background.",
  },
};

/**
 * Home Scout's licensing-page logo (LogoUploader). Its emails draw the logo in a 200 × 64 space and its tips ask for
 * about 3:1, at least 400 px wide ("like 600 × 200 px"): 600 × 200 is that, as a sample size. The adopting change
 * picks the final size.
 */
export const HomeScoutLogo: Story = {
  args: {
    output: { width: 600, height: 200, shape: "horizontal", type: "image/png" },
    accept: ["image/png", "image/jpeg"],
    maxBytes: 1024 * 1024,
    labels: { trigger: "Choose a logo", dialog: "Move and zoom your logo" },
    messages: { tooLarge: "The logo must be 1 MB or smaller." },
    fileName: "logo",
    guidance: (
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        <li>Wide works best: about 3 times as wide as it is tall, like 600 × 200 px.</li>
        <li>At least 400 px wide, so it stays sharp.</li>
        <li>A PNG with a see-through (transparent) background works on any background.</li>
        <li>PNG or JPEG, 1 MB or smaller.</li>
      </ul>
    ),
  },
};

/**
 * 2686 (A5-1243-1): Home Scout's logo window with `allowFitWhole`. Pick a square or an 8:1 logo: the window opens zoomed
 * out so the whole logo shows inside the 3:1 window, on a checkerboard where the saved PNG will be transparent, with a
 * polite line that the shape differs. Save keeps all of it; zoom in to crop instead.
 */
export const HomeScoutLogoFitWhole: Story = {
  args: { ...HomeScoutLogo.args, output: { width: 600, height: 200, shape: "horizontal", type: "image/png" }, allowFitWhole: true },
};

/** The same with a JPEG output: the empty area is white in the window and in the saved file. */
export const HomeScoutLogoFitWholeJpeg: Story = {
  args: { ...HomeScoutLogo.args, output: { width: 600, height: 200, shape: "horizontal", type: "image/jpeg" }, allowFitWhole: true },
};

/**
 * 2688 (GD-4134): an output beyond 8:1 (1600 × 100, 16:1) with `allowFitWhole`. A 1600 × 100 logo is saved whole: the
 * save uses the same true shape as the window.
 */
export const WideStripFitWhole: Story = {
  args: {
    output: { width: 1600, height: 100, shape: "strip", type: "image/png" },
    labels: { trigger: "Choose a logo", dialog: "Move and zoom your logo" },
    fileName: "logo",
    allowFitWhole: true,
  },
};

/** PathfinderPro's signature headshot: a 400 × 400 JPEG, shown round. */
export const Headshot: Story = {
  args: {
    output: { width: 400, height: 400, shape: "square", type: "image/jpeg", round: true },
    labels: { trigger: "Choose a headshot", dialog: "Move and zoom your headshot" },
    fileName: "photo",
    guidance: <>Your headshot, shown in this signature as a circle. JPEG or PNG, up to 1 MB, square, 400×400 px or larger.</>,
    advise: (f) =>
      Math.min(f.width, f.height) < 400
        ? "Cropping changes the shape only. It won't add detail to a small photo. For a sharper headshot, upload one at least 400 × 400 pixels."
        : null,
  },
};

/** The trigger can't be pressed while the caller is saving. */
export const Disabled: Story = {
  args: { ...SignatureLogo.args, disabled: true },
};
