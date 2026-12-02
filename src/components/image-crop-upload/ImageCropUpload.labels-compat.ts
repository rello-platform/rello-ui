/**
 * 2688 (GD-4135): a compile check, run by `tsc --noEmit` (and the pre-push hook). A complete v2.54.0
 * ImageCropUploadLabels object, all eight fields and no `shapeAdvice`, must still type-check: `shapeAdvice` is optional
 * in the exported type and defaults inside the component. Imported by nothing; never bundled.
 */
import type { ImageCropUploadLabels } from "./ImageCropUpload";

export const V2_54_0_COMPLETE_LABELS: ImageCropUploadLabels = {
  trigger: "Choose a logo",
  dialog: "Move and zoom your logo",
  save: "Save",
  saving: "Preparing…",
  cancel: "Cancel",
  zoom: "Zoom",
  replace: "Upload a different file",
  position: "Logo position. Drag to move it, or use the arrow keys.",
};
