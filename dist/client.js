"use client";

// src/components/button/Button.tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

// src/lib/cn.ts
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// src/components/button/variants.ts
import { cva } from "class-variance-authority";
var buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        primary: "bg-[var(--brand-primary)] text-white hover:opacity-90",
        secondary: "bg-[var(--neutral-100)] text-[var(--neutral-700)] hover:bg-[var(--neutral-200)]",
        accent: "bg-[var(--brand-accent)] text-white hover:opacity-90",
        ghost: "bg-transparent text-[var(--neutral-500)] hover:bg-[var(--neutral-100)] hover:text-[var(--neutral-700)]",
        danger: "bg-[var(--error)] text-white hover:opacity-90",
        outline: "border border-[var(--neutral-200)] bg-white text-[var(--neutral-700)] hover:bg-[var(--neutral-50)]",
        link: "text-[var(--brand-primary)] underline-offset-4 hover:underline"
      },
      size: {
        xs: "h-7 px-2 text-xs gap-1",
        sm: "h-8 px-3 text-xs gap-1.5",
        md: "h-9 px-4 text-sm gap-2",
        lg: "h-10 px-5 text-base gap-2",
        xl: "h-12 px-6 text-base gap-2.5",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "md"
    }
  }
);

// src/components/button/Button.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var Button = React.forwardRef(
  ({ className, variant, size, asChild = false, loading = false, leftIcon, rightIcon, fullWidth = false, disabled, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const isDisabled = disabled || loading;
    return /* @__PURE__ */ jsx(Comp, { ref, disabled: isDisabled, className: cn(buttonVariants({ variant, size }), fullWidth && "w-full", className), ...props, children: loading ? /* @__PURE__ */ jsx("span", { className: "size-4 border-2 border-current border-t-transparent rounded-full animate-spin" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      leftIcon,
      children,
      rightIcon
    ] }) });
  }
);
Button.displayName = "Button";

// src/components/card/Card.tsx
import * as React2 from "react";
import { jsx as jsx2 } from "react/jsx-runtime";
var Card = React2.forwardRef(
  ({ className, variant = "default", padding = "md", hoverable = false, clickable = false, ...props }, ref) => {
    const paddingStyles = { none: "", sm: "p-4", md: "p-5", lg: "p-6" };
    const variantStyles2 = {
      default: "bg-[var(--card-background)] border border-[var(--card-border)] shadow-sm",
      elevated: "bg-[var(--card-background)] shadow-md",
      outlined: "bg-transparent border border-[var(--neutral-200)]"
    };
    return /* @__PURE__ */ jsx2("div", { ref, className: cn("rounded-[var(--radius-lg)]", variantStyles2[variant], paddingStyles[padding], hoverable && "transition-shadow duration-200 hover:shadow-md", clickable && "cursor-pointer", className), ...props });
  }
);
Card.displayName = "Card";
var CardHeader = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2("div", { ref, className: cn("flex flex-col gap-1.5 pb-4", className), ...props }));
CardHeader.displayName = "CardHeader";
var CardTitle = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2("h3", { ref, className: cn("text-lg font-semibold leading-none text-[var(--foreground)]", className), ...props }));
CardTitle.displayName = "CardTitle";
var CardDescription = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2("p", { ref, className: cn("text-sm text-[var(--neutral-500)]", className), ...props }));
CardDescription.displayName = "CardDescription";
var CardContent = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2("div", { ref, className: cn("", className), ...props }));
CardContent.displayName = "CardContent";
var CardFooter = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx2("div", { ref, className: cn("flex items-center pt-4 border-t border-[var(--card-border)]", className), ...props }));
CardFooter.displayName = "CardFooter";

// src/components/input/Input.tsx
import * as React3 from "react";
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var Input = React3.forwardRef(
  ({ className, type = "text", label, error, hint, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
    const messageId = inputId && (error || hint) ? `${inputId}-message` : void 0;
    const describedBy = [props["aria-describedby"], messageId].filter(Boolean).join(" ") || void 0;
    const inputElement = /* @__PURE__ */ jsxs2("div", { className: "relative", children: [
      leftIcon && /* @__PURE__ */ jsx3("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-[var(--neutral-400,#98A1AA)] pointer-events-none", children: leftIcon }),
      /* @__PURE__ */ jsx3(
        "input",
        {
          ref,
          id: inputId,
          type,
          "aria-invalid": !!error,
          className: cn(
            "h-9 w-full rounded-md border bg-white px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none",
            "border-[var(--neutral-200,#BCC3CA)] text-[var(--foreground,#2D3339)] placeholder:text-[var(--neutral-400,#98A1AA)]",
            "focus-visible:border-[var(--brand-primary,#3B5998)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)]/20",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--neutral-50,#FAFBFC)]",
            error && "border-[var(--error,#C9605D)] focus-visible:border-[var(--error,#C9605D)] focus-visible:ring-[var(--error,#C9605D)]/20",
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            className
          ),
          ...props,
          "aria-describedby": describedBy
        }
      ),
      rightIcon && /* @__PURE__ */ jsx3("span", { className: "absolute right-3 top-1/2 -translate-y-1/2 text-[var(--neutral-400,#98A1AA)] pointer-events-none", children: rightIcon })
    ] });
    if (!label && !error && !hint) return inputElement;
    return /* @__PURE__ */ jsxs2("div", { className: "w-full", children: [
      label && /* @__PURE__ */ jsx3("label", { htmlFor: inputId, className: "block text-sm font-medium text-[var(--neutral-700,#434B52)] mb-1.5", children: label }),
      inputElement,
      (error || hint) && /* @__PURE__ */ jsx3(
        "p",
        {
          id: messageId,
          role: error ? "alert" : void 0,
          className: cn("mt-1.5 text-xs", error ? "text-[var(--error,#C9605D)]" : "text-[var(--neutral-500,#646F77)]"),
          children: error || hint
        }
      )
    ] });
  }
);
Input.displayName = "Input";

// src/components/badge/variants.ts
import { cva as cva2 } from "class-variance-authority";
var badgeVariants = cva2(
  "inline-flex items-center gap-1 font-medium rounded-full whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-[var(--neutral-100)] text-[var(--neutral-600)]",
        primary: "bg-[var(--brand-primary-light)] text-[var(--brand-primary)]",
        accent: "bg-[var(--brand-accent-light)] text-[var(--brand-accent)]",
        success: "bg-[var(--success-light)] text-[var(--success)]",
        warning: "bg-[var(--warning-light)] text-[var(--warning)]",
        error: "bg-[var(--error-light)] text-[var(--error)]",
        info: "bg-[var(--info-light)] text-[var(--info)]",
        hot: "bg-[var(--hot-light)] text-[var(--hot)]",
        qualified: "bg-[var(--qualified-light)] text-[var(--qualified)]",
        engaged: "bg-[var(--engaged-light)] text-[var(--engaged)]",
        warming: "bg-[var(--warming-light)] text-[var(--warming)]",
        cold: "bg-[var(--cold-light)] text-[var(--cold)]",
        // Pipeline stage variants
        LEAD: "bg-[#EFF6FF] text-[#3B82F6]",
        NURTURING: "bg-[#FFFBEB] text-[#F59E0B]",
        APPLICATION: "bg-[#F5F3FF] text-[#8B5CF6]",
        PROCESSING: "bg-[#EEF2FF] text-[#6366F1]",
        CLOSED_WON: "bg-[#ECFDF5] text-[#10B981]",
        CLOSED_LOST: "bg-[#F9FAFB] text-[#6B7280]"
      },
      size: {
        xs: "px-1.5 py-0.5 text-[10px]",
        sm: "px-2 py-0.5 text-xs",
        md: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1 text-sm"
      }
    },
    defaultVariants: { variant: "default", size: "md" }
  }
);

// src/components/badge/Badge.tsx
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function Badge({ className, variant, size, icon, dot = false, children, ...props }) {
  return /* @__PURE__ */ jsxs3("span", { className: cn(badgeVariants({ variant, size }), className), ...props, children: [
    dot && /* @__PURE__ */ jsx4("span", { className: "size-1.5 rounded-full bg-current" }),
    icon,
    children
  ] });
}

// src/components/select/Select.tsx
import * as React4 from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, NavArrowDown, NavArrowUp } from "iconoir-react";
import { jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";
var Select = SelectPrimitive.Root;
var SelectGroup = SelectPrimitive.Group;
var SelectValue = SelectPrimitive.Value;
var SelectTrigger = React4.forwardRef(
  ({ className, size = "md", children, ...props }, ref) => /* @__PURE__ */ jsxs4(SelectPrimitive.Trigger, { ref, className: cn(
    "flex w-full items-center justify-between gap-2 rounded-md border bg-white px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none",
    "border-[var(--neutral-200)] text-[var(--foreground)] placeholder:text-[var(--neutral-400)]",
    "focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20",
    "disabled:cursor-not-allowed disabled:opacity-50",
    size === "md" && "h-9 py-2",
    size === "sm" && "h-8 py-1.5 text-xs",
    className
  ), ...props, children: [
    children,
    /* @__PURE__ */ jsx5(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx5(NavArrowDown, { className: "size-4 opacity-50" }) })
  ] })
);
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;
var SelectContent = React4.forwardRef(
  ({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ jsx5(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsxs4(SelectPrimitive.Content, { ref, className: cn(
    "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-white shadow-md border-[var(--neutral-200)]",
    "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
    position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
    className
  ), position, ...props, children: [
    /* @__PURE__ */ jsx5(SelectScrollUpButton, {}),
    /* @__PURE__ */ jsx5(SelectPrimitive.Viewport, { className: cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"), children }),
    /* @__PURE__ */ jsx5(SelectScrollDownButton, {})
  ] }) })
);
SelectContent.displayName = SelectPrimitive.Content.displayName;
var SelectLabel = React4.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx5(SelectPrimitive.Label, { ref, className: cn("px-2 py-1.5 text-xs text-[var(--neutral-500)]", className), ...props })
);
SelectLabel.displayName = SelectPrimitive.Label.displayName;
var SelectItem = React4.forwardRef(
  ({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs4(SelectPrimitive.Item, { ref, className: cn(
    "relative flex w-full cursor-pointer items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none select-none text-[var(--foreground)] focus:bg-[var(--neutral-100)] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    className
  ), ...props, children: [
    /* @__PURE__ */ jsx5("span", { className: "absolute right-2 flex size-3.5 items-center justify-center", children: /* @__PURE__ */ jsx5(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx5(Check, { className: "size-4" }) }) }),
    /* @__PURE__ */ jsx5(SelectPrimitive.ItemText, { children })
  ] })
);
SelectItem.displayName = SelectPrimitive.Item.displayName;
var SelectSeparator = React4.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx5(SelectPrimitive.Separator, { ref, className: cn("-mx-1 my-1 h-px bg-[var(--neutral-100)]", className), ...props })
);
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;
var SelectScrollUpButton = React4.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx5(SelectPrimitive.ScrollUpButton, { ref, className: cn("flex cursor-default items-center justify-center py-1", className), ...props, children: /* @__PURE__ */ jsx5(NavArrowUp, { className: "size-4" }) })
);
var SelectScrollDownButton = React4.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx5(SelectPrimitive.ScrollDownButton, { ref, className: cn("flex cursor-default items-center justify-center py-1", className), ...props, children: /* @__PURE__ */ jsx5(NavArrowDown, { className: "size-4" }) })
);

// src/components/textarea/Textarea.tsx
import * as React5 from "react";
import { jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";
var Textarea = React5.forwardRef(({ className, label, error, hint, id, ...props }, ref) => {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");
  const textareaElement = /* @__PURE__ */ jsx6("textarea", { ref, id: textareaId, "aria-invalid": !!error, className: cn(
    "min-h-[80px] w-full rounded-md border bg-white px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none resize-y",
    "border-[var(--neutral-200)] text-[var(--foreground)] placeholder:text-[var(--neutral-400)]",
    "focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--neutral-50)]",
    error && "border-[var(--error)] focus-visible:border-[var(--error)] focus-visible:ring-[var(--error)]/20",
    className
  ), ...props });
  if (!label && !error && !hint) return textareaElement;
  return /* @__PURE__ */ jsxs5("div", { className: "w-full", children: [
    label && /* @__PURE__ */ jsx6("label", { htmlFor: textareaId, className: "block text-sm font-medium text-[var(--neutral-700)] mb-1.5", children: label }),
    textareaElement,
    (error || hint) && /* @__PURE__ */ jsx6("p", { className: cn("mt-1.5 text-xs", error ? "text-[var(--error)]" : "text-[var(--neutral-500)]"), children: error || hint })
  ] });
});
Textarea.displayName = "Textarea";

// src/components/label/Label.tsx
import * as React6 from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { jsx as jsx7 } from "react/jsx-runtime";
var Label2 = React6.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx7(LabelPrimitive.Root, { ref, className: cn(
    "flex items-center gap-2 text-sm leading-none font-medium select-none text-[var(--neutral-700)]",
    "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
    className
  ), ...props })
);
Label2.displayName = LabelPrimitive.Root.displayName;

// src/components/checkbox/Checkbox.tsx
import * as React7 from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check as Check2 } from "iconoir-react";
import { jsx as jsx8 } from "react/jsx-runtime";
var Checkbox = React7.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx8(CheckboxPrimitive.Root, { ref, className: cn(
    "peer size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none",
    "border-[var(--neutral-300)] bg-white",
    "focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20",
    "data-[state=checked]:bg-[var(--brand-primary)] data-[state=checked]:text-white data-[state=checked]:border-[var(--brand-primary)]",
    "disabled:cursor-not-allowed disabled:opacity-50",
    className
  ), ...props, children: /* @__PURE__ */ jsx8(CheckboxPrimitive.Indicator, { className: "grid place-content-center text-current", children: /* @__PURE__ */ jsx8(Check2, { className: "size-3.5", strokeWidth: 2.5 }) }) })
);
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

// src/components/switch/Switch.tsx
import * as React8 from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { jsx as jsx9 } from "react/jsx-runtime";
var Switch = React8.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx9(
  SwitchPrimitive.Root,
  {
    ref,
    className: cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20 focus-visible:ring-offset-2 focus-visible:ring-offset-white",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "data-[state=checked]:bg-[var(--brand-primary)]",
      "data-[state=unchecked]:bg-[var(--neutral-200)]",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx9(
      SwitchPrimitive.Thumb,
      {
        className: cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-md ring-0 transition-transform",
          "data-[state=checked]:translate-x-5",
          "data-[state=unchecked]:translate-x-0"
        )
      }
    )
  }
));
Switch.displayName = SwitchPrimitive.Root.displayName;

// src/components/avatar/Avatar.tsx
import * as React9 from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { jsx as jsx10 } from "react/jsx-runtime";
var Avatar = React9.forwardRef(
  ({ className, size = "md", ...props }, ref) => {
    const sizeClasses2 = { xs: "size-6", sm: "size-8", md: "size-10", lg: "size-12", xl: "size-16" };
    return /* @__PURE__ */ jsx10(AvatarPrimitive.Root, { ref, className: cn("relative flex shrink-0 overflow-hidden rounded-full", sizeClasses2[size], className), ...props });
  }
);
Avatar.displayName = AvatarPrimitive.Root.displayName;
var AvatarImage = React9.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx10(AvatarPrimitive.Image, { ref, className: cn("aspect-square size-full", className), ...props })
);
AvatarImage.displayName = AvatarPrimitive.Image.displayName;
var AvatarFallback = React9.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx10(AvatarPrimitive.Fallback, { ref, className: cn("flex size-full items-center justify-center rounded-full bg-[var(--neutral-100)] text-[var(--neutral-600)] text-sm font-medium", className), ...props })
);
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

// src/components/dialog/Dialog.tsx
import * as React10 from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Xmark } from "iconoir-react";
import { jsx as jsx11, jsxs as jsxs6 } from "react/jsx-runtime";
var Dialog = DialogPrimitive.Root;
var DialogTrigger = DialogPrimitive.Trigger;
var DialogPortal = DialogPrimitive.Portal;
var DialogClose = DialogPrimitive.Close;
var DialogOverlay = React10.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx11(DialogPrimitive.Overlay, { ref, className: cn("fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className), ...props })
);
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;
var DialogContent = React10.forwardRef(
  ({ className, children, showCloseButton = true, ...props }, ref) => /* @__PURE__ */ jsxs6(DialogPortal, { children: [
    /* @__PURE__ */ jsx11(DialogOverlay, {}),
    /* @__PURE__ */ jsxs6(DialogPrimitive.Content, { ref, className: cn(
      "fixed top-[50%] left-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 outline-none",
      "bg-[var(--card-background)] border-[var(--card-border)]",
      "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
      "max-w-[calc(100%-2rem)] sm:max-w-lg",
      className
    ), ...props, children: [
      children,
      showCloseButton && /* @__PURE__ */ jsxs6(DialogPrimitive.Close, { className: cn("absolute top-4 right-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:ring-offset-2 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4"), children: [
        /* @__PURE__ */ jsx11(Xmark, { className: "size-4" }),
        /* @__PURE__ */ jsx11("span", { className: "sr-only", children: "Close" })
      ] })
    ] })
  ] })
);
DialogContent.displayName = DialogPrimitive.Content.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ jsx11("div", { className: cn("flex flex-col gap-2 text-center sm:text-left", className), ...props });
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ jsx11("div", { className: cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className), ...props });
var DialogTitle = React10.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx11(DialogPrimitive.Title, { ref, className: cn("text-lg leading-none font-semibold text-[var(--foreground)]", className), ...props })
);
DialogTitle.displayName = DialogPrimitive.Title.displayName;
var DialogDescription = React10.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx11(DialogPrimitive.Description, { ref, className: cn("text-sm text-[var(--neutral-500)]", className), ...props })
);
DialogDescription.displayName = DialogPrimitive.Description.displayName;

// src/components/spinner/Spinner.tsx
import { jsx as jsx12, jsxs as jsxs7 } from "react/jsx-runtime";
var sizeClasses = { xs: "size-3 border-[1.5px]", sm: "size-4 border-2", md: "size-6 border-2", lg: "size-8 border-2", xl: "size-12 border-3" };
function Spinner({ size = "md", className }) {
  return /* @__PURE__ */ jsx12("div", { className: cn("animate-spin rounded-full border-[var(--neutral-300)] border-t-[var(--brand-primary)]", sizeClasses[size], className) });
}
function LoadingOverlay({ message }) {
  return /* @__PURE__ */ jsx12("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm", children: /* @__PURE__ */ jsxs7("div", { className: "flex flex-col items-center gap-3", children: [
    /* @__PURE__ */ jsx12(Spinner, { size: "lg" }),
    message && /* @__PURE__ */ jsx12("p", { className: "text-sm font-medium text-[var(--neutral-600)]", children: message })
  ] }) });
}
function InlineLoading({ message }) {
  return /* @__PURE__ */ jsxs7("div", { className: "flex items-center justify-center gap-2 py-8", children: [
    /* @__PURE__ */ jsx12(Spinner, { size: "sm" }),
    message && /* @__PURE__ */ jsx12("span", { className: "text-sm text-[var(--neutral-500)]", children: message })
  ] });
}
function ButtonSpinner() {
  return /* @__PURE__ */ jsx12(Spinner, { size: "sm", className: "border-white/30 border-t-white" });
}
function PageLoader({ message = "Loading..." }) {
  return /* @__PURE__ */ jsxs7("div", { className: "flex flex-col items-center justify-center min-h-[400px]", children: [
    /* @__PURE__ */ jsx12(Spinner, { size: "lg" }),
    /* @__PURE__ */ jsx12("p", { className: "mt-4 text-[var(--neutral-500)] font-medium", children: message })
  ] });
}
function CardLoader({ message }) {
  return /* @__PURE__ */ jsxs7("div", { className: "flex flex-col items-center justify-center py-12", children: [
    /* @__PURE__ */ jsx12(Spinner, { size: "md" }),
    message && /* @__PURE__ */ jsx12("p", { className: "mt-3 text-sm text-[var(--neutral-500)]", children: message })
  ] });
}

// src/components/empty-state/EmptyState.tsx
import { jsx as jsx13, jsxs as jsxs8 } from "react/jsx-runtime";
function EmptyState({
  icon,
  title,
  description,
  action,
  linkAs,
  className
}) {
  const LinkComp = linkAs;
  return /* @__PURE__ */ jsxs8(
    "div",
    {
      role: "status",
      className: cn(
        "flex flex-col items-center justify-center py-12 px-4 text-center",
        className
      ),
      children: [
        icon && /* @__PURE__ */ jsx13("div", { className: "size-16 rounded-full bg-[var(--neutral-100,#F3F4F6)] flex items-center justify-center mb-4", children: /* @__PURE__ */ jsx13("div", { className: "text-[var(--neutral-400,#9CA3AF)]", children: icon }) }),
        /* @__PURE__ */ jsx13("h3", { className: "text-lg font-semibold text-[var(--foreground,#111827)] mb-1", children: title }),
        description && /* @__PURE__ */ jsx13("p", { className: "text-sm text-[var(--neutral-500,#6B7280)] max-w-sm mb-4", children: description }),
        action && action.href ? /* @__PURE__ */ jsx13(Button, { asChild: true, children: LinkComp ? /* @__PURE__ */ jsx13(LinkComp, { href: action.href, children: action.label }) : /* @__PURE__ */ jsx13("a", { href: action.href, children: action.label }) }) : action ? /* @__PURE__ */ jsx13(Button, { onClick: action.onClick, children: action.label }) : null
      ]
    }
  );
}

// src/components/pagination/Pagination.tsx
import { NavArrowLeft, NavArrowRight } from "iconoir-react";
import { jsx as jsx14, jsxs as jsxs9 } from "react/jsx-runtime";
function Pagination({ page, totalPages, total, onPageChange, className, showTotal = true }) {
  if (totalPages <= 1) return null;
  const pages = [1];
  if (page > 3) pages.push("...");
  for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
    if (!pages.includes(i)) pages.push(i);
  }
  if (page < totalPages - 2) pages.push("...");
  if (totalPages > 1 && !pages.includes(totalPages)) pages.push(totalPages);
  return /* @__PURE__ */ jsxs9("div", { className: cn("flex items-center justify-between gap-4 px-4 py-3 bg-white border-t border-[var(--neutral-100)]", className), children: [
    showTotal && /* @__PURE__ */ jsxs9("p", { className: "text-sm text-[var(--neutral-500)]", children: [
      "Showing page ",
      page,
      " of ",
      totalPages,
      " (",
      total,
      " total)"
    ] }),
    /* @__PURE__ */ jsxs9("div", { className: cn("flex items-center gap-1", !showTotal && "mx-auto"), children: [
      /* @__PURE__ */ jsx14("button", { onClick: () => onPageChange(page - 1), disabled: page === 1, className: cn("p-2 rounded-lg transition-colors", page === 1 ? "text-[var(--neutral-300)] cursor-not-allowed" : "text-[var(--neutral-600)] hover:bg-[var(--neutral-100)]"), children: /* @__PURE__ */ jsx14(NavArrowLeft, { width: 16, height: 16 }) }),
      pages.map((p, i) => p === "..." ? /* @__PURE__ */ jsx14("span", { className: "px-2 text-[var(--neutral-400)]", children: "..." }, `ellipsis-${i}`) : /* @__PURE__ */ jsx14("button", { onClick: () => onPageChange(p), className: cn("min-w-[32px] h-8 px-2 rounded-lg text-sm font-medium transition-colors", p === page ? "bg-[var(--brand-primary)] text-white" : "text-[var(--neutral-600)] hover:bg-[var(--neutral-100)]"), children: p }, p)),
      /* @__PURE__ */ jsx14("button", { onClick: () => onPageChange(page + 1), disabled: page === totalPages, className: cn("p-2 rounded-lg transition-colors", page === totalPages ? "text-[var(--neutral-300)] cursor-not-allowed" : "text-[var(--neutral-600)] hover:bg-[var(--neutral-100)]"), children: /* @__PURE__ */ jsx14(NavArrowRight, { width: 16, height: 16 }) })
    ] })
  ] });
}

// src/components/table/Table.tsx
import { jsx as jsx15, jsxs as jsxs10 } from "react/jsx-runtime";
function Table({ columns, data, keyField, onRowClick, sortBy, sortOrder, onSort, isLoading, emptyMessage = "No data found", className }) {
  if (isLoading) {
    return /* @__PURE__ */ jsx15("div", { className: cn("bg-white rounded-xl border border-[var(--neutral-100)] overflow-hidden", className), children: /* @__PURE__ */ jsxs10("div", { className: "animate-pulse", children: [
      /* @__PURE__ */ jsx15("div", { className: "h-12 bg-[var(--neutral-50)] border-b border-[var(--neutral-100)]" }),
      [...Array(5)].map((_, i) => /* @__PURE__ */ jsx15("div", { className: "h-16 border-b border-[var(--neutral-100)] last:border-b-0", children: /* @__PURE__ */ jsx15("div", { className: "h-4 bg-[var(--neutral-100)] rounded m-4 w-3/4" }) }, i))
    ] }) });
  }
  if (data.length === 0) {
    return /* @__PURE__ */ jsx15("div", { className: cn("bg-white rounded-xl border border-[var(--neutral-100)] p-12 text-center", className), children: /* @__PURE__ */ jsx15("p", { className: "text-[var(--neutral-500)]", children: emptyMessage }) });
  }
  return /* @__PURE__ */ jsx15("div", { className: cn("bg-white rounded-xl border border-[var(--neutral-100)] overflow-hidden", className), children: /* @__PURE__ */ jsx15("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs10("table", { className: "w-full", children: [
    /* @__PURE__ */ jsx15("thead", { children: /* @__PURE__ */ jsx15("tr", { className: "bg-[var(--neutral-50)] border-b border-[var(--neutral-100)]", children: columns.map((column) => /* @__PURE__ */ jsx15("th", { className: cn("px-4 py-3 text-left text-xs font-semibold text-[var(--neutral-600)] uppercase tracking-wider", column.sortable && "cursor-pointer hover:bg-[var(--neutral-100)] select-none", column.className), onClick: () => column.sortable && onSort?.(column.key), children: /* @__PURE__ */ jsxs10("div", { className: "flex items-center gap-1", children: [
      column.header,
      column.sortable && sortBy === column.key && /* @__PURE__ */ jsx15("span", { className: "text-[var(--brand-primary)]", children: sortOrder === "asc" ? "\u2191" : "\u2193" })
    ] }) }, column.key)) }) }),
    /* @__PURE__ */ jsx15("tbody", { className: "divide-y divide-[var(--neutral-100)]", children: data.map((item) => /* @__PURE__ */ jsx15("tr", { onClick: () => onRowClick?.(item), className: cn("hover:bg-[var(--neutral-50)] transition-colors", onRowClick && "cursor-pointer"), children: columns.map((column) => /* @__PURE__ */ jsx15("td", { className: cn("px-4 py-3 text-sm text-[var(--foreground)]", column.className), children: column.render ? column.render(item) : String(item[column.key] ?? "") }, column.key)) }, String(item[keyField]))) })
  ] }) }) });
}

// src/components/progress/Progress.tsx
import * as React11 from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { jsx as jsx16 } from "react/jsx-runtime";
var variantStyles = { default: "bg-[var(--brand-primary)]", success: "bg-[var(--success)]", warning: "bg-[var(--warning)]", error: "bg-[var(--error)]", hot: "bg-[var(--hot)]", cold: "bg-[var(--cold)]" };
var sizeStyles = { sm: "h-1.5", md: "h-2", lg: "h-3" };
var Progress = React11.forwardRef(
  ({ className, value, variant = "default", size = "md", ...props }, ref) => /* @__PURE__ */ jsx16(ProgressPrimitive.Root, { ref, className: cn("relative w-full overflow-hidden rounded-full bg-[var(--neutral-100)]", sizeStyles[size], className), ...props, children: /* @__PURE__ */ jsx16(ProgressPrimitive.Indicator, { className: cn("h-full w-full flex-1 transition-all duration-300 ease-in-out rounded-full", variantStyles[variant]), style: { transform: `translateX(-${100 - (value || 0)}%)` } }) })
);
Progress.displayName = ProgressPrimitive.Root.displayName;

// src/components/survey-step-card/SurveyStepCard.tsx
import * as React12 from "react";

// src/lib/alpha-tint.ts
function hexAlphaToPercent(byte) {
  if (!Number.isFinite(byte)) return 0;
  const clamped = Math.min(255, Math.max(0, byte));
  return clamped / 255 * 100;
}
function alphaTint(color, percent) {
  const pct2 = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const rounded = Math.round(pct2 * 1e4) / 1e4;
  return `color-mix(in srgb, ${color} ${rounded}%, transparent)`;
}

// src/components/survey-step-card/SurveyStepCard.tsx
import { jsx as jsx17, jsxs as jsxs11 } from "react/jsx-runtime";
var TINT_PCT = hexAlphaToPercent(20);
var GRADIENT_START_PCT = hexAlphaToPercent(102);
function formatLive(value, inputType) {
  switch (inputType) {
    case "currency": {
      const digits = value.replace(/[^\d]/g, "");
      if (!digits) return { display: "", raw: "" };
      const num = parseInt(digits, 10);
      const display = `$${num.toLocaleString("en-US")}`;
      return { display, raw: digits };
    }
    case "percentage": {
      const digits = value.replace(/[^\d.]/g, "");
      if (!digits) return { display: "", raw: "" };
      const parts = digits.split(".");
      const cleaned = parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
      const display = cleaned ? `${cleaned}%` : "";
      return { display, raw: cleaned };
    }
    case "phone": {
      const digits = value.replace(/[^\d]/g, "").slice(0, 10);
      if (!digits) return { display: "", raw: "" };
      if (digits.length <= 3) return { display: `(${digits}`, raw: digits };
      if (digits.length <= 6) return { display: `(${digits.slice(0, 3)}) ${digits.slice(3)}`, raw: digits };
      return { display: `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`, raw: digits };
    }
    case "number": {
      const digits = value.replace(/[^\d.]/g, "");
      if (!digits) return { display: "", raw: "" };
      if (!digits.includes(".")) {
        const num = parseInt(digits, 10);
        return { display: num.toLocaleString("en-US"), raw: digits };
      }
      return { display: digits, raw: digits };
    }
    default:
      return { display: value, raw: value };
  }
}
function getHtmlInputType(inputType) {
  switch (inputType) {
    case "currency":
    case "percentage":
    case "number":
      return "text";
    // text with inputMode for better formatting control
    case "phone":
      return "tel";
    case "email":
      return "email";
    default:
      return "text";
  }
}
function getInputMode(inputType) {
  switch (inputType) {
    case "currency":
    case "percentage":
    case "number":
      return "decimal";
    case "phone":
      return "tel";
    case "email":
      return "email";
    default:
      return "text";
  }
}
function IllustrationBox({
  accent,
  illustration,
  pattern
}) {
  return /* @__PURE__ */ jsxs11(
    "div",
    {
      className: "relative flex items-center justify-center overflow-hidden shrink-0",
      style: { width: 88, height: 88, borderRadius: 18, backgroundColor: alphaTint(accent, TINT_PCT) },
      children: [
        pattern && /* @__PURE__ */ jsx17("svg", { className: "absolute inset-0 w-full h-full", viewBox: "0 0 88 88", style: { opacity: 0.07 }, children: pattern }),
        illustration && /* @__PURE__ */ jsx17("div", { className: "relative", children: illustration })
      ]
    }
  );
}
function BackButton({ onClick }) {
  return /* @__PURE__ */ jsxs11(
    "button",
    {
      type: "button",
      onClick,
      className: "flex items-center gap-1 text-xs text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors mb-3 -ml-0.5",
      children: [
        /* @__PURE__ */ jsx17("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx17("path", { d: "M15 18l-6-6 6-6" }) }),
        /* @__PURE__ */ jsx17("span", { children: "Back" })
      ]
    }
  );
}
function GradientProgress({
  value,
  accent
}) {
  return /* @__PURE__ */ jsxs11("div", { children: [
    /* @__PURE__ */ jsx17("div", { className: "h-2 bg-[var(--neutral-100)] rounded-full overflow-hidden mb-2", children: /* @__PURE__ */ jsx17(
      "div",
      {
        className: "h-full rounded-full transition-all duration-500 ease-out",
        style: {
          width: `${value}%`,
          background: `linear-gradient(90deg, ${alphaTint(accent, GRADIENT_START_PCT)} 0%, ${accent} 100%)`
        }
      }
    ) }),
    /* @__PURE__ */ jsxs11("p", { className: "text-xs text-[var(--neutral-400)] text-center", children: [
      Math.round(value),
      "% complete"
    ] })
  ] });
}
function OptionButton({
  option,
  isSelected,
  accent,
  onClick
}) {
  return /* @__PURE__ */ jsx17(
    "button",
    {
      type: "button",
      onClick,
      className: "py-3 px-4 text-left rounded-xl border-2 transition-all duration-150 text-sm font-medium",
      style: {
        borderColor: isSelected ? accent : "var(--neutral-200)",
        backgroundColor: isSelected ? alphaTint(accent, TINT_PCT) : "white",
        color: isSelected ? accent : "var(--neutral-700)"
      },
      children: option
    }
  );
}
function TextInputArea({
  question,
  value,
  onSubmit,
  isLastStep
}) {
  const inputType = question.inputType ?? "text";
  const isTextarea = inputType === "textarea";
  const needsFormatting = !isTextarea && inputType !== "text" && inputType !== "email";
  const inputRef = React12.useRef(null);
  const toDisplay = (raw) => {
    if (!raw || !needsFormatting) return raw;
    return formatLive(raw, inputType).display;
  };
  const [localValue, setLocalValue] = React12.useState(() => toDisplay(value));
  React12.useEffect(() => {
    setLocalValue(toDisplay(value));
  }, [value]);
  React12.useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [question.key]);
  const handleChange = (raw) => {
    if (isTextarea || inputType === "text" || inputType === "email") {
      setLocalValue(raw);
    } else {
      const formatted = formatLive(raw, inputType);
      setLocalValue(formatted.display);
    }
  };
  const getRawValue = () => {
    if (isTextarea || inputType === "text" || inputType === "email") {
      return localValue.trim();
    }
    return formatLive(localValue, inputType).raw;
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const raw = getRawValue();
    if (!raw) return;
    onSubmit(raw);
  };
  const btnLabel = question.submitLabel ?? (isLastStep ? "See Results \u2192" : "Next");
  const inputClasses = "w-full py-3 px-4 rounded-xl border-2 text-sm font-medium outline-none transition-colors duration-150";
  return /* @__PURE__ */ jsxs11("form", { onSubmit: handleSubmit, className: "px-6 py-4 space-y-3", children: [
    isTextarea ? /* @__PURE__ */ jsx17(
      "textarea",
      {
        ref: inputRef,
        value: localValue,
        onChange: (e) => handleChange(e.target.value),
        placeholder: question.placeholder ?? "Type your answer...",
        rows: 3,
        className: inputClasses,
        style: {
          borderColor: localValue ? question.accent : "var(--neutral-200)",
          backgroundColor: localValue ? alphaTint(question.accent, TINT_PCT) : "white",
          color: "var(--neutral-700)",
          resize: "none"
        }
      }
    ) : /* @__PURE__ */ jsx17(
      "input",
      {
        ref: inputRef,
        type: getHtmlInputType(inputType),
        inputMode: getInputMode(inputType),
        value: localValue,
        onChange: (e) => handleChange(e.target.value),
        placeholder: question.placeholder ?? "Type your answer...",
        className: inputClasses,
        style: {
          borderColor: localValue ? question.accent : "var(--neutral-200)",
          backgroundColor: localValue ? alphaTint(question.accent, TINT_PCT) : "white",
          color: "var(--neutral-700)"
        }
      }
    ),
    question.inputHint && /* @__PURE__ */ jsx17("p", { className: "text-xs text-[var(--neutral-400)]", children: question.inputHint }),
    /* @__PURE__ */ jsx17(
      "button",
      {
        type: "submit",
        disabled: !getRawValue(),
        className: "w-full py-3 rounded-xl text-sm font-semibold text-white transition-opacity duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
        style: { backgroundColor: question.accent },
        children: btnLabel
      }
    )
  ] });
}
var SurveyStepCard = React12.forwardRef(
  ({
    className,
    questions,
    step,
    onStepChange,
    selections = {},
    onSelect,
    autoAdvance = true,
    advanceDelay = 400,
    showProgress = true,
    showBack = true,
    footer,
    ...props
  }, ref) => {
    const [animating, setAnimating] = React12.useState(false);
    const q = questions[step];
    if (!q) return null;
    const isTextStep = !q.options || q.options.length === 0;
    const isMultiSelect = !!q.multiSelect && !isTextStep;
    const isLastStep = step >= questions.length - 1;
    const progress = (step + (selections[q.key] ? 1 : 0)) / questions.length * 100;
    const animateTransition = (callback, delay = 300) => {
      setAnimating(true);
      setTimeout(() => {
        callback();
        setAnimating(false);
      }, delay);
    };
    const multiSelected = React12.useMemo(() => {
      if (!isMultiSelect) return /* @__PURE__ */ new Set();
      const current = selections[q.key] ?? "";
      return new Set(current.split(",").filter(Boolean));
    }, [isMultiSelect, selections, q.key]);
    const handleSelect = (option) => {
      if (isMultiSelect) {
        const next = new Set(multiSelected);
        if (next.has(option)) {
          next.delete(option);
        } else {
          next.add(option);
        }
        onSelect?.(q.key, Array.from(next).join(","));
        return;
      }
      onSelect?.(q.key, option);
      if (autoAdvance && !isLastStep) {
        animateTransition(() => onStepChange?.(step + 1), advanceDelay);
      }
    };
    const handleMultiContinue = () => {
      if (isLastStep) {
        return;
      }
      animateTransition(() => onStepChange?.(step + 1), advanceDelay);
    };
    const handleTextSubmit = (value) => {
      onSelect?.(q.key, value);
      if (!isLastStep) {
        animateTransition(() => onStepChange?.(step + 1), advanceDelay);
      }
    };
    const handleBack = () => {
      if (step > 0) {
        animateTransition(() => onStepChange?.(step - 1));
      }
    };
    return /* @__PURE__ */ jsxs11(
      "div",
      {
        ref,
        className: cn(
          "w-full max-w-lg bg-white rounded-2xl shadow-md border border-[var(--neutral-100)] overflow-clip",
          className
        ),
        style: {
          opacity: animating ? 0 : 1,
          transform: animating ? "translateY(8px)" : "none",
          transition: "all 300ms ease-out"
        },
        ...props,
        children: [
          (showProgress || showBack) && /* @__PURE__ */ jsxs11("div", { className: "px-6 pt-5", children: [
            showBack && step > 0 && /* @__PURE__ */ jsx17(BackButton, { onClick: handleBack }),
            showProgress && /* @__PURE__ */ jsx17(GradientProgress, { value: progress, accent: q.accent })
          ] }),
          /* @__PURE__ */ jsxs11(
            "div",
            {
              style: {
                display: "grid",
                gridTemplateColumns: q.illustration || q.pattern ? "88px 1fr" : "1fr",
                gap: 20,
                alignItems: "start",
                paddingLeft: 24,
                paddingRight: 24,
                paddingTop: 16,
                paddingBottom: 8
              },
              children: [
                (q.illustration || q.pattern) && /* @__PURE__ */ jsx17(IllustrationBox, { accent: q.accent, illustration: q.illustration, pattern: q.pattern }),
                /* @__PURE__ */ jsxs11("div", { style: { paddingTop: 4, minWidth: 0 }, children: [
                  /* @__PURE__ */ jsx17(
                    "h3",
                    {
                      style: {
                        fontSize: "1.25rem",
                        fontWeight: 700,
                        marginBottom: 4,
                        overflowWrap: "break-word",
                        color: "var(--foreground, #111827)",
                        fontFamily: "var(--font-heading, 'Montserrat', sans-serif)"
                      },
                      children: q.question
                    }
                  ),
                  q.helper && /* @__PURE__ */ jsx17("p", { className: "text-sm text-[var(--neutral-500)]", children: q.helper })
                ] })
              ]
            }
          ),
          isTextStep ? /* @__PURE__ */ jsx17(
            TextInputArea,
            {
              question: q,
              value: selections[q.key] ?? "",
              onSubmit: handleTextSubmit,
              isLastStep
            }
          ) : /* @__PURE__ */ jsxs11("div", { className: "px-6 py-4", children: [
            /* @__PURE__ */ jsx17(
              "div",
              {
                style: { display: "grid", gridTemplateColumns: `repeat(${q.columns ?? 2}, 1fr)`, gap: 10 },
                children: q.options.map((option) => /* @__PURE__ */ jsx17(
                  OptionButton,
                  {
                    option,
                    isSelected: isMultiSelect ? multiSelected.has(option) : selections[q.key] === option,
                    accent: q.accent,
                    onClick: () => handleSelect(option)
                  },
                  option
                ))
              }
            ),
            isMultiSelect && /* @__PURE__ */ jsx17(
              "button",
              {
                type: "button",
                disabled: multiSelected.size === 0,
                onClick: handleMultiContinue,
                className: "w-full mt-3 py-3 rounded-xl text-sm font-semibold text-white transition-opacity duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
                style: { backgroundColor: q.accent },
                children: q.submitLabel ?? (isLastStep ? "See Results \u2192" : "Continue \u2192")
              }
            )
          ] }),
          footer && /* @__PURE__ */ jsx17("div", { className: "px-6 pb-5", children: footer })
        ]
      }
    );
  }
);
SurveyStepCard.displayName = "SurveyStepCard";

// src/components/survey-step-card/patterns.tsx
import { Fragment as Fragment2, jsx as jsx18, jsxs as jsxs12 } from "react/jsx-runtime";
function ConcentricCircles({ accent }) {
  return /* @__PURE__ */ jsx18(Fragment2, { children: [14, 24, 34].map((r) => /* @__PURE__ */ jsx18("circle", { cx: "50%", cy: "50%", r, fill: "none", stroke: accent, strokeWidth: "0.8" }, r)) });
}
function DotGrid({ accent }) {
  return /* @__PURE__ */ jsx18(Fragment2, { children: Array.from({ length: 25 }).map((_, i) => /* @__PURE__ */ jsx18(
    "circle",
    {
      cx: 14 + i % 5 * 16,
      cy: 14 + Math.floor(i / 5) * 16,
      r: "1.8",
      fill: accent
    },
    i
  )) });
}
function OrbitalRings({ accent }) {
  return /* @__PURE__ */ jsxs12(Fragment2, { children: [
    /* @__PURE__ */ jsx18("circle", { cx: "50%", cy: "50%", r: "20", fill: "none", stroke: accent, strokeWidth: "0.7", strokeDasharray: "4 5" }),
    /* @__PURE__ */ jsx18("circle", { cx: "50%", cy: "50%", r: "30", fill: "none", stroke: accent, strokeWidth: "0.7", strokeDasharray: "3 6" }),
    /* @__PURE__ */ jsx18("circle", { cx: "68", cy: "22", r: "2", fill: accent, opacity: "0.4" })
  ] });
}
function CrossHatch({ accent }) {
  return /* @__PURE__ */ jsxs12(Fragment2, { children: [
    Array.from({ length: 8 }).map((_, i) => /* @__PURE__ */ jsx18(
      "line",
      {
        x1: i * 14 - 10,
        y1: "0",
        x2: i * 14 + 40,
        y2: "88",
        stroke: accent,
        strokeWidth: "0.6"
      },
      `a${i}`
    )),
    Array.from({ length: 8 }).map((_, i) => /* @__PURE__ */ jsx18(
      "line",
      {
        x1: i * 14 + 10,
        y1: "0",
        x2: i * 14 - 40,
        y2: "88",
        stroke: accent,
        strokeWidth: "0.6"
      },
      `b${i}`
    ))
  ] });
}
function DiamondGrid({ accent }) {
  return /* @__PURE__ */ jsx18(Fragment2, { children: Array.from({ length: 9 }).map((_, i) => /* @__PURE__ */ jsx18(
    "rect",
    {
      x: 14 + i % 3 * 22,
      y: 14 + Math.floor(i / 3) * 22,
      width: "10",
      height: "10",
      fill: "none",
      stroke: accent,
      strokeWidth: "0.7",
      transform: `rotate(45 ${19 + i % 3 * 22} ${19 + Math.floor(i / 3) * 22})`
    },
    i
  )) });
}
function RadialBurst({ accent }) {
  return /* @__PURE__ */ jsx18(Fragment2, { children: Array.from({ length: 12 }).map((_, i) => {
    const angle = i * 30 * Math.PI / 180;
    return /* @__PURE__ */ jsx18(
      "line",
      {
        x1: "44",
        y1: "44",
        x2: 44 + Math.cos(angle) * 36,
        y2: 44 + Math.sin(angle) * 36,
        stroke: accent,
        strokeWidth: "0.6"
      },
      i
    );
  }) });
}
var PATTERNS = {
  "concentric-circles": ConcentricCircles,
  "dot-grid": DotGrid,
  "orbital-rings": OrbitalRings,
  "cross-hatch": CrossHatch,
  "diamond-grid": DiamondGrid,
  "radial-burst": RadialBurst
};

// src/components/toast/Toast.tsx
import * as React13 from "react";
import { jsx as jsx19, jsxs as jsxs13 } from "react/jsx-runtime";
var VARIANT_STYLES = {
  success: {
    bg: "bg-[var(--success)]",
    icon: /* @__PURE__ */ jsx19("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx19("path", { d: "M20 6L9 17l-5-5" }) })
  },
  warning: {
    bg: "bg-[var(--warning)]",
    icon: /* @__PURE__ */ jsxs13("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsx19("path", { d: "M12 9v4" }),
      /* @__PURE__ */ jsx19("circle", { cx: "12", cy: "17", r: "0.5", fill: "currentColor" })
    ] })
  },
  error: {
    bg: "bg-[var(--error)]",
    icon: /* @__PURE__ */ jsx19("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx19("path", { d: "M18 6L6 18M6 6l12 12" }) })
  },
  info: {
    bg: "bg-[var(--info)]",
    icon: /* @__PURE__ */ jsxs13("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", children: [
      /* @__PURE__ */ jsx19("circle", { cx: "12", cy: "8", r: "0.5", fill: "currentColor" }),
      /* @__PURE__ */ jsx19("path", { d: "M12 12v5" })
    ] })
  }
};
var Toast = React13.forwardRef(
  ({ className, toast, duration = 250, visible = true, onDismiss, ...props }, ref) => {
    const style = VARIANT_STYLES[toast.variant];
    return /* @__PURE__ */ jsxs13(
      "div",
      {
        ref,
        role: "alert",
        className: cn(
          "bg-[var(--card-background,white)] rounded-[var(--radius-lg,0.5rem)] shadow-lg border border-[var(--neutral-100)] flex items-center gap-3 px-4 py-3 min-w-[260px] max-w-[400px]",
          className
        ),
        style: {
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(-8px)",
          transition: `all ${duration}ms ease-out`
        },
        ...props,
        children: [
          /* @__PURE__ */ jsx19(
            "div",
            {
              className: cn(
                style.bg,
                "size-6 rounded-full flex items-center justify-center text-white shrink-0"
              ),
              children: style.icon
            }
          ),
          /* @__PURE__ */ jsxs13("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx19("p", { className: "text-sm font-medium text-[var(--foreground)]", children: toast.title }),
            toast.description && /* @__PURE__ */ jsx19("p", { className: "text-xs text-[var(--neutral-500)] mt-0.5", children: toast.description })
          ] }),
          onDismiss && /* @__PURE__ */ jsx19(
            "button",
            {
              type: "button",
              onClick: () => onDismiss(toast.id),
              className: "text-[var(--neutral-400)] hover:text-[var(--neutral-600)] transition-colors shrink-0 p-0.5",
              "aria-label": "Dismiss",
              children: /* @__PURE__ */ jsx19("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ jsx19("path", { d: "M18 6L6 18M6 6l12 12" }) })
            }
          )
        ]
      }
    );
  }
);
Toast.displayName = "Toast";

// src/components/toast/ToastProvider.tsx
import * as React14 from "react";
import { jsx as jsx20, jsxs as jsxs14 } from "react/jsx-runtime";
var ToastContext = React14.createContext(null);
function ToastProvider({
  children,
  position = "top-right",
  duration = 250,
  autoDismiss = 4e3,
  maxVisible = 5
}) {
  const [toasts, setToasts] = React14.useState([]);
  const nextId = React14.useRef(0);
  const removeToast = React14.useCallback(
    (id) => {
      setToasts((prev) => prev.map((t) => t.id === id ? { ...t, visible: false } : t));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    },
    [duration]
  );
  React14.useEffect(() => {
    if (autoDismiss === 0) return;
    const timers = [];
    toasts.filter((t) => t.visible).forEach((t) => {
      const timer = setTimeout(() => removeToast(t.id), autoDismiss);
      timers.push(timer);
    });
    return () => timers.forEach(clearTimeout);
  }, [toasts, autoDismiss, removeToast]);
  const addToast = React14.useCallback(
    (options) => {
      const id = `toast-${nextId.current++}`;
      const newToast = {
        id,
        variant: options.variant ?? "info",
        title: options.title,
        description: options.description,
        visible: false
      };
      setToasts((prev) => {
        const updated = [...prev, newToast];
        if (updated.length > maxVisible) {
          return updated.slice(-maxVisible);
        }
        return updated;
      });
      requestAnimationFrame(() => {
        setToasts((prev) => prev.map((t) => t.id === id ? { ...t, visible: true } : t));
      });
    },
    [maxVisible]
  );
  const ctx = React14.useMemo(
    () => ({
      toast: addToast,
      success: (title, description) => addToast({ variant: "success", title, description }),
      error: (title, description) => addToast({ variant: "error", title, description }),
      warning: (title, description) => addToast({ variant: "warning", title, description }),
      info: (title, description) => addToast({ variant: "info", title, description }),
      dismiss: removeToast,
      dismissAll: () => setToasts([])
    }),
    [addToast, removeToast]
  );
  const positionClasses = {
    "top-right": "top-3 right-3 items-end",
    "top-center": "top-3 left-1/2 -translate-x-1/2 items-center",
    "bottom-right": "bottom-3 right-3 items-end",
    "bottom-center": "bottom-3 left-1/2 -translate-x-1/2 items-center"
  };
  return /* @__PURE__ */ jsxs14(ToastContext, { value: ctx, children: [
    children,
    /* @__PURE__ */ jsx20(
      "div",
      {
        className: cn("fixed z-50 flex flex-col gap-2 pointer-events-none", positionClasses[position]),
        "aria-live": "polite",
        children: toasts.map((t) => /* @__PURE__ */ jsx20("div", { className: "pointer-events-auto", children: /* @__PURE__ */ jsx20(
          Toast,
          {
            toast: t,
            visible: t.visible,
            duration,
            onDismiss: removeToast
          }
        ) }, t.id))
      }
    )
  ] });
}
function useToast() {
  const ctx = React14.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
}

// src/components/skeleton/Skeleton.tsx
import * as React15 from "react";
import { jsx as jsx21 } from "react/jsx-runtime";
var Skeleton = React15.forwardRef(
  ({
    className,
    shimmerDuration = 1800,
    baseColor,
    highlightColor,
    width,
    height,
    radius,
    style,
    ...props
  }, ref) => {
    const base = baseColor ?? "var(--neutral-200, #E1E4E8)";
    const highlight = highlightColor ?? "var(--neutral-50, #FAFBFC)";
    return /* @__PURE__ */ jsx21(
      "div",
      {
        ref,
        className: cn("animate-[skeleton-shimmer_var(--skeleton-duration)_infinite_ease-in-out]", className),
        style: {
          width: width ?? "100%",
          height: height ?? "1rem",
          borderRadius: radius ?? "0.25rem",
          background: `linear-gradient(90deg, ${base} 25%, ${highlight} 50%, ${base} 75%)`,
          backgroundSize: "200% 100%",
          animationDuration: `${shimmerDuration}ms`,
          animationName: "skeleton-shimmer",
          ...style
        },
        ...props
      }
    );
  }
);
Skeleton.displayName = "Skeleton";
var SkeletonCircle = React15.forwardRef(
  ({ size = 40, ...props }, ref) => /* @__PURE__ */ jsx21(Skeleton, { ref, width: size, height: size, radius: "9999px", ...props })
);
SkeletonCircle.displayName = "SkeletonCircle";
var SkeletonText = React15.forwardRef(
  ({ lines = 3, lineHeight = 12, gap = 8, lastLineWidth = 60, className, ...props }, ref) => /* @__PURE__ */ jsx21("div", { ref, className: cn("flex flex-col", className), style: { gap }, children: Array.from({ length: lines }).map((_, i) => /* @__PURE__ */ jsx21(
    Skeleton,
    {
      height: lineHeight,
      width: i === lines - 1 ? `${lastLineWidth}%` : "100%",
      ...props
    },
    i
  )) })
);
SkeletonText.displayName = "SkeletonText";
var injected = false;
function SkeletonStyles() {
  React15.useEffect(() => {
    if (injected || typeof document === "undefined") return;
    injected = true;
    const style = document.createElement("style");
    style.textContent = `@keyframes skeleton-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }`;
    document.head.appendChild(style);
    return () => {
    };
  }, []);
  return null;
}

// src/components/card-illustration/CardIllustration.tsx
import * as React16 from "react";
import { jsx as jsx22, jsxs as jsxs15 } from "react/jsx-runtime";
var CardIllustration = React16.forwardRef(
  ({
    className,
    accent,
    size = 88,
    sizeOverride,
    radius = 18,
    bgOpacity = 0.14,
    pattern,
    patternOpacity = 0.12,
    icon,
    dark = false,
    style,
    ...props
  }, ref) => {
    const containerBg = dark ? `rgba(255, 255, 255, ${0.06})` : alphaTint(accent, bgOpacity * 100);
    const pOpacity = dark ? Math.min(patternOpacity * 2.5, 0.2) : patternOpacity;
    const dimensionStyle = sizeOverride ? { width: sizeOverride, height: sizeOverride } : { width: size, height: size };
    return /* @__PURE__ */ jsxs15(
      "div",
      {
        ref,
        className: cn("relative flex items-center justify-center overflow-hidden shrink-0", className),
        style: {
          ...dimensionStyle,
          borderRadius: radius,
          backgroundColor: containerBg,
          ...style
        },
        ...props,
        children: [
          pattern && /* @__PURE__ */ jsx22(
            "svg",
            {
              className: "absolute inset-0 w-full h-full",
              viewBox: `0 0 ${size} ${size}`,
              style: { opacity: pOpacity },
              children: pattern
            }
          ),
          icon && /* @__PURE__ */ jsx22("div", { className: "relative flex items-center justify-center", children: icon })
        ]
      }
    );
  }
);
CardIllustration.displayName = "CardIllustration";

// src/icons/track-icons.tsx
import { jsx as jsx23, jsxs as jsxs16 } from "react/jsx-runtime";
function CreditScoreIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M10 32a14 14 0 0 1 28 0", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx23("path", { d: "M14 32a10 10 0 0 1 20 0", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("line", { x1: "24", y1: "32", x2: "32", y2: "20", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "32", r: "2.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "12", cy: "28", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "16", cy: "21", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "18", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "32", cy: "21", r: "1", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx23("circle", { cx: "36", cy: "28", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("path", { d: "M35 14l1.5-1.5", stroke: accent, strokeWidth: "1", opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "37.5", cy: "11.5", r: "1", fill: accent, opacity: "0.3" })
  ] });
}
function SavingsIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M16 16h16v20a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V16z", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("rect", { x: "14", y: "12", width: "20", height: "4", rx: "1", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx23("ellipse", { cx: "24", cy: "30", rx: "6", ry: "2", fill: accent, opacity: "0.12" }),
    /* @__PURE__ */ jsx23("ellipse", { cx: "24", cy: "27", rx: "6", ry: "2", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx23("ellipse", { cx: "24", cy: "33", rx: "6", ry: "2", fill: accent, opacity: "0.16" }),
    /* @__PURE__ */ jsx23("circle", { cx: "22", cy: "24", r: "2", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("circle", { cx: "26", cy: "22", r: "2", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M34 10l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "37", cy: "7", r: "0.8", fill: accent, opacity: "0.25" })
  ] });
}
function DtiIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("line", { x1: "24", y1: "10", x2: "24", y2: "38", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx23("rect", { x: "18", y: "36", width: "12", height: "3", rx: "1.5", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("line", { x1: "10", y1: "18", x2: "38", y2: "16", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx23("path", { d: "M6 18a4 4 0 0 0 8 0", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx23("line", { x1: "10", y1: "18", x2: "6", y2: "18", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("line", { x1: "10", y1: "18", x2: "14", y2: "18", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M34 16a4 4 0 0 0 8 0", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx23("line", { x1: "38", y1: "16", x2: "34", y2: "16", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("line", { x1: "38", y1: "16", x2: "42", y2: "16", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "10", r: "2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("circle", { cx: "10", cy: "22", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "38", cy: "20", r: "1", fill: accent, opacity: "0.2" })
  ] });
}
function DreamHomeIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M24 8L8 22v18h32V22z", stroke: accent, strokeWidth: "2", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx23("rect", { x: "20", y: "28", width: "8", height: "12", rx: "1", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 20c-1-3-5-3-5 0s5 6 5 6 5-3 5-6-4-3-5 0z", fill: accent, opacity: "0.25", stroke: accent, strokeWidth: "1" }),
    /* @__PURE__ */ jsx23("rect", { x: "12", y: "24", width: "5", height: "5", rx: "0.5", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx23("rect", { x: "31", y: "24", width: "5", height: "5", rx: "0.5", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx23("path", { d: "M34 8c0-2 2-2 2-4", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx23("rect", { x: "32", y: "10", width: "4", height: "8", rx: "0.5", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "38", cy: "6", r: "1", fill: accent, opacity: "0.3" })
  ] });
}
function MortgageTermsIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("rect", { x: "12", y: "6", width: "24", height: "36", rx: "2", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("path", { d: "M30 6v6h6", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("line", { x1: "17", y1: "16", x2: "31", y2: "16", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("line", { x1: "17", y1: "21", x2: "28", y2: "21", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("line", { x1: "17", y1: "26", x2: "31", y2: "26", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("line", { x1: "17", y1: "31", x2: "25", y2: "31", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("rect", { x: "16", y: "14", width: "16", height: "5", rx: "1", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx23("path", { d: "M17 36l2 2 4-4", stroke: accent, strokeWidth: "1.5", opacity: "0.5" }),
    /* @__PURE__ */ jsx23("circle", { cx: "34", cy: "8", r: "1", fill: accent, opacity: "0.2" })
  ] });
}
function BudgetIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("rect", { x: "12", y: "6", width: "24", height: "36", rx: "3", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("rect", { x: "16", y: "10", width: "16", height: "8", rx: "1.5", fill: accent, opacity: 0.1 }),
    /* @__PURE__ */ jsx23("rect", { x: "16", y: "10", width: "16", height: "8", rx: "1.5", fill: "none", stroke: accent, strokeWidth: "1", opacity: 0.3 }),
    /* @__PURE__ */ jsx23("text", { x: "27", y: "17", fill: accent, opacity: "0.4", fontSize: "6", fontWeight: "600", textAnchor: "end", fontFamily: "monospace", children: "$1,250" }),
    [0, 1, 2].map(
      (row) => [0, 1, 2].map((col) => /* @__PURE__ */ jsx23("rect", { x: 17 + col * 5, y: 22 + row * 5, width: "3.5", height: "3.5", rx: "0.5", fill: accent, opacity: row === 2 && col === 2 ? 0.35 : 0.12 }, `${row}-${col}`))
    ),
    /* @__PURE__ */ jsx23("rect", { x: "17", y: "37", width: "14", height: "3", rx: "0.5", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("path", { d: "M36 8l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4" })
  ] });
}
function TimelineIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M12 40c0-6 12-6 12-12s-8-6-8-12 8-6 8-12", stroke: accent, strokeWidth: "2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "28", r: "3", fill: accent, opacity: "0.2", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx23("circle", { cx: "16", cy: "16", r: "3", fill: accent, opacity: "0.2", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "4", r: "2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "12", cy: "40", r: "2.5", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("line", { x1: "24", y1: "4", x2: "24", y2: "10", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 4h6l-3 3 3 3h-6", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "32", cy: "24", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "8", cy: "32", r: "1", fill: accent, opacity: "0.15" })
  ] });
}
function StreakIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M24 6c0 8-10 12-10 22a10 10 0 0 0 20 0c0-10-10-14-10-22z", fill: accent, opacity: "0.15", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 18c0 5-5 7-5 12a5 5 0 0 0 10 0c0-5-5-7-5-12z", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx23("ellipse", { cx: "24", cy: "34", rx: "2.5", ry: "3", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "14", cy: "18", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "34", cy: "16", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("path", { d: "M32 10l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "35", cy: "7", r: "0.8", fill: accent, opacity: "0.3" })
  ] });
}
function DailyExerciseIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("line", { x1: "6", y1: "32", x2: "42", y2: "32", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "24", r: "8", fill: accent, opacity: "0.12", stroke: accent, strokeWidth: "2" }),
    [0, 45, 90, 135, 180].map((angle) => {
      const rad = angle * Math.PI / 180;
      return /* @__PURE__ */ jsx23(
        "line",
        {
          x1: 24 + Math.cos(rad) * 11,
          y1: 24 - Math.sin(rad) * 11,
          x2: 24 + Math.cos(rad) * 14,
          y2: 24 - Math.sin(rad) * 14,
          stroke: accent,
          strokeWidth: "1.5",
          strokeLinecap: "round",
          opacity: "0.3"
        },
        angle
      );
    }),
    /* @__PURE__ */ jsx23("path", { d: "M22 18l4-6-1 5h3l-4 6 1-5h-3z", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx23("rect", { x: "10", y: "34", width: "28", height: "4", rx: "1", fill: accent, opacity: "0.06" }),
    /* @__PURE__ */ jsx23("circle", { cx: "36", cy: "14", r: "1", fill: accent, opacity: "0.25" })
  ] });
}
function WeeklyChallengeIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M16 10h16v12a8 8 0 0 1-16 0V10z", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("path", { d: "M16 14c-4 0-6 2-6 5s2 5 6 5", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M32 14c4 0 6 2 6 5s-2 5-6 5", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("line", { x1: "24", y1: "30", x2: "24", y2: "36", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("rect", { x: "18", y: "36", width: "12", height: "3", rx: "1.5", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 14l1.5 3 3.5.5-2.5 2.5.5 3.5L24 22l-3 1.5.5-3.5-2.5-2.5 3.5-.5z", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx23("circle", { cx: "36", cy: "8", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M38 6l1.5-1.5", stroke: accent, strokeWidth: "1", opacity: "0.4" })
  ] });
}
function SelfPacedIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "24", r: "16", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "24", r: "12", stroke: accent, strokeWidth: "0.8", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "10", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "38", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "10", cy: "24", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "38", cy: "24", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 14l3 10-3 2-3-2z", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 34l3-10-3-2-3 2z", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "24", cy: "24", r: "2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M36 10l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4" })
  ] });
}
function CelebrationIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M24 8l3 9h9l-7 5 3 9-8-6-8 6 3-9-7-5h9z", fill: accent, opacity: "0.2", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx23("rect", { x: "8", y: "12", width: "3", height: "3", rx: "0.5", fill: accent, opacity: "0.25", transform: "rotate(15 9.5 13.5)" }),
    /* @__PURE__ */ jsx23("rect", { x: "36", y: "10", width: "3", height: "3", rx: "0.5", fill: accent, opacity: "0.2", transform: "rotate(-20 37.5 11.5)" }),
    /* @__PURE__ */ jsx23("rect", { x: "10", y: "30", width: "2.5", height: "2.5", rx: "0.5", fill: accent, opacity: "0.15", transform: "rotate(30 11.25 31.25)" }),
    /* @__PURE__ */ jsx23("rect", { x: "35", y: "32", width: "2.5", height: "2.5", rx: "0.5", fill: accent, opacity: "0.2", transform: "rotate(-10 36.25 33.25)" }),
    /* @__PURE__ */ jsx23("circle", { cx: "14", cy: "22", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("circle", { cx: "34", cy: "24", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("circle", { cx: "20", cy: "38", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "30", cy: "40", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx23("path", { d: "M12 8l-2-3", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx23("path", { d: "M38 8l2-3", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function DownPaymentIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    [0, 1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx23("ellipse", { cx: "24", cy: 36 - i * 4, rx: "10", ry: "3", fill: accent, opacity: 0.06 + i * 0.04, stroke: accent, strokeWidth: i === 4 ? "1.5" : "0.8" }, i)),
    /* @__PURE__ */ jsx23("text", { x: "24", y: "23", fill: accent, opacity: "0.35", fontSize: "8", fontWeight: "700", textAnchor: "middle", fontFamily: "sans-serif", children: "$" }),
    /* @__PURE__ */ jsx23("line", { x1: "14", y1: "36", x2: "14", y2: "20", stroke: accent, strokeWidth: "0.8", opacity: "0.15" }),
    /* @__PURE__ */ jsx23("line", { x1: "34", y1: "36", x2: "34", y2: "20", stroke: accent, strokeWidth: "0.8", opacity: "0.15" }),
    /* @__PURE__ */ jsx23("circle", { cx: "36", cy: "12", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx23("path", { d: "M34 10l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4" })
  ] });
}
function PreApprovalIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("path", { d: "M24 6L10 12v12c0 10 14 18 14 18s14-8 14-18V12z", fill: accent, opacity: "0.08", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 12L14 16v8c0 7 10 13 10 13s10-6 10-13V16z", fill: accent, opacity: "0.06" }),
    /* @__PURE__ */ jsx23("path", { d: "M18 24l4 4 8-8", stroke: accent, strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", opacity: "0.5" }),
    /* @__PURE__ */ jsx23("circle", { cx: "36", cy: "8", r: "1", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx23("path", { d: "M38 6l1-1", stroke: accent, strokeWidth: "1", opacity: "0.3" })
  ] });
}
function NeighborhoodIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs16("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx23("rect", { x: "4", y: "36", width: "40", height: "4", rx: "1", fill: accent, opacity: "0.06" }),
    /* @__PURE__ */ jsx23("path", { d: "M10 26L6 30v6h8v-6z", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("rect", { x: "8", y: "32", width: "3", height: "4", rx: "0.5", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx23("path", { d: "M24 14L16 22v14h16V22z", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx23("rect", { x: "21", y: "26", width: "6", height: "10", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("rect", { x: "18", y: "24", width: "4", height: "4", rx: "0.5", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx23("rect", { x: "26", y: "24", width: "4", height: "4", rx: "0.5", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx23("path", { d: "M38 22L34 26v10h8v-10z", stroke: accent, strokeWidth: "1.5", opacity: "0.3" }),
    /* @__PURE__ */ jsx23("rect", { x: "36", y: "30", width: "3", height: "6", rx: "0.5", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx23("circle", { cx: "13", cy: "20", r: "3", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx23("line", { x1: "13", y1: "23", x2: "13", y2: "26", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx23("circle", { cx: "40", cy: "14", r: "1", fill: accent, opacity: "0.2" })
  ] });
}
var TRACK_ICONS = {
  "credit-score": CreditScoreIcon,
  savings: SavingsIcon,
  dti: DtiIcon,
  "dream-home": DreamHomeIcon,
  "mortgage-terms": MortgageTermsIcon,
  budget: BudgetIcon,
  timeline: TimelineIcon,
  streak: StreakIcon,
  "daily-exercise": DailyExerciseIcon,
  "weekly-challenge": WeeklyChallengeIcon,
  "self-paced": SelfPacedIcon,
  celebration: CelebrationIcon,
  "down-payment": DownPaymentIcon,
  "pre-approval": PreApprovalIcon,
  neighborhood: NeighborhoodIcon
};

// src/icons/dashboard-icons.tsx
import { jsx as jsx24, jsxs as jsxs17 } from "react/jsx-runtime";
function DawnIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "30", x2: "44", y2: "30", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M14 30a10 10 0 0 1 20 0", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx24("path", { d: "M14 30a10 10 0 0 1 20 0", stroke: accent, strokeWidth: "2", fill: "none" }),
    [0, 30, 60, 90, 120, 150].map((angle) => {
      const rad = angle * Math.PI / 180;
      return /* @__PURE__ */ jsx24(
        "line",
        {
          x1: 24 + Math.cos(rad) * 13,
          y1: 30 - Math.sin(rad) * 13,
          x2: 24 + Math.cos(rad) * 17,
          y2: 30 - Math.sin(rad) * 17,
          stroke: accent,
          strokeWidth: "1.5",
          strokeLinecap: "round",
          opacity: "0.3"
        },
        angle
      );
    }),
    /* @__PURE__ */ jsx24("rect", { x: "8", y: "34", width: "5", height: "5", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M9.5 37l1.5 1.5 2.5-2.5", stroke: accent, strokeWidth: "1", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("rect", { x: "16", y: "34", width: "5", height: "5", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M17.5 37l1.5 1.5 2.5-2.5", stroke: accent, strokeWidth: "1", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("rect", { x: "24", y: "34", width: "5", height: "5", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("rect", { x: "32", y: "34", width: "5", height: "5", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.1" }),
    /* @__PURE__ */ jsx24("circle", { cx: "38", cy: "14", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 12l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 28c2-1 3 0 5-1", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeLinecap: "round" })
  ] });
}
function SignalIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M10 10h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H18l-6 5v-5h-2a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z",
        fill: accent,
        opacity: "0.1",
        stroke: accent,
        strokeWidth: "2"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "15", y1: "16", x2: "27", y2: "16", stroke: accent, strokeWidth: "1.5", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "15", y1: "20", x2: "23", y2: "20", stroke: accent, strokeWidth: "1.5", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M20 28h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2v3l-4-3h-10a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z",
        fill: accent,
        fillOpacity: "0.06",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.3"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "27", cy: "34", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "31", cy: "34", r: "1.2", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("circle", { cx: "35", cy: "34", r: "1.2", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 8c2 0 3 1 3 3", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 5c4 0 6 2 6 6", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "32", cy: "10", r: "2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "4", r: "0.8", fill: accent, opacity: "0.25" })
  ] });
}
function PulseIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M8 38L8 12", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M8 38L42 38", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx24("line", { x1: "8", y1: "20", x2: "42", y2: "20", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "8", y1: "28", x2: "42", y2: "28", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M8 32 L14 28 L20 30 L26 18 L32 22 L38 14 L42 16 L42 38 L8 38Z",
        fill: accent,
        opacity: "0.08"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M8 32 L14 28 L20 30 L26 18 L32 22 L38 14 L42 16",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M36 16l4-2", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.4" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 14l0 3.5", stroke: accent, strokeWidth: "1", strokeLinecap: "round", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 14l-3 0", stroke: accent, strokeWidth: "1", strokeLinecap: "round", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "14", cy: "28", r: "1.5", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("circle", { cx: "26", cy: "18", r: "2", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "38", cy: "14", r: "2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("path", { d: "M12 8l2 3 2-5 2 4 2-2", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "10", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 8l2-2", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round" })
  ] });
}
function AtlasIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M6 36c4-2 8 1 12-1s8-3 12-1 8 2 12-1", stroke: accent, strokeWidth: "0.8", opacity: "0.12", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 40c4-2 8 1 12-1s8-3 12-1 8 2 12-1", stroke: accent, strokeWidth: "0.8", opacity: "0.08", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 32c4-1 8 2 12 0s8-2 12 0 8 1 12-1", stroke: accent, strokeWidth: "0.8", opacity: "0.1", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 6c-6 0-10 4.5-10 10 0 8 10 18 10 18s10-10 10-18c0-5.5-4-10-10-10z",
        fill: accent,
        opacity: "0.1",
        stroke: accent,
        strokeWidth: "2"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "16", r: "4", fill: accent, fillOpacity: "0.25", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "14", r: "1.5", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("ellipse", { cx: "24", cy: "38", rx: "12", ry: "3", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeDasharray: "3 3", fill: "none" }),
    /* @__PURE__ */ jsx24("rect", { x: "12", y: "28", width: "3", height: "3", rx: "0.5", fill: accent, opacity: "0.12" }),
    /* @__PURE__ */ jsx24("rect", { x: "33", y: "26", width: "3", height: "3", rx: "0.5", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx24("rect", { x: "16", y: "24", width: "2", height: "2", rx: "0.3", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "8", r: "3", stroke: accent, strokeWidth: "0.8", opacity: "0.2", fill: "none" }),
    /* @__PURE__ */ jsx24("line", { x1: "40", y1: "5.5", x2: "40", y2: "6.5", stroke: accent, strokeWidth: "0.8", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("line", { x1: "40", y1: "9.5", x2: "40", y2: "10.5", stroke: accent, strokeWidth: "0.8", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "10", r: "0.8", fill: accent, opacity: "0.2" })
  ] });
}
function MyPipelineIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "40", x2: "42", y2: "40", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "32", x2: "42", y2: "32", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "24", x2: "42", y2: "24", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "8",
        y: "14",
        width: "8",
        height: "26",
        rx: "1.5",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "20",
        y: "20",
        width: "8",
        height: "20",
        rx: "1.5",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "32",
        y: "26",
        width: "8",
        height: "14",
        rx: "1.5",
        fill: accent,
        fillOpacity: "0.06",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M16 22l4 0", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M19 21l1 1-1 1", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M28 28l4 0", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M31 27l1 1-1 1", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "11", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "17", r: "1.5", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "23", r: "1.5", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M38 9l3-3", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M41 6l0 2", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M41 6l-2 0", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "8", r: "0.8", fill: accent, opacity: "0.2" })
  ] });
}
function ActionsIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "18", stroke: accent, strokeWidth: "0.5", opacity: "0.08", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "14", stroke: accent, strokeWidth: "0.5", opacity: "0.1", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 6 L14 26 L22 26 L20 42 L32 22 L24 22 Z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M22 14l-3 8", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "20", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "28", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "16", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "24", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "38", r: "1", fill: accent, opacity: "0.18" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "36", r: "5", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.5", opacity: "0.5" }),
    /* @__PURE__ */ jsx24("path", { d: "M33.5 36l1.8 1.8 3.2-3.5", stroke: accent, strokeWidth: "1.2", opacity: "0.7", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "8", r: "0.8", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M38 6l2 2", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round" })
  ] });
}
function BrainIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "24", r: "20", stroke: accent, strokeWidth: "0.5", opacity: "0.08", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M22 10c-5 0-9 4-9 9 0 2 .5 3.5 1.5 5-1 1.5-1.5 3-1.5 4.5 0 4 3.5 7.5 9 7.5V10z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M26 10c5 0 9 4 9 9 0 2-.5 3.5-1.5 5 1 1.5 1.5 3 1.5 4.5 0 4-3.5 7.5-9 7.5V10z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "24", y1: "11", x2: "24", y2: "35", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeDasharray: "2 2" }),
    /* @__PURE__ */ jsx24("path", { d: "M17 16c2 1 3 3 3 5", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M16 24c1.5 0 3 1.5 4 3", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M31 16c-2 1-3 3-3 5", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M32 24c-1.5 0-3 1.5-4 3", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "18", r: "1.2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "28", cy: "22", r: "1.2", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "28", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "28", cy: "30", r: "1.2", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("path", { d: "M20 18c2 1 6 3 8 4", stroke: accent, strokeWidth: "0.8", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M24 4l0 3", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M21 5l1 1.5", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M27 5l-1 1.5", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "40", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 38l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function FlowIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "14", x2: "14", y2: "14", stroke: accent, strokeWidth: "1", opacity: "0.12", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "36", x2: "14", y2: "36", stroke: accent, strokeWidth: "1", opacity: "0.1", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "18", x2: "14", y2: "18", stroke: accent, strokeWidth: "0.8", opacity: "0.08", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "32", x2: "14", y2: "32", stroke: accent, strokeWidth: "0.8", opacity: "0.08", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M6 24 L38 24",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M34 18 L42 24 L34 30",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fill: accent,
        fillOpacity: "0.1"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "24", r: "3.5", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.5", opacity: "0.7" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "3.5", fill: accent, fillOpacity: "0.1", stroke: accent, strokeWidth: "1.5", opacity: "0.5" }),
    /* @__PURE__ */ jsx24("circle", { cx: "32", cy: "24", r: "3.5", fill: accent, fillOpacity: "0.08", stroke: accent, strokeWidth: "1.5", opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "24", r: "1", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "32", cy: "24", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M42 12c-2 1-3 2-3 3", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "40", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 38l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function DocsIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "42", x2: "44", y2: "42", stroke: accent, strokeWidth: "0.5", opacity: "0.1" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "38", x2: "14", y2: "38", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "12",
        y: "14",
        width: "20",
        height: "26",
        rx: "1.5",
        fill: accent,
        fillOpacity: "0.06",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.3",
        transform: "rotate(-8 22 27)"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "14",
        y: "12",
        width: "20",
        height: "26",
        rx: "1.5",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.5",
        transform: "rotate(-3 24 25)"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "14",
        y: "10",
        width: "20",
        height: "26",
        rx: "1.5",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "17", y1: "16", x2: "29", y2: "16", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "17", y1: "20", x2: "27", y2: "20", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "17", y1: "24", x2: "28", y2: "24", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("rect", { x: "17", y: "29", width: "14", height: "2", rx: "1", stroke: accent, strokeWidth: "0.8", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx24("rect", { x: "17", y: "29", width: "9", height: "2", rx: "1", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M31 8c1.5 0 2.5 1 2.5 2.5v3c0 1-1 2-2 2s-2-1-2-2v-2.5",
        stroke: accent,
        strokeWidth: "1",
        opacity: "0.4",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "10", r: "1.8", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "8", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 6l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function RateAlertIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M14 8c0-3 4-5 10-5s10 2 10 5", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M10 6c1-3 6-5 14-5s13 2 14 5", stroke: accent, strokeWidth: "0.8", opacity: "0.1", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 8c-6 0-10 4-10 10v8l-3 4h26l-3-4v-8c0-6-4-10-10-10z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M22 6 v-2 h4 v2", stroke: accent, strokeWidth: "1.5", opacity: "0.5", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M22 32a2 2 0 0 0 4 0", stroke: accent, strokeWidth: "1.5", opacity: "0.5", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "12", r: "3", fill: accent, opacity: "0.7" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "12", r: "5", stroke: accent, strokeWidth: "1", opacity: "0.25", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M8 42 L14 40 L20 41 L26 36 L32 38 L40 34",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.4",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "26", cy: "36", r: "1.2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "34", r: "1.5", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "10", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function PreQualIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "40", x2: "44", y2: "40", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "32", x2: "44", y2: "32", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "24", x2: "44", y2: "24", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "6",
        y: "30",
        width: "12",
        height: "10",
        rx: "1",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "18",
        y: "22",
        width: "12",
        height: "18",
        rx: "1",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "30",
        y: "14",
        width: "12",
        height: "26",
        rx: "1",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M33 19l2.5 2.5 5-5",
        stroke: accent,
        strokeWidth: "2",
        opacity: "0.8",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "27", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "19", r: "1.2", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "11", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("line", { x1: "14", y1: "26", x2: "22", y2: "20", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeDasharray: "1.5 2" }),
    /* @__PURE__ */ jsx24("line", { x1: "26", y1: "18", x2: "34", y2: "12", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeDasharray: "1.5 2" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 6l0 3", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "10", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function LoanVolumeIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "40", x2: "44", y2: "40", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "32", x2: "44", y2: "32", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "24", x2: "44", y2: "24", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "16", x2: "44", y2: "16", stroke: accent, strokeWidth: "0.5", opacity: "0.06" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "6",
        y: "28",
        width: "7",
        height: "12",
        rx: "1",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.5",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "14",
        y: "22",
        width: "7",
        height: "18",
        rx: "1",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.65",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "22",
        y: "16",
        width: "7",
        height: "24",
        rx: "1",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "30",
        y: "10",
        width: "7",
        height: "30",
        rx: "1",
        fill: accent,
        fillOpacity: "0.14",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("ellipse", { cx: "40", cy: "14", rx: "4", ry: "1.3", fill: accent, fillOpacity: "0.2", stroke: accent, strokeWidth: "1", opacity: "0.5" }),
    /* @__PURE__ */ jsx24("ellipse", { cx: "40", cy: "11", rx: "4", ry: "1.3", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1", opacity: "0.4" }),
    /* @__PURE__ */ jsx24("ellipse", { cx: "40", cy: "8", rx: "4", ry: "1.3", fill: accent, fillOpacity: "0.1", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 6.5l0 3", stroke: accent, strokeWidth: "0.8", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M38.8 7.5c0-.5.5-.8 1.2-.8s1.2.3 1.2.8-.5.6-1.2.7-1.2.2-1.2.7.5.8 1.2.8 1.2-.3 1.2-.8", stroke: accent, strokeWidth: "0.6", opacity: "0.5", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "10", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function ClosingIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "42", x2: "34", y2: "42", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "6",
        y: "10",
        width: "28",
        height: "28",
        rx: "2",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "16", x2: "34", y2: "16", stroke: accent, strokeWidth: "1.5", opacity: "0.4" }),
    /* @__PURE__ */ jsx24("line", { x1: "12", y1: "7", x2: "12", y2: "12", stroke: accent, strokeWidth: "1.5", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "28", y1: "7", x2: "28", y2: "12", stroke: accent, strokeWidth: "1.5", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "13", y1: "20", x2: "13", y2: "36", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("line", { x1: "20", y1: "20", x2: "20", y2: "36", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("line", { x1: "27", y1: "20", x2: "27", y2: "36", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "24", x2: "34", y2: "24", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "30", x2: "34", y2: "30", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "21", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "17", cy: "21", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "21", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "27", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "27", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "31", cy: "27", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "33", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "17", cy: "33", r: "0.8", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "17", cy: "27", r: "3", fill: accent, fillOpacity: "0.25", stroke: accent, strokeWidth: "1.2", opacity: "0.7" }),
    /* @__PURE__ */ jsx24("path", { d: "M15.5 27l1.2 1.2 2.2-2.4", stroke: accent, strokeWidth: "1", opacity: "0.8", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "38", cy: "12", r: "3", stroke: accent, strokeWidth: "1.5", opacity: "0.6", fill: "none" }),
    /* @__PURE__ */ jsx24("line", { x1: "40.5", y1: "14", x2: "44", y2: "17.5", stroke: accent, strokeWidth: "1.5", opacity: "0.55", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "42.5", y1: "16", x2: "43.5", y2: "15", stroke: accent, strokeWidth: "1.2", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "38", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 36l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function HRAssessmentsIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "44", x2: "44", y2: "44", stroke: accent, strokeWidth: "0.5", opacity: "0.1" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "10",
        y: "8",
        width: "26",
        height: "34",
        rx: "2",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("rect", { x: "18", y: "4", width: "10", height: "6", rx: "1", fill: accent, fillOpacity: "0.2", stroke: accent, strokeWidth: "1.5", opacity: "0.5", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M17 22 L23 17 L29 22 L29 28 L17 28 Z",
        fill: accent,
        fillOpacity: "0.15",
        stroke: accent,
        strokeWidth: "1.2",
        opacity: "0.6",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "23", y1: "17", x2: "23", y2: "22", stroke: accent, strokeWidth: "0.6", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("rect", { x: "21.5", y: "24", width: "3", height: "4", stroke: accent, strokeWidth: "0.6", opacity: "0.4", fill: "none" }),
    /* @__PURE__ */ jsx24("rect", { x: "14", y: "32", width: "6", height: "2.5", rx: "1.2", fill: accent, fillOpacity: "0.35" }),
    /* @__PURE__ */ jsx24("rect", { x: "21", y: "32", width: "6", height: "2.5", rx: "1.2", fill: accent, fillOpacity: "0.22" }),
    /* @__PURE__ */ jsx24("rect", { x: "28", y: "32", width: "6", height: "2.5", rx: "1.2", fill: accent, fillOpacity: "0.12" }),
    /* @__PURE__ */ jsx24("line", { x1: "14", y1: "37", x2: "32", y2: "37", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "14", y1: "39.5", x2: "28", y2: "39.5", stroke: accent, strokeWidth: "0.8", opacity: "0.12", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "12", r: "2.5", stroke: accent, strokeWidth: "1", opacity: "0.35", fill: accent, fillOpacity: "0.1" }),
    /* @__PURE__ */ jsx24("path", { d: "M38.8 12l1 1 1.7-1.8", stroke: accent, strokeWidth: "1", opacity: "0.5", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "14", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 12l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function HSProgressIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M4 38c4-1 8 0 12-1", stroke: accent, strokeWidth: "0.5", opacity: "0.1", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M32 12c4-1 8 0 12-1", stroke: accent, strokeWidth: "0.5", opacity: "0.08", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M6 40 C 10 32, 18 34, 20 26 S 28 14, 36 12 L 42 8",
        stroke: accent,
        strokeWidth: "2",
        opacity: "0.6",
        strokeLinecap: "round",
        strokeDasharray: "1 0",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M42 8 L 44 6",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.4",
        strokeLinecap: "round",
        strokeDasharray: "2 2",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M6 40 C 10 32, 18 34, 20 26 S 28 14, 36 12",
        stroke: accent,
        strokeWidth: "5",
        opacity: "0.08",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "10", y1: "36", x2: "10", y2: "28", stroke: accent, strokeWidth: "1.2", opacity: "0.7", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M10 28 L15 30 L10 32 Z", fill: accent, fillOpacity: "0.4", stroke: accent, strokeWidth: "0.8", opacity: "0.6", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "26", x2: "22", y2: "18", stroke: accent, strokeWidth: "1.2", opacity: "0.55", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M22 18 L27 20 L22 22 Z", fill: accent, fillOpacity: "0.3", stroke: accent, strokeWidth: "0.8", opacity: "0.5", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "36", y1: "12", x2: "36", y2: "4", stroke: accent, strokeWidth: "1.2", opacity: "0.45", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 4 L41 6 L36 8 Z", fill: accent, fillOpacity: "0.25", stroke: accent, strokeWidth: "0.8", opacity: "0.45", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "36", r: "1.2", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "26", r: "1.2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "12", r: "1.2", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "10", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function OpenHouseIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "40", x2: "44", y2: "40", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "42", x2: "14", y2: "42", stroke: accent, strokeWidth: "0.5", opacity: "0.1", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "34", y1: "42", x2: "42", y2: "42", stroke: accent, strokeWidth: "0.5", opacity: "0.1", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M10 40 L10 22 L24 12 L38 22 L38 40 Z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M8 23 L24 11 L40 23",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fill: "none",
        opacity: "0.6"
      }
    ),
    /* @__PURE__ */ jsx24("rect", { x: "20", y: "28", width: "8", height: "12", stroke: accent, strokeWidth: "1.5", opacity: "0.4", fill: "none", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M20 28 L 16 30 L 16 41 L 20 40 Z",
        fill: accent,
        fillOpacity: "0.18",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.7",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "18", cy: "35", r: "0.8", fill: accent, opacity: "0.6" }),
    /* @__PURE__ */ jsx24("rect", { x: "13", y: "26", width: "4", height: "4", rx: "0.5", stroke: accent, strokeWidth: "1", opacity: "0.35", fill: accent, fillOpacity: "0.1" }),
    /* @__PURE__ */ jsx24("rect", { x: "31", y: "26", width: "4", height: "4", rx: "0.5", stroke: accent, strokeWidth: "1", opacity: "0.35", fill: accent, fillOpacity: "0.1" }),
    /* @__PURE__ */ jsx24("line", { x1: "38", y1: "10", x2: "38", y2: "22", stroke: accent, strokeWidth: "1.2", opacity: "0.6", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M38 10 L46 12 L42 14 L46 16 L38 16 Z", fill: accent, fillOpacity: "0.3", stroke: accent, strokeWidth: "1", opacity: "0.6", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "10", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function MailboxIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "42", x2: "44", y2: "42", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M8 42v-2", stroke: accent, strokeWidth: "0.6", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M12 42v-1.5", stroke: accent, strokeWidth: "0.6", opacity: "0.18", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 42v-2", stroke: accent, strokeWidth: "0.6", opacity: "0.18", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 42v-1.5", stroke: accent, strokeWidth: "0.6", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "20", y1: "42", x2: "20", y2: "26", stroke: accent, strokeWidth: "2", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M10 26 L10 18 a8 4 0 0 1 16 0 L26 26 Z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "14", y1: "22", x2: "22", y2: "22", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "14", y1: "24", x2: "20", y2: "24", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "23.5", r: "0.8", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24("line", { x1: "26", y1: "14", x2: "26", y2: "22", stroke: accent, strokeWidth: "1.5", opacity: "0.6", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M26 14 L33 16 L26 18 Z", fill: accent, fillOpacity: "0.4", stroke: accent, strokeWidth: "1", opacity: "0.7", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("rect", { x: "28", y: "20", width: "10", height: "7", rx: "0.5", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.2", opacity: "0.6", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M28 20 L33 24 L38 20", stroke: accent, strokeWidth: "1", opacity: "0.5", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "20", r: "2", fill: accent, opacity: "0.55" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "10", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function FollowupIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "18", stroke: accent, strokeWidth: "0.5", opacity: "0.08", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "14", stroke: accent, strokeWidth: "0.5", opacity: "0.1", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "circle",
      {
        cx: "22",
        cy: "24",
        r: "10",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "15", x2: "22", y2: "16.5", stroke: accent, strokeWidth: "1", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "31.5", x2: "22", y2: "33", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "13", y1: "24", x2: "14.5", y2: "24", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "29.5", y1: "24", x2: "31", y2: "24", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "24", x2: "22", y2: "18", stroke: accent, strokeWidth: "1.5", opacity: "0.7", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "24", x2: "27", y2: "26", stroke: accent, strokeWidth: "1.5", opacity: "0.7", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "24", r: "1", fill: accent, opacity: "0.8" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M34 12 a 14 14 0 0 1 4 16",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.5",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M37 26 L 38 28 L 40 27", stroke: accent, strokeWidth: "1.2", opacity: "0.5", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "38", cy: "10", r: "2.5", fill: accent, opacity: "0.6" }),
    /* @__PURE__ */ jsx24("circle", { cx: "38", cy: "10", r: "4", stroke: accent, strokeWidth: "1", opacity: "0.2", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "40", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 38l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function AppGridIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "6", r: "0.6", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "44", cy: "6", r: "0.6", fill: accent, opacity: "0.12" }),
    /* @__PURE__ */ jsx24("circle", { cx: "44", cy: "42", r: "0.6", fill: accent, opacity: "0.12" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "42", r: "0.6", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "10",
        y: "10",
        width: "12",
        height: "12",
        rx: "2.5",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "16", cy: "16", r: "1.5", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "26",
        y: "10",
        width: "12",
        height: "12",
        rx: "2.5",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M30 16l2 2 4-4", stroke: accent, strokeWidth: "1.2", opacity: "0.6", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "10",
        y: "26",
        width: "12",
        height: "12",
        rx: "2.5",
        fill: accent,
        fillOpacity: "0.08",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "13", y1: "30", x2: "19", y2: "30", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "13", y1: "33", x2: "17", y2: "33", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "26",
        y: "26",
        width: "12",
        height: "12",
        rx: "2.5",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "32", cy: "32", r: "2", stroke: accent, strokeWidth: "1", opacity: "0.45", fill: accent, fillOpacity: "0.15" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "16", x2: "26", y2: "16", stroke: accent, strokeWidth: "0.8", opacity: "0.3", strokeDasharray: "1 1.5" }),
    /* @__PURE__ */ jsx24("line", { x1: "16", y1: "22", x2: "16", y2: "26", stroke: accent, strokeWidth: "0.8", opacity: "0.3", strokeDasharray: "1 1.5" }),
    /* @__PURE__ */ jsx24("line", { x1: "32", y1: "22", x2: "32", y2: "26", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeDasharray: "1 1.5" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "32", x2: "26", y2: "32", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeDasharray: "1 1.5" }),
    /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "12", r: "1.8", fill: accent, opacity: "0.7" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 4l0 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M39 5l2 0", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" })
  ] });
}
function FunnelIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "8", x2: "44", y2: "8", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "44", x2: "42", y2: "44", stroke: accent, strokeWidth: "0.5", opacity: "0.1" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M8 10 L40 10 L28 24 L28 36 L20 36 L20 24 Z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "11", y1: "14", x2: "37", y2: "14", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "15", y1: "18", x2: "33", y2: "18", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "19", y1: "22", x2: "29", y2: "22", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "20", y1: "24", x2: "20", y2: "36", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("line", { x1: "28", y1: "24", x2: "28", y2: "36", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M24 38c-1 1-1 2 0 2.5s1-1.5 0-2.5z", fill: accent, fillOpacity: "0.5", stroke: accent, strokeWidth: "0.8", opacity: "0.6" }),
    /* @__PURE__ */ jsx24("path", { d: "M22 42c-.6.6-.6 1.2 0 1.5s.6-.9 0-1.5z", fill: accent, fillOpacity: "0.35", stroke: accent, strokeWidth: "0.6", opacity: "0.5" }),
    /* @__PURE__ */ jsx24("path", { d: "M26 43c-.5.5-.5 1 0 1.3s.5-.8 0-1.3z", fill: accent, fillOpacity: "0.3", stroke: accent, strokeWidth: "0.6", opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "14", cy: "7", r: "1", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "6", r: "1.2", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "28", cy: "6", r: "1.2", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "34", cy: "7", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M42 14l-2 0", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M42 22l-2 0", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "40", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 38l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function TrophyIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "44", x2: "42", y2: "44", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "10", y1: "42", x2: "38", y2: "42", stroke: accent, strokeWidth: "0.5", opacity: "0.1", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M16 12 L32 12 L31 24 a7 7 0 0 1 -14 0 Z",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M16 14 a4 4 0 0 0 0 8",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.55",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M32 14 a4 4 0 0 1 0 8",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.55",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "24", y1: "31", x2: "24", y2: "36", stroke: accent, strokeWidth: "2", opacity: "0.6", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("rect", { x: "18", y: "36", width: "12", height: "3", rx: "0.5", fill: accent, fillOpacity: "0.2", stroke: accent, strokeWidth: "1.5", opacity: "0.6", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("rect", { x: "16", y: "39", width: "16", height: "2", rx: "0.5", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.2", opacity: "0.5", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "16", x2: "22", y2: "22", stroke: accent, strokeWidth: "1.2", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "20", y1: "17", x2: "22", y2: "16", stroke: accent, strokeWidth: "1.2", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 4 L25.5 7 L29 7.5 L26.5 10 L27 13 L24 11.5 L21 13 L21.5 10 L19 7.5 L22.5 7 Z",
        fill: accent,
        fillOpacity: "0.4",
        stroke: accent,
        strokeWidth: "1",
        opacity: "0.7",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "38", cy: "10", r: "0.8", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "10", r: "0.6", fill: accent, opacity: "0.2" })
  ] });
}
function TeamPipelineIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "42", x2: "44", y2: "42", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "38", x2: "14", y2: "38", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("line", { x1: "34", y1: "38", x2: "44", y2: "38", stroke: accent, strokeWidth: "0.5", opacity: "0.08" }),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "16", r: "3.5", fill: accent, fillOpacity: "0.18", stroke: accent, strokeWidth: "1.5", opacity: "0.6" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M4 36 c0 -5 3 -8 6 -8 s6 3 6 8",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.55",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "18", cy: "14", r: "3", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.5", opacity: "0.5" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M13 36 c0 -4 2 -7 5 -7 s5 3 5 7",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.45",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "rect",
      {
        x: "28",
        y: "10",
        width: "14",
        height: "28",
        rx: "2",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("rect", { x: "31", y: "14", width: "8", height: "4", rx: "0.8", fill: accent, fillOpacity: "0.3", stroke: accent, strokeWidth: "0.8", opacity: "0.55" }),
    /* @__PURE__ */ jsx24("rect", { x: "31", y: "20", width: "8", height: "4", rx: "0.8", fill: accent, fillOpacity: "0.22", stroke: accent, strokeWidth: "0.8", opacity: "0.45" }),
    /* @__PURE__ */ jsx24("rect", { x: "31", y: "26", width: "8", height: "4", rx: "0.8", fill: accent, fillOpacity: "0.16", stroke: accent, strokeWidth: "0.8", opacity: "0.35" }),
    /* @__PURE__ */ jsx24("rect", { x: "31", y: "32", width: "8", height: "3", rx: "0.8", fill: accent, fillOpacity: "0.1", stroke: accent, strokeWidth: "0.8", opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M22 24c2 0 4 -1 6 -2", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeDasharray: "1.5 1.5", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "8", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 6l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function LeadPoolIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "24", r: "20", stroke: accent, strokeWidth: "0.5", opacity: "0.06", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "circle",
      {
        cx: "24",
        cy: "16",
        r: "10",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        opacity: "0.85"
      }
    ),
    /* @__PURE__ */ jsx24(
      "circle",
      {
        cx: "17",
        cy: "28",
        r: "10",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        opacity: "0.7"
      }
    ),
    /* @__PURE__ */ jsx24(
      "circle",
      {
        cx: "31",
        cy: "28",
        r: "10",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        opacity: "0.55"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "24", r: "1.2", fill: accent, opacity: "0.55" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "22", r: "0.9", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "26", cy: "22", r: "0.9", fill: accent, opacity: "0.45" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "26", r: "0.8", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "20", r: "0.7", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "28", cy: "20", r: "0.7", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "30", r: "0.7", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "10", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "32", r: "0.8", fill: accent, opacity: "0.22" }),
    /* @__PURE__ */ jsx24("circle", { cx: "36", cy: "32", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M40 8c1 1 2 1 3 0", stroke: accent, strokeWidth: "0.8", opacity: "0.3", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M39 11c1.5 1.5 3.5 1.5 5 0", stroke: accent, strokeWidth: "0.8", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "10", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function RoutingIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "24", x2: "10", y2: "24", stroke: accent, strokeWidth: "0.5", opacity: "0.1", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "40", x2: "44", y2: "40", stroke: accent, strokeWidth: "0.5", opacity: "0.08", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M6 24 L22 24",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "24", r: "4", fill: accent, fillOpacity: "0.2", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "24", r: "1.2", fill: accent, opacity: "0.7" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M27 22 L40 12",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        fill: "none",
        opacity: "0.8"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M40 12 L36 12 M40 12 L40 16", stroke: accent, strokeWidth: "2", strokeLinecap: "round", opacity: "0.8" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M27 26 L40 36",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        fill: "none",
        opacity: "0.55"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M40 36 L36 36 M40 36 L40 32", stroke: accent, strokeWidth: "2", strokeLinecap: "round", opacity: "0.55" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "10", r: "1.5", fill: accent, opacity: "0.45" }),
    /* @__PURE__ */ jsx24("circle", { cx: "42", cy: "38", r: "1.5", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M28 24 L40 24", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeDasharray: "2 2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M16 18l-2 -2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M16 30l-2 2", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "8", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 6l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function TeamActivityIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "42", x2: "44", y2: "42", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M4 36 L10 36 L12 32 L14 38 L16 30 L20 36 L44 36",
        stroke: accent,
        strokeWidth: "1",
        opacity: "0.18",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "14", cy: "26", r: "3.5", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.5", opacity: "0.55" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M8 42 c0 -5 3 -8 6 -8 s6 3 6 8",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.5",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "32", cy: "26", r: "3.5", fill: accent, fillOpacity: "0.15", stroke: accent, strokeWidth: "1.5", opacity: "0.55" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M26 42 c0 -5 3 -8 6 -8 s6 3 6 8",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.5",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M19 8 a 5 5 0 0 1 10 0 c 0 2 -1 3 -2 4 v 2 h -6 v -2 c -1 -1 -2 -2 -2 -4 z",
        fill: accent,
        fillOpacity: "0.2",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "24", y1: "3", x2: "24", y2: "4.5", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "20.5", y1: "4", x2: "21.5", y2: "5", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "27.5", y1: "4", x2: "26.5", y2: "5", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "22", y1: "15", x2: "16", y2: "22", stroke: accent, strokeWidth: "0.8", opacity: "0.3", strokeDasharray: "1.5 1.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "26", y1: "15", x2: "30", y2: "22", stroke: accent, strokeWidth: "0.8", opacity: "0.3", strokeDasharray: "1.5 1.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "18", r: "0.9", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "28", cy: "18", r: "0.9", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx24("circle", { cx: "6", cy: "14", r: "0.8", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("path", { d: "M4 12l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function TeamDawnIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "4", y1: "34", x2: "44", y2: "34", stroke: accent, strokeWidth: "1.5", opacity: "0.2" }),
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "36", x2: "42", y2: "36", stroke: accent, strokeWidth: "0.5", opacity: "0.1" }),
    /* @__PURE__ */ jsx24("path", { d: "M16 34a8 8 0 0 1 16 0", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx24("path", { d: "M16 34a8 8 0 0 1 16 0", stroke: accent, strokeWidth: "2", fill: "none" }),
    [15, 45, 75, 105, 135, 165].map((angle) => {
      const rad = angle * Math.PI / 180;
      return /* @__PURE__ */ jsx24(
        "line",
        {
          x1: 24 + Math.cos(rad) * 10.5,
          y1: 34 - Math.sin(rad) * 10.5,
          x2: 24 + Math.cos(rad) * 13.5,
          y2: 34 - Math.sin(rad) * 13.5,
          stroke: accent,
          strokeWidth: "1.2",
          strokeLinecap: "round",
          opacity: "0.3"
        },
        angle
      );
    }),
    /* @__PURE__ */ jsx24("circle", { cx: "18", cy: "30", r: "2", fill: accent, opacity: "0.65" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M14 42 c0 -4 2 -6 4 -6 s4 2 4 6",
        fill: accent,
        opacity: "0.6",
        stroke: accent,
        strokeWidth: "1",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "30", cy: "30", r: "2", fill: accent, opacity: "0.55" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M26 42 c0 -4 2 -6 4 -6 s4 2 4 6",
        fill: accent,
        opacity: "0.5",
        stroke: accent,
        strokeWidth: "1",
        strokeLinejoin: "round",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx24("line", { x1: "20", y1: "33", x2: "28", y2: "33", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeDasharray: "1.5 1.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 30c2-1 3 0 5-1", stroke: accent, strokeWidth: "0.8", opacity: "0.18", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M38 30c2-1 3 0 5-1", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "12", r: "1.2", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx24("path", { d: "M38 10l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "14", r: "0.8", fill: accent, opacity: "0.2" })
  ] });
}
function TendingIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("line", { x1: "6", y1: "38", x2: "42", y2: "38", stroke: accent, strokeWidth: "1.5", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M14 38c2-3 6-4 10-4s8 1 10 4", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "16", cy: "40", r: "0.6", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "41", r: "0.6", fill: accent, opacity: "0.12" }),
    /* @__PURE__ */ jsx24("circle", { cx: "32", cy: "40", r: "0.6", fill: accent, opacity: "0.13" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 38 C24 30, 24 24, 24 16",
        stroke: accent,
        strokeWidth: "2",
        strokeLinecap: "round",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 28 C18 28, 13 25, 11 19 C17 19, 22 22, 24 28 Z",
        fill: accent,
        fillOpacity: "0.12",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M24 28 C20 26, 16 23, 13 20", stroke: accent, strokeWidth: "0.8", opacity: "0.3", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 22 C30 22, 35 18, 37 12 C31 12, 26 16, 24 22 Z",
        fill: accent,
        fillOpacity: "0.1",
        stroke: accent,
        strokeWidth: "2",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("path", { d: "M24 22 C28 20, 32 16, 35 13", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M24 16 c-2 -2 -2 -5 0 -7 c2 2 2 5 0 7 Z",
        fill: accent,
        fillOpacity: "0.2",
        stroke: accent,
        strokeWidth: "1.5",
        opacity: "0.7",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "16", r: "1.2", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24("path", { d: "M14 8 c-1.2 1.5 -1.2 3 0 3 s1.2 -1.5 0 -3 Z", fill: accent, fillOpacity: "0.3", stroke: accent, strokeWidth: "0.8", opacity: "0.5", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M34 6 c-1 1.3 -1 2.6 0 2.6 s1 -1.3 0 -2.6 Z", fill: accent, fillOpacity: "0.25", stroke: accent, strokeWidth: "0.7", opacity: "0.4", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "29", cy: "30", r: "1", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("circle", { cx: "19", cy: "14", r: "0.9", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "20", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M38 18l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function BroadcastIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M34 11a15 15 0 0 1 0 20", stroke: accent, strokeWidth: "2.4", strokeLinecap: "round", opacity: "0.5", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M39 6a22 22 0 0 1 0 30", stroke: accent, strokeWidth: "2.4", strokeLinecap: "round", opacity: "0.26", fill: "none" }),
    /* @__PURE__ */ jsx24("ellipse", { cx: "19", cy: "16", rx: "13", ry: "5.4", fill: accent, opacity: "0.22" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 16v14c0 3 5.8 5.4 13 5.4s13-2.4 13-5.4V16", fill: accent, opacity: "0.9" }),
    /* @__PURE__ */ jsx24("ellipse", { cx: "19", cy: "16", rx: "13", ry: "5.4", fill: "#fff" }),
    /* @__PURE__ */ jsx24("ellipse", { cx: "19", cy: "16", rx: "13", ry: "5.4", fill: accent, opacity: "0.18" }),
    /* @__PURE__ */ jsx24("path", { d: "M9 18l3 9M19 19v10M29 18l-3 9", stroke: "#fff", strokeWidth: "1.6", opacity: "0.7", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "37", r: "3.2", fill: accent }),
    /* @__PURE__ */ jsx24("circle", { cx: "40", cy: "37", r: "6.4", stroke: accent, strokeWidth: "1.6", fill: "none", opacity: "0.4" })
  ] });
}
function CompassIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M8 30a16 16 0 0 1 32 0", stroke: accent, strokeWidth: "3", strokeLinecap: "round", opacity: "0.25", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M8 30a16 16 0 0 1 8-13.9", stroke: accent, strokeWidth: "3", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("line", { x1: "11", y1: "22", x2: "13.2", y2: "23.3", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "24", y1: "14", x2: "24", y2: "16.5", stroke: accent, strokeWidth: "1", opacity: "0.35", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("line", { x1: "37", y1: "22", x2: "34.8", y2: "23.3", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M24 30l9-12", stroke: accent, strokeWidth: "2.6", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "30", r: "3.2", fill: accent }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "30", r: "5.2", stroke: accent, strokeWidth: "1", opacity: "0.25", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M20 14l4-5 4 5z", fill: accent, opacity: "0.9" }),
    /* @__PURE__ */ jsx24("circle", { cx: "33", cy: "18", r: "2", fill: accent }),
    /* @__PURE__ */ jsx24("circle", { cx: "33", cy: "18", r: "3.6", stroke: accent, strokeWidth: "0.9", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "8", cy: "10", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M6 8l2 2", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round" })
  ] });
}
function PathfinderIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24(
      "path",
      {
        d: "M10 38 Q18 30 22 30 T32 20 36 12",
        stroke: accent,
        strokeWidth: "2.6",
        strokeLinecap: "round",
        strokeDasharray: "1 5",
        opacity: "0.7",
        fill: "none"
      }
    ),
    /* @__PURE__ */ jsx24("circle", { cx: "10", cy: "38", r: "3", fill: accent, opacity: "0.5" }),
    /* @__PURE__ */ jsx24("circle", { cx: "22", cy: "30", r: "3", fill: accent, opacity: "0.7" }),
    /* @__PURE__ */ jsx24("circle", { cx: "31", cy: "21", r: "3", fill: accent }),
    /* @__PURE__ */ jsx24("path", { d: "M36 12v16", stroke: accent, strokeWidth: "2.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 12l10 3-10 4z", fill: "#2E9E6A" })
  ] });
}
function HarvestIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsxs17("g", { opacity: "0.55", children: [
      /* @__PURE__ */ jsx24("circle", { cx: "12", cy: "34", r: "2", fill: accent }),
      /* @__PURE__ */ jsx24("circle", { cx: "20", cy: "36", r: "2", fill: accent }),
      /* @__PURE__ */ jsx24("circle", { cx: "28", cy: "34", r: "2", fill: accent })
    ] }),
    /* @__PURE__ */ jsx24("circle", { cx: "29", cy: "20", r: "9", stroke: accent, strokeWidth: "2.6", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "29", cy: "20", r: "2.6", fill: "#FFD27A" }),
    /* @__PURE__ */ jsx24("circle", { cx: "29", cy: "20", r: "4.4", stroke: accent, strokeWidth: "0.9", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M36 27l7 7", stroke: accent, strokeWidth: "2.8", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M9 26c2-4 2-8 2-8", stroke: accent, strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.8" }),
    /* @__PURE__ */ jsx24("path", { d: "M11 22l-2.4-1.2M11 22l2.4-1.2M11 19l-2.4-1.2M11 19l2.4-1.2", stroke: accent, strokeWidth: "1.2", strokeLinecap: "round", opacity: "0.6" })
  ] });
}
function WelcomeMatIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("rect", { x: "14", y: "10", width: "16", height: "28", rx: "1.5", stroke: accent, strokeWidth: "2.4", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M30 12l8 4v22h-8z", fill: accent, fillOpacity: "0.22", stroke: accent, strokeWidth: "2", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx24("circle", { cx: "33.5", cy: "26", r: "1.4", fill: accent }),
    /* @__PURE__ */ jsxs17("g", { stroke: accent, strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.55", children: [
      /* @__PURE__ */ jsx24("path", { d: "M40 16l4-2" }),
      /* @__PURE__ */ jsx24("path", { d: "M41 22h5" }),
      /* @__PURE__ */ jsx24("path", { d: "M40 28l4 2" })
    ] }),
    /* @__PURE__ */ jsx24("circle", { cx: "21", cy: "22", r: "3", fill: accent }),
    /* @__PURE__ */ jsx24("path", { d: "M16 38c0-4 2.5-7 5-7s5 3 5 7", fill: accent })
  ] });
}
function HearthIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("rect", { x: "9", y: "14", width: "30", height: "26", rx: "3", stroke: accent, strokeWidth: "2.4", fill: "none" }),
    /* @__PURE__ */ jsx24("path", { d: "M15 30a9 9 0 0 1 18 0z", fill: accent, fillOpacity: "0.25" }),
    /* @__PURE__ */ jsx24("path", { d: "M20 30v-5l4-4 4 4v5", stroke: accent, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "24", cy: "29", r: "2.4", fill: "#D9472B" }),
    /* @__PURE__ */ jsxs17("g", { stroke: accent, strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.6", children: [
      /* @__PURE__ */ jsx24("path", { d: "M18 11q2-3 0-6" }),
      /* @__PURE__ */ jsx24("path", { d: "M24 11q2-3 0-6" }),
      /* @__PURE__ */ jsx24("path", { d: "M30 11q2-3 0-6" })
    ] })
  ] });
}
function FinishLineIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs17("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx24("path", { d: "M7 40q6-2 10-9t10-13", stroke: accent, strokeWidth: "2.4", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx24("circle", { cx: "9", cy: "39", r: "2.6", fill: accent }),
    /* @__PURE__ */ jsx24("circle", { cx: "17", cy: "31", r: "2.6", fill: accent }),
    /* @__PURE__ */ jsx24("circle", { cx: "23", cy: "21", r: "2.6", fill: accent }),
    /* @__PURE__ */ jsx24("path", { d: "M30 10v18", stroke: accent, strokeWidth: "2.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx24("path", { d: "M30 10h5v3.5h-5zM35 13.5h5V17h-5z", fill: accent }),
    /* @__PURE__ */ jsx24("circle", { cx: "30", cy: "30", r: "2.4", fill: "#2E9E6A" })
  ] });
}
var DASHBOARD_ICONS = {
  dawn: DawnIcon,
  signal: SignalIcon,
  pulse: PulseIcon,
  atlas: AtlasIcon,
  "my-pipeline": MyPipelineIcon,
  actions: ActionsIcon,
  brain: BrainIcon,
  flow: FlowIcon,
  docs: DocsIcon,
  "rate-alert": RateAlertIcon,
  "pre-qual": PreQualIcon,
  "loan-volume": LoanVolumeIcon,
  closing: ClosingIcon,
  "hr-assessments": HRAssessmentsIcon,
  "hs-progress": HSProgressIcon,
  "open-house": OpenHouseIcon,
  mailbox: MailboxIcon,
  followup: FollowupIcon,
  "app-grid": AppGridIcon,
  funnel: FunnelIcon,
  trophy: TrophyIcon,
  "team-pipeline": TeamPipelineIcon,
  "lead-pool": LeadPoolIcon,
  routing: RoutingIcon,
  "team-activity": TeamActivityIcon,
  "team-dawn": TeamDawnIcon,
  "client-nurture": TendingIcon,
  "the-drumbeat": BroadcastIcon,
  "home-ready": CompassIcon,
  "pathfinder-pro": PathfinderIcon,
  "harvest-home": HarvestIcon,
  "open-house-hub": WelcomeMatIcon,
  "the-oven": HearthIcon,
  "home-stretch": FinishLineIcon
};

// src/icons/app-icons.tsx
import { jsx as jsx25, jsxs as jsxs18 } from "react/jsx-runtime";
function AccountabilityTrackerIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "16", r: "10", stroke: accent, strokeWidth: "2", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "16", r: "6", stroke: accent, strokeWidth: "1", opacity: "0.2", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "16", r: "2.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("line", { x1: "34", y1: "8", x2: "26", y2: "14", stroke: accent, strokeWidth: "1.5", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M34 8l-3 0.5 0.5-3", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx25("rect", { x: "10", y: "30", width: "4", height: "4", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx25("path", { d: "M11 32.5l1.5 1.5 2-2", stroke: accent, strokeWidth: "1", opacity: "0.5", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "18", y1: "32", x2: "34", y2: "32", stroke: accent, strokeWidth: "1.5", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("rect", { x: "10", y: "37", width: "4", height: "4", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("path", { d: "M11 39.5l1.5 1.5 2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "18", y1: "39", x2: "30", y2: "39", stroke: accent, strokeWidth: "1.5", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "40", cy: "6", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M38 4l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" })
  ] });
}
function DrumbeatIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("ellipse", { cx: "24", cy: "32", rx: "14", ry: "5", fill: accent, opacity: "0.08", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx25("ellipse", { cx: "24", cy: "24", rx: "14", ry: "5", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx25("line", { x1: "10", y1: "24", x2: "10", y2: "32", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx25("line", { x1: "38", y1: "24", x2: "38", y2: "32", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx25("line", { x1: "16", y1: "8", x2: "22", y2: "20", stroke: accent, strokeWidth: "2", strokeLinecap: "round", opacity: "0.5" }),
    /* @__PURE__ */ jsx25("circle", { cx: "22", cy: "20", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("line", { x1: "32", y1: "8", x2: "26", y2: "20", stroke: accent, strokeWidth: "2", strokeLinecap: "round", opacity: "0.5" }),
    /* @__PURE__ */ jsx25("circle", { cx: "26", cy: "20", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 18c2-1 3 0 3-2", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M42 16c2-1 3 0 3-2", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "18", cy: "28", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "27", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx25("circle", { cx: "30", cy: "28", r: "1", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx25("circle", { cx: "8", cy: "10", r: "0.8", fill: accent, opacity: "0.25" })
  ] });
}
function HarvestHomeIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("path", { d: "M4 38c4-1 8 0 12-1s8-1 12 0 8-1 12 0 4 0 4 0", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M28 16L20 22v14h16V22z", stroke: accent, strokeWidth: "2", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx25("rect", { x: "25", y: "28", width: "5", height: "8", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("rect", { x: "22", y: "24", width: "4", height: "4", rx: "0.5", fill: accent, opacity: "0.08" }),
    /* @__PURE__ */ jsx25("line", { x1: "12", y1: "38", x2: "12", y2: "26", stroke: accent, strokeWidth: "1.5", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M12 30c-4-1-5-5-2-7", stroke: accent, strokeWidth: "1.5", opacity: "0.3", fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M12 26c4-1 5-5 2-7", stroke: accent, strokeWidth: "1.5", opacity: "0.3", fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M12 34c-3 0-4-3-2-5", stroke: accent, strokeWidth: "1", opacity: "0.2", fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "8", cy: "38", r: "1.5", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx25("circle", { cx: "16", cy: "38", r: "1", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx25("circle", { cx: "40", cy: "36", r: "1", fill: accent, opacity: "0.1" }),
    /* @__PURE__ */ jsx25("circle", { cx: "40", cy: "10", r: "3", stroke: accent, strokeWidth: "1", opacity: "0.2", fill: accent, fillOpacity: "0.06" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 5v-2M45 10h2M40 15v2", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeLinecap: "round" })
  ] });
}
function OpenHouseHubIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("path", { d: "M8 20L24 8l16 12", stroke: accent, strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ jsx25("rect", { x: "12", y: "20", width: "24", height: "20", stroke: accent, strokeWidth: "1.5", fill: accent, fillOpacity: "0.05" }),
    /* @__PURE__ */ jsx25("path", { d: "M22 40V24h10v16", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx25("path", { d: "M22 24l-3 2v14h3", fill: accent, fillOpacity: "0.1", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("circle", { cx: "30", cy: "33", r: "1", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("rect", { x: "20", y: "40", width: "14", height: "2", rx: "0.5", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx25("circle", { cx: "40", cy: "30", r: "2", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx25("path", { d: "M38 34v5", stroke: accent, strokeWidth: "1.5", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "44", cy: "32", r: "1.5", fill: accent, opacity: "0.15" }),
    /* @__PURE__ */ jsx25("path", { d: "M42.5 35v4", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "27", y1: "28", x2: "34", y2: "26", stroke: accent, strokeWidth: "0.8", opacity: "0.12", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "27", y1: "32", x2: "35", y2: "32", stroke: accent, strokeWidth: "0.8", opacity: "0.1", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "6", cy: "12", r: "1", fill: accent, opacity: "0.25" })
  ] });
}
function HomeStretchIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("line", { x1: "34", y1: "8", x2: "34", y2: "40", stroke: accent, strokeWidth: "2" }),
    /* @__PURE__ */ jsx25("line", { x1: "40", y1: "8", x2: "40", y2: "40", stroke: accent, strokeWidth: "2", opacity: "0.4" }),
    [0, 1, 2, 3].map(
      (row) => [0, 1].map((col) => /* @__PURE__ */ jsx25(
        "rect",
        {
          x: 34 + col * 3,
          y: 8 + row * 3,
          width: "3",
          height: "3",
          fill: accent,
          opacity: (row + col) % 2 === 0 ? 0.3 : 0.08
        },
        `${row}-${col}`
      ))
    ),
    /* @__PURE__ */ jsx25("path", { d: "M6 38c6-2 12-4 18-6s8-2 10-4", stroke: accent, strokeWidth: "1.5", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M6 42c6-2 12-4 18-6s8-2 10-4", stroke: accent, strokeWidth: "0.8", opacity: "0.1", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "20", cy: "18", r: "3", fill: accent, opacity: "0.25", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx25("path", { d: "M20 21v8", stroke: accent, strokeWidth: "2", strokeLinecap: "round", opacity: "0.4" }),
    /* @__PURE__ */ jsx25("path", { d: "M20 24l-4 3", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M20 24l5 2", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M20 29l-3 5", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M20 29l4 4", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("line", { x1: "10", y1: "20", x2: "14", y2: "20", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "8", y1: "23", x2: "13", y2: "23", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "37", cy: "6", r: "1", fill: accent, opacity: "0.35" })
  ] });
}
function HomeReadyIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("circle", { cx: "18", cy: "16", r: "8", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.06" }),
    /* @__PURE__ */ jsx25("circle", { cx: "18", cy: "16", r: "4", stroke: accent, strokeWidth: "1.5", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "18", cy: "16", r: "1.5", fill: accent, opacity: "0.35" }),
    /* @__PURE__ */ jsx25("line", { x1: "26", y1: "16", x2: "40", y2: "16", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M36 16v4", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.4" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 16v5", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.4" }),
    /* @__PURE__ */ jsx25("rect", { x: "10", y: "30", width: "28", height: "4", rx: "2", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("rect", { x: "10", y: "30", width: "22", height: "4", rx: "2", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx25("line", { x1: "18", y1: "30", x2: "18", y2: "34", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx25("line", { x1: "24", y1: "30", x2: "24", y2: "34", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx25("line", { x1: "30", y1: "30", x2: "30", y2: "34", stroke: accent, strokeWidth: "0.5", opacity: "0.15" }),
    /* @__PURE__ */ jsx25("text", { x: "24", y: "42", fill: accent, opacity: "0.3", fontSize: "5", fontWeight: "600", textAnchor: "middle", fontFamily: "sans-serif", children: "READY" }),
    /* @__PURE__ */ jsx25("circle", { cx: "42", cy: "10", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 8l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" })
  ] });
}
function NewsletterStudioIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("rect", { x: "14", y: "4", width: "20", height: "28", rx: "2", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.04" }),
    /* @__PURE__ */ jsx25("rect", { x: "17", y: "8", width: "14", height: "3", rx: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx25("line", { x1: "17", y1: "15", x2: "31", y2: "15", stroke: accent, strokeWidth: "1.5", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "17", y1: "19", x2: "28", y2: "19", stroke: accent, strokeWidth: "1.5", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "17", y1: "23", x2: "31", y2: "23", stroke: accent, strokeWidth: "1.5", opacity: "0.12", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "17", y1: "27", x2: "25", y2: "27", stroke: accent, strokeWidth: "1.5", opacity: "0.12", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M8 34h32v10H8z", stroke: accent, strokeWidth: "1.5", fill: accent, fillOpacity: "0.06" }),
    /* @__PURE__ */ jsx25("path", { d: "M8 34l16 8 16-8", stroke: accent, strokeWidth: "1.5" }),
    /* @__PURE__ */ jsx25("line", { x1: "42", y1: "36", x2: "46", y2: "34", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "42", y1: "39", x2: "46", y2: "39", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "38", cy: "6", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M36 4l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" })
  ] });
}
function MarketIntelIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("rect", { x: "6", y: "28", width: "5", height: "12", rx: "1", fill: accent, fillOpacity: "0.12", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("rect", { x: "14", y: "22", width: "5", height: "18", rx: "1", fill: accent, fillOpacity: "0.16", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("rect", { x: "22", y: "18", width: "5", height: "22", rx: "1", fill: accent, fillOpacity: "0.2", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx25("rect", { x: "30", y: "14", width: "5", height: "26", rx: "1", fill: accent, fillOpacity: "0.12", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("line", { x1: "4", y1: "40", x2: "44", y2: "40", stroke: accent, strokeWidth: "1", opacity: "0.15" }),
    /* @__PURE__ */ jsx25("circle", { cx: "34", cy: "12", r: "7", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.06" }),
    /* @__PURE__ */ jsx25("line", { x1: "39", y1: "17", x2: "44", y2: "22", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("path", { d: "M29 14l3-3 3 2 2-3", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", opacity: "0.4", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "30", cy: "6", r: "0.8", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx25("circle", { cx: "8.5", cy: "26", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24.5", cy: "16", r: "1", fill: accent, opacity: "0.35" })
  ] });
}
function OvenIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("rect", { x: "8", y: "14", width: "32", height: "28", rx: "3", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.04" }),
    /* @__PURE__ */ jsx25("rect", { x: "14", y: "22", width: "20", height: "14", rx: "2", stroke: accent, strokeWidth: "1.5", fill: accent, fillOpacity: "0.08" }),
    /* @__PURE__ */ jsx25("rect", { x: "16", y: "24", width: "16", height: "10", rx: "1", fill: accent, opacity: "0.12" }),
    /* @__PURE__ */ jsx25("circle", { cx: "16", cy: "18", r: "2", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("line", { x1: "16", y1: "16", x2: "16", y2: "17.5", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "18", r: "2", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx25("circle", { cx: "32", cy: "18", r: "2", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx25("path", { d: "M18 12c0-2 2-2 2-4", stroke: accent, strokeWidth: "1", opacity: "0.3", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M24 10c0-2 2-2 2-4", stroke: accent, strokeWidth: "1", opacity: "0.25", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M30 12c0-2 2-2 2-4", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M24 28c-0.8-2-3.5-2-3.5 0s3.5 4 3.5 4 3.5-2 3.5-4-2.7-2-3.5 0z", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("circle", { cx: "42", cy: "8", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 6l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" })
  ] });
}
function LeadCaptureFormsIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("rect", { x: "14", y: "8", width: "20", height: "32", rx: "2", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.04" }),
    /* @__PURE__ */ jsx25("rect", { x: "20", y: "5", width: "8", height: "5", rx: "1.5", stroke: accent, strokeWidth: "1.5", fill: accent, fillOpacity: "0.1" }),
    /* @__PURE__ */ jsx25("rect", { x: "18", y: "16", width: "12", height: "3", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.25" }),
    /* @__PURE__ */ jsx25("rect", { x: "18", y: "22", width: "12", height: "3", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("rect", { x: "18", y: "28", width: "12", height: "3", rx: "1", stroke: accent, strokeWidth: "1", opacity: "0.2" }),
    /* @__PURE__ */ jsx25("rect", { x: "18", y: "34", width: "12", height: "3", rx: "1", fill: accent, opacity: "0.25" }),
    /* @__PURE__ */ jsx25("path", { d: "M38 16c2 1 4 2 4 5", stroke: accent, strokeWidth: "1", opacity: "0.2", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 14c2 1 4 3 4 6", stroke: accent, strokeWidth: "1", opacity: "0.15", strokeLinecap: "round", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "44", cy: "12", r: "1.5", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("circle", { cx: "42", cy: "26", r: "1", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx25("circle", { cx: "6", cy: "20", r: "1.5", fill: accent, opacity: "0.2" }),
    /* @__PURE__ */ jsx25("path", { d: "M6 20l8 0", stroke: accent, strokeWidth: "0.8", opacity: "0.15", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("circle", { cx: "8", cy: "8", r: "0.8", fill: accent, opacity: "0.25" })
  ] });
}
function HomeScoutIcon({ accent, size = 48, className }) {
  return /* @__PURE__ */ jsxs18("svg", { width: size, height: size, viewBox: "0 0 48 48", fill: "none", className, children: [
    /* @__PURE__ */ jsx25("circle", { cx: "15", cy: "16", r: "7", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.06" }),
    /* @__PURE__ */ jsx25("circle", { cx: "15", cy: "16", r: "4", stroke: accent, strokeWidth: "1", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "15", cy: "16", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("circle", { cx: "33", cy: "16", r: "7", stroke: accent, strokeWidth: "2", fill: accent, fillOpacity: "0.06" }),
    /* @__PURE__ */ jsx25("circle", { cx: "33", cy: "16", r: "4", stroke: accent, strokeWidth: "1", opacity: "0.3", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "33", cy: "16", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("line", { x1: "20", y1: "16", x2: "28", y2: "16", stroke: accent, strokeWidth: "2", strokeLinecap: "round" }),
    /* @__PURE__ */ jsx25("line", { x1: "12", y1: "8", x2: "18", y2: "8", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.5" }),
    /* @__PURE__ */ jsx25("line", { x1: "30", y1: "8", x2: "36", y2: "8", stroke: accent, strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.5" }),
    /* @__PURE__ */ jsx25("line", { x1: "15", y1: "24", x2: "22", y2: "36", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeLinecap: "round", strokeDasharray: "1.5 1.5" }),
    /* @__PURE__ */ jsx25("line", { x1: "33", y1: "24", x2: "26", y2: "36", stroke: accent, strokeWidth: "0.8", opacity: "0.25", strokeLinecap: "round", strokeDasharray: "1.5 1.5" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "32", r: "3", stroke: accent, strokeWidth: "0.8", opacity: "0.2", fill: "none" }),
    /* @__PURE__ */ jsx25("circle", { cx: "24", cy: "32", r: "1.5", fill: accent, opacity: "0.4" }),
    /* @__PURE__ */ jsx25("path", { d: "M18 40l6-6 6 6v4H18z", stroke: accent, strokeWidth: "2", strokeLinejoin: "round", fill: accent, fillOpacity: "0.08" }),
    /* @__PURE__ */ jsx25("rect", { x: "22", y: "40", width: "4", height: "4", rx: "0.5", stroke: accent, strokeWidth: "1", opacity: "0.3" }),
    /* @__PURE__ */ jsx25("circle", { cx: "42", cy: "8", r: "1", fill: accent, opacity: "0.3" }),
    /* @__PURE__ */ jsx25("path", { d: "M40 6l2-2", stroke: accent, strokeWidth: "1", opacity: "0.4", strokeLinecap: "round" })
  ] });
}
var APP_ICONS = {
  "accountability-tracker": AccountabilityTrackerIcon,
  "the-drumbeat": DrumbeatIcon,
  "harvest-home": HarvestHomeIcon,
  "open-house-hub": OpenHouseHubIcon,
  "home-scout": HomeScoutIcon,
  "home-stretch": HomeStretchIcon,
  "home-ready": HomeReadyIcon,
  "newsletter-studio": NewsletterStudioIcon,
  "market-intel": MarketIntelIcon,
  "the-oven": OvenIcon,
  "lead-capture-forms": LeadCaptureFormsIcon,
  // --- Legacy aliases (deploy-skew tolerance — remove in follow-up PR after soak) ---
  drumbeat: DrumbeatIcon,
  "the-home-scout": HomeScoutIcon,
  oven: OvenIcon
};

// src/components/card-illustration/track-illustrations.tsx
import { jsx as jsx26 } from "react/jsx-runtime";
var TRACK_ILLUSTRATIONS = {
  /* ---- Track Selection ---- */
  "track-daily": {
    codename: "The Sunrise",
    section: "Daily Exercises Track Card",
    accent: "#D4943A",
    pattern: ConcentricCircles,
    icon: DailyExerciseIcon
  },
  "track-weekly": {
    codename: "The Summit",
    section: "Weekly Challenges Track Card",
    accent: "#5A7EB5",
    pattern: OrbitalRings,
    icon: WeeklyChallengeIcon
  },
  "track-self-paced": {
    codename: "The Wanderer",
    section: "Self-Paced Track Card",
    accent: "#7A9E7E",
    pattern: DotGrid,
    icon: SelfPacedIcon
  },
  /* ---- Daily Track Cards ---- */
  "daily-credit-score": {
    codename: "The Gauge",
    section: "Credit Score Education",
    accent: "#5B9EA6",
    pattern: ConcentricCircles,
    icon: CreditScoreIcon
  },
  "daily-savings": {
    codename: "The Nest Egg",
    section: "Savings Goals & Tips",
    accent: "#5E8C6A",
    pattern: ConcentricCircles,
    icon: SavingsIcon
  },
  "daily-dti": {
    codename: "The Balancer",
    section: "Debt-to-Income Ratio",
    accent: "#6E6EA8",
    pattern: DotGrid,
    icon: DtiIcon
  },
  "daily-dream-home": {
    codename: "The Vision Board",
    section: "Dream Home Exploration",
    accent: "#C9785D",
    pattern: OrbitalRings,
    icon: DreamHomeIcon
  },
  "daily-mortgage-terms": {
    codename: "The Decoder",
    section: "Mortgage Terms & Concepts",
    accent: "#4A7B94",
    pattern: CrossHatch,
    icon: MortgageTermsIcon
  },
  "daily-budget": {
    codename: "The Ledger",
    section: "Budget & Affordability",
    accent: "#7B8EC2",
    pattern: DiamondGrid,
    icon: BudgetIcon
  },
  "daily-timeline": {
    codename: "The Roadmap",
    section: "Home Buying Timeline",
    accent: "#8B5E83",
    pattern: ConcentricCircles,
    icon: TimelineIcon
  },
  "daily-streak": {
    codename: "The Flame",
    section: "Streak & Motivation",
    accent: "#B85C38",
    pattern: RadialBurst,
    icon: StreakIcon
  },
  "daily-celebration": {
    codename: "The Confetti",
    section: "Milestone Celebration",
    accent: "#D4943A",
    pattern: RadialBurst,
    icon: CelebrationIcon
  },
  "daily-down-payment": {
    codename: "The Stack",
    section: "Down Payment Progress",
    accent: "#3D7A80",
    pattern: DotGrid,
    icon: DownPaymentIcon
  },
  "daily-pre-approval": {
    codename: "The Shield",
    section: "Pre-Approval Readiness",
    accent: "#5A7EB5",
    pattern: CrossHatch,
    icon: PreApprovalIcon
  },
  "daily-neighborhood": {
    codename: "The Village",
    section: "Neighborhood Exploration",
    accent: "#A67B8A",
    pattern: OrbitalRings,
    icon: NeighborhoodIcon
  },
  /* ---- Weekly Track Cards ---- */
  "weekly-credit-check": {
    codename: "The Compass Check",
    section: "Weekly Credit Review",
    accent: "#5B9EA6",
    pattern: ConcentricCircles,
    icon: CreditScoreIcon
  },
  "weekly-savings-goal": {
    codename: "The Milestone Jar",
    section: "Weekly Savings Target",
    accent: "#7A9E7E",
    pattern: ConcentricCircles,
    icon: SavingsIcon
  },
  "weekly-budget-review": {
    codename: "The Weekly Ledger",
    section: "Weekly Budget Review",
    accent: "#5A7EB5",
    pattern: DiamondGrid,
    icon: BudgetIcon
  },
  "weekly-research": {
    codename: "The Explorer",
    section: "Weekly Research Task",
    accent: "#8E7CC3",
    pattern: OrbitalRings,
    icon: NeighborhoodIcon
  },
  "weekly-challenge": {
    codename: "The Trophy Case",
    section: "Weekly Challenge Completion",
    accent: "#C27052",
    pattern: RadialBurst,
    icon: WeeklyChallengeIcon
  }
};
function TrackCardIllustration({
  illustrationKey,
  accentOverride,
  iconSize = 48,
  ...props
}) {
  const def = TRACK_ILLUSTRATIONS[illustrationKey];
  if (!def) return null;
  const accent = accentOverride ?? def.accent;
  const PatternComp = def.pattern;
  const IconComp = def.icon;
  return /* @__PURE__ */ jsx26(
    CardIllustration,
    {
      accent,
      pattern: /* @__PURE__ */ jsx26(PatternComp, { accent }),
      icon: /* @__PURE__ */ jsx26(IconComp, { accent, size: iconSize }),
      ...props
    }
  );
}

// src/components/card-illustration/dashboard-illustrations.tsx
import { jsx as jsx27 } from "react/jsx-runtime";
var DASHBOARD_ILLUSTRATIONS = {
  "before-9": {
    codename: "The Dawn",
    section: "Five Before 9 Action Card",
    accent: "#D4943A",
    pattern: RadialBurst,
    icon: DawnIcon
    // NOTE: `dark` intentionally omitted (was `dark: true` ≤ v2.20.0).
    // The dark branch in CardIllustration renders the icon white (#fff) on a
    // near-invisible white-tinted container — correct only on a dark card
    // surface. Every Rello dashboard hero-card surface is LIGHT
    // (var(--hero-card-background, var(--card-background))), so dark mode made
    // the Dawn illustration render washed-out / "broken" while every sibling
    // (conversations / market-intel / neighborhood-intel — all light) rendered
    // a crisp accent-colored icon in an accent-tinted tile. Dropping the flag
    // makes before-9 render the accent (#D4943A) Dawn icon consistently with
    // its siblings. (Finding 13B / smoke BUG-09.)
  },
  conversations: {
    codename: "The Signal",
    section: "Conversations Inbox Card",
    accent: "#5B9EA6",
    pattern: ConcentricCircles,
    icon: SignalIcon
  },
  "market-intel": {
    codename: "The Pulse",
    section: "Market Intel TL;DR Card",
    accent: "#5A7EB5",
    pattern: OrbitalRings,
    icon: PulseIcon
  },
  "neighborhood-intel": {
    codename: "The Atlas",
    section: "Neighborhood Intel Card",
    accent: "#4A7B5E",
    pattern: DotGrid,
    icon: AtlasIcon
  },
  "my-pipeline": {
    codename: "The Ledger",
    section: "My Pipeline Card",
    accent: "#3B6BB5",
    pattern: DotGrid,
    icon: MyPipelineIcon
  },
  actions: {
    codename: "The Spark",
    section: "Quick Actions Panel Card",
    accent: "#D4943A",
    pattern: RadialBurst,
    icon: ActionsIcon
  },
  brain: {
    codename: "The Oracle",
    section: "Milo Insights Summary Card",
    accent: "#7C5DBA",
    pattern: ConcentricCircles,
    icon: BrainIcon
  },
  flow: {
    codename: "The Current",
    section: "Pipeline Movement Card",
    accent: "#3F9D7A",
    pattern: OrbitalRings,
    icon: FlowIcon
  },
  docs: {
    codename: "The Stack",
    section: "Docs Pending Card",
    accent: "#C46A3A",
    pattern: DiamondGrid,
    icon: DocsIcon
  },
  "rate-alert": {
    codename: "The Beacon",
    section: "Rate Alerts Card",
    accent: "#C24A4A",
    pattern: CrossHatch,
    icon: RateAlertIcon
  },
  "pre-qual": {
    codename: "The Ascent",
    section: "Pre-Qual Pipeline Card",
    accent: "#5B9EA6",
    pattern: ConcentricCircles,
    icon: PreQualIcon
  },
  "loan-volume": {
    codename: "The Vault",
    section: "Loan Volume Card",
    accent: "#2E7A50",
    pattern: DotGrid,
    icon: LoanVolumeIcon
  },
  closing: {
    codename: "The Keystone",
    section: "Closing This Month Card",
    accent: "#2C4A6B",
    pattern: DiamondGrid,
    icon: ClosingIcon
  },
  "hr-assessments": {
    codename: "The Assay",
    section: "HR Assessments Card",
    accent: "#4A5599",
    pattern: OrbitalRings,
    icon: HRAssessmentsIcon
  },
  "hs-progress": {
    codename: "The Trail",
    section: "HS Progress Card",
    accent: "#B8546A",
    pattern: CrossHatch,
    icon: HSProgressIcon
  },
  "open-house": {
    codename: "The Threshold",
    section: "Open House Check-ins Card",
    accent: "#D4A93A",
    pattern: RadialBurst,
    icon: OpenHouseIcon
  },
  mailbox: {
    codename: "The Post",
    section: "Unread Messages Card",
    accent: "#5A6B82",
    pattern: ConcentricCircles,
    icon: MailboxIcon
  },
  followup: {
    codename: "The Cadence",
    section: "Needs Follow-up Card",
    accent: "#D67A5A",
    pattern: OrbitalRings,
    icon: FollowupIcon
  },
  "app-grid": {
    codename: "The Constellation",
    section: "Spoke App Status Cards",
    accent: "#6B82A0",
    pattern: DotGrid,
    icon: AppGridIcon
  },
  funnel: {
    codename: "The Sieve",
    section: "Conversion Funnel Card",
    accent: "#8A5DB5",
    pattern: DiamondGrid,
    icon: FunnelIcon
  },
  trophy: {
    codename: "The Laurel",
    section: "Agent Performance Card",
    accent: "#D4B83A",
    pattern: RadialBurst,
    icon: TrophyIcon
  },
  "team-pipeline": {
    codename: "The Conclave",
    section: "Broker Agent Pipeline Card",
    accent: "#3A4F8C",
    pattern: CrossHatch,
    icon: TeamPipelineIcon
  },
  "lead-pool": {
    codename: "The Spring",
    section: "Lead Pools Card",
    accent: "#3FA3A8",
    pattern: ConcentricCircles,
    icon: LeadPoolIcon
  },
  routing: {
    codename: "The Junction",
    section: "Leads Needing Routing Card",
    accent: "#C26B3A",
    pattern: OrbitalRings,
    icon: RoutingIcon
  },
  "team-activity": {
    codename: "The Choir",
    section: "Milo Team Activity Card",
    accent: "#9B5DB5",
    pattern: DiamondGrid,
    icon: TeamActivityIcon
  },
  "team-dawn": {
    codename: "The Vigil",
    section: "Team Before 9 Card",
    accent: "#C49A52",
    pattern: RadialBurst,
    icon: TeamDawnIcon,
    dark: true
  },
  "home-scout": {
    codename: "The Discovery",
    section: "Home Scout Card",
    accent: "#3B8DBD",
    pattern: OrbitalRings,
    icon: HomeScoutIcon
  },
  "newsletter-studio": {
    codename: "The Press",
    section: "Newsletter Studio Card",
    accent: "#7B5EA7",
    pattern: CrossHatch,
    icon: NewsletterStudioIcon
  },
  "client-nurture": {
    codename: "The Tending",
    section: "Client Nurture Card",
    accent: "#5B9E6E",
    pattern: ConcentricCircles,
    icon: TendingIcon
  },
  "the-drumbeat": {
    codename: "The Broadcast",
    section: "The Drumbeat Card",
    accent: "#D4506A",
    pattern: RadialBurst,
    icon: BroadcastIcon
  },
  "home-ready": {
    codename: "The Compass",
    section: "HomeReady Card",
    accent: "#3B5998",
    pattern: ConcentricCircles,
    icon: CompassIcon
  },
  "pathfinder-pro": {
    codename: "The Pathfinder",
    section: "PathfinderPro Card",
    accent: "#3B82F6",
    pattern: OrbitalRings,
    icon: PathfinderIcon
  },
  "harvest-home": {
    codename: "The Harvest",
    section: "Harvest Home Card",
    accent: "#B8860B",
    pattern: OrbitalRings,
    icon: HarvestIcon,
    dark: true
  },
  "open-house-hub": {
    codename: "The Welcome Mat",
    section: "Open House Hub Card",
    accent: "#A67B8A",
    pattern: ConcentricCircles,
    icon: WelcomeMatIcon
  },
  "the-oven": {
    codename: "The Hearth",
    section: "The Oven Card",
    accent: "#B85C38",
    pattern: RadialBurst,
    icon: HearthIcon
  },
  "home-stretch": {
    codename: "The Finish Line",
    section: "Home Stretch Card",
    accent: "#3D7A80",
    pattern: ConcentricCircles,
    icon: FinishLineIcon
  }
};
var RESPONSIVE_SIZE = "clamp(48px, calc(40px + 3vw), 88px)";
function DashboardCardIllustration({
  illustrationKey,
  accentOverride,
  iconSize = 28,
  size,
  bgOpacity = 0.08,
  ...props
}) {
  const def = DASHBOARD_ILLUSTRATIONS[illustrationKey];
  if (!def) return null;
  const accent = accentOverride ?? def.accent;
  const PatternComp = def.pattern;
  const IconComp = def.icon;
  return /* @__PURE__ */ jsx27(
    CardIllustration,
    {
      accent,
      dark: def.dark,
      ...size !== void 0 ? { size } : { sizeOverride: RESPONSIVE_SIZE },
      bgOpacity,
      pattern: /* @__PURE__ */ jsx27(PatternComp, { accent }),
      icon: /* @__PURE__ */ jsx27(IconComp, { accent: def.dark ? "#fff" : accent, size: iconSize }),
      ...props
    }
  );
}

// src/components/card-illustration/app-illustrations.tsx
import { jsx as jsx28 } from "react/jsx-runtime";
var theDrumbeatIllustration = {
  codename: "The Rhythm",
  section: "The Drumbeat \u2014 automated prospecting sequences",
  accent: "#C74B3F",
  pattern: RadialBurst,
  icon: DrumbeatIcon
};
var homeScoutIllustration = {
  codename: "The Discovery",
  section: "The Home Scout \u2014 property search & lead-capturing tools",
  accent: "#3B8DBD",
  pattern: OrbitalRings,
  icon: HomeScoutIcon
};
var theOvenIllustration = {
  codename: "The Hearth",
  section: "The Oven \u2014 client retention & homeowner engagement",
  accent: "#C75B39",
  pattern: RadialBurst,
  icon: OvenIcon
};
var APP_ILLUSTRATIONS = {
  "accountability-tracker": {
    codename: "The Checkpoint",
    section: "Accountability Tracker \u2014 daily prospecting habits",
    accent: "#E07A2F",
    pattern: ConcentricCircles,
    icon: AccountabilityTrackerIcon
  },
  "the-drumbeat": theDrumbeatIllustration,
  "harvest-home": {
    codename: "The Harvest",
    section: "Harvest Home \u2014 geographic farming campaigns",
    accent: "#6B8E4E",
    pattern: DotGrid,
    icon: HarvestHomeIcon
  },
  "open-house-hub": {
    codename: "The Welcome",
    section: "Open House Hub \u2014 open house sign-in capture",
    accent: "#D4943A",
    pattern: DiamondGrid,
    icon: OpenHouseHubIcon
  },
  "home-scout": homeScoutIllustration,
  "home-stretch": {
    codename: "The Finish Line",
    section: "The Home Stretch \u2014 buyer journey nurture",
    accent: "#5B9EA6",
    pattern: OrbitalRings,
    icon: HomeStretchIcon
  },
  "home-ready": {
    codename: "The Key",
    section: "Home Ready \u2014 buyer readiness assessments",
    accent: "#4A7B5E",
    pattern: ConcentricCircles,
    icon: HomeReadyIcon
  },
  "newsletter-studio": {
    codename: "The Press",
    section: "Newsletter Studio \u2014 email campaigns & newsletters",
    accent: "#7B5EA7",
    pattern: CrossHatch,
    icon: NewsletterStudioIcon
  },
  "market-intel": {
    codename: "The Lens",
    section: "Market Intel \u2014 local market trends & data",
    accent: "#5A7EB5",
    pattern: OrbitalRings,
    icon: MarketIntelIcon
  },
  "the-oven": theOvenIllustration,
  "lead-capture-forms": {
    codename: "The Funnel",
    section: "Lead Capture Forms \u2014 custom capture forms & funnels",
    accent: "#B8863B",
    pattern: DotGrid,
    icon: LeadCaptureFormsIcon
  },
  // --- Legacy aliases (deploy-skew tolerance — remove in follow-up PR after soak) ---
  drumbeat: theDrumbeatIllustration,
  "the-home-scout": homeScoutIllustration,
  oven: theOvenIllustration
};
function AppCardIllustration({
  illustrationKey,
  accentOverride,
  iconSize = 24,
  ...props
}) {
  const def = APP_ILLUSTRATIONS[illustrationKey];
  if (!def) return null;
  const accent = accentOverride ?? def.accent;
  const PatternComp = def.pattern;
  const IconComp = def.icon;
  return /* @__PURE__ */ jsx28(
    CardIllustration,
    {
      accent,
      pattern: /* @__PURE__ */ jsx28(PatternComp, { accent }),
      icon: /* @__PURE__ */ jsx28(IconComp, { accent, size: iconSize }),
      ...props
    }
  );
}

// src/components/app-shell/AppShell.tsx
import * as React17 from "react";
import { jsx as jsx29, jsxs as jsxs19 } from "react/jsx-runtime";
var AppShell = React17.forwardRef(
  ({ className, header, children, ...props }, ref) => /* @__PURE__ */ jsxs19(
    "div",
    {
      ref,
      className: cn("min-h-screen flex flex-col bg-[var(--background)]", className),
      ...props,
      children: [
        header,
        /* @__PURE__ */ jsx29("div", { className: "flex-1 flex flex-col", children })
      ]
    }
  )
);
AppShell.displayName = "AppShell";

// src/components/app-header/AppHeader.tsx
import * as React18 from "react";
import { Fragment as Fragment3, jsx as jsx30, jsxs as jsxs20 } from "react/jsx-runtime";
var AppHeader = React18.forwardRef(
  ({ className, logo, title, leftSlot, rightSlot, children, ...props }, ref) => /* @__PURE__ */ jsx30(
    "header",
    {
      ref,
      className: cn(
        "sticky top-0 z-30 bg-[var(--card-background)] border-b border-[var(--card-border)] px-4 py-3",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsxs20("div", { className: "flex items-center justify-between max-w-7xl mx-auto", children: [
        /* @__PURE__ */ jsxs20("div", { className: "flex items-center gap-3", children: [
          logo,
          title && /* @__PURE__ */ jsxs20(Fragment3, { children: [
            /* @__PURE__ */ jsx30("div", { className: "h-5 w-px bg-[var(--neutral-200)]" }),
            /* @__PURE__ */ jsx30("span", { className: "text-sm text-[var(--neutral-500)]", children: title })
          ] }),
          leftSlot
        ] }),
        /* @__PURE__ */ jsxs20("div", { className: "flex items-center gap-1", children: [
          rightSlot,
          children
        ] })
      ] })
    }
  )
);
AppHeader.displayName = "AppHeader";
var AppHeaderAction = React18.forwardRef(
  ({ className, dot = false, children, ...props }, ref) => /* @__PURE__ */ jsxs20(
    "button",
    {
      ref,
      className: cn(
        "relative p-2 rounded-lg text-[var(--neutral-500)] hover:bg-[var(--neutral-50)] hover:text-[var(--neutral-700)] transition-colors",
        className
      ),
      ...props,
      children: [
        children,
        dot && /* @__PURE__ */ jsx30("span", { className: "absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--hot)] rounded-full" })
      ]
    }
  )
);
AppHeaderAction.displayName = "AppHeaderAction";
var AppHeaderDivider = React18.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx30(
  "div",
  {
    ref,
    className: cn("h-5 w-px bg-[var(--neutral-200)]", className),
    ...props
  }
));
AppHeaderDivider.displayName = "AppHeaderDivider";

// src/components/slide-panel/SlidePanel.tsx
import * as React19 from "react";
import * as DialogPrimitive2 from "@radix-ui/react-dialog";
import { jsx as jsx31, jsxs as jsxs21 } from "react/jsx-runtime";
function SlidePanel({
  isOpen,
  onClose,
  position = "right",
  width = "280px",
  children,
  className
}) {
  return /* @__PURE__ */ jsx31(DialogPrimitive2.Root, { open: isOpen, onOpenChange: (open) => !open && onClose(), children: /* @__PURE__ */ jsxs21(DialogPrimitive2.Portal, { children: [
    /* @__PURE__ */ jsx31(
      DialogPrimitive2.Overlay,
      {
        className: "fixed inset-0 z-40 bg-black/30 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
      }
    ),
    /* @__PURE__ */ jsx31(
      DialogPrimitive2.Content,
      {
        className: cn(
          "fixed top-0 z-50 h-full bg-[var(--card-background)] shadow-xl flex flex-col",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=open]:duration-300 data-[state=closed]:duration-200",
          position === "right" && "right-0 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
          position === "left" && "left-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
          className
        ),
        style: { width, maxWidth: "calc(100vw - 48px)" },
        children
      }
    )
  ] }) });
}
var SlidePanelHeader = React19.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx31(
  "div",
  {
    ref,
    className: cn(
      "flex items-center justify-between px-5 py-4 border-b border-[var(--card-border)]",
      className
    ),
    ...props
  }
));
SlidePanelHeader.displayName = "SlidePanelHeader";
var SlidePanelBody = React19.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx31(
  "div",
  {
    ref,
    className: cn("flex-1 overflow-y-auto", className),
    ...props
  }
));
SlidePanelBody.displayName = "SlidePanelBody";
var SlidePanelFooter = React19.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx31(
  "div",
  {
    ref,
    className: cn("border-t border-[var(--card-border)] py-2", className),
    ...props
  }
));
SlidePanelFooter.displayName = "SlidePanelFooter";
var SlidePanelClose = DialogPrimitive2.Close;

// src/components/page-container/PageContainer.tsx
import * as React20 from "react";
import { cva as cva3 } from "class-variance-authority";
import { jsx as jsx32 } from "react/jsx-runtime";
var pageContainerVariants = cva3("mx-auto w-full", {
  variants: {
    maxWidth: {
      sm: "max-w-3xl",
      md: "max-w-5xl",
      lg: "max-w-6xl",
      xl: "max-w-7xl",
      full: "max-w-full"
    },
    padding: {
      sm: "px-3 py-4",
      md: "px-4 py-6",
      lg: "px-6 py-8"
    }
  },
  defaultVariants: { maxWidth: "xl", padding: "md" }
});
var PageContainer = React20.forwardRef(
  ({ className, maxWidth, padding, ...props }, ref) => /* @__PURE__ */ jsx32(
    "main",
    {
      ref,
      className: cn(pageContainerVariants({ maxWidth, padding }), className),
      ...props
    }
  )
);
PageContainer.displayName = "PageContainer";

// src/components/dashboard-shell/DashboardShell.tsx
import { useState as useState3 } from "react";
import Link from "next/link";
import { Lock as Lock2, Menu } from "iconoir-react";

// src/components/locked-badge/LockedBadge.tsx
import { Lock } from "iconoir-react";
import { jsx as jsx33, jsxs as jsxs22 } from "react/jsx-runtime";
var SIZE = {
  sm: { cls: "gap-1 px-2 py-0.5 text-[11px]", icon: 12 },
  md: { cls: "gap-1.5 px-2.5 py-1 text-xs", icon: 14 }
};
function LockedBadge({ label, size, className }) {
  const s = SIZE[size];
  return /* @__PURE__ */ jsxs22(
    "span",
    {
      "data-size": size,
      className: cn("inline-flex max-w-full items-center rounded-full font-bold uppercase tracking-wider", s.cls, className),
      style: { backgroundColor: "var(--neutral-50, #FAFBFC)", border: "1px solid var(--neutral-100, #D1D5DB)", color: "var(--neutral-700, #434B52)" },
      children: [
        /* @__PURE__ */ jsx33(Lock, { "aria-hidden": "true", width: s.icon, height: s.icon, className: "shrink-0" }),
        /* @__PURE__ */ jsx33("span", { className: "min-w-0 truncate", children: label })
      ]
    }
  );
}

// src/components/dashboard-shell/DashboardShell.tsx
import { Fragment as Fragment4, jsx as jsx34, jsxs as jsxs23 } from "react/jsx-runtime";
function guideAttrs(item) {
  return item.guideKey ? { "data-guide": item.guideKey } : {};
}
function lockedNavProps(item) {
  const lockedLabel = item.lockedLabel ?? "Locked";
  return {
    lockedLabel,
    ariaLabel: `${item.ariaLabel ?? item.label}, ${lockedLabel}`
  };
}
function LockOnIcon() {
  return /* @__PURE__ */ jsx34(
    "span",
    {
      "data-testid": "locked-indicator",
      "aria-hidden": "true",
      className: "absolute -right-1.5 -bottom-1.5 inline-flex items-center justify-center rounded-full size-3.5",
      style: { backgroundColor: "var(--neutral-50, #FAFBFC)", border: "1px solid var(--neutral-100, #D1D5DB)", color: "var(--neutral-700, #434B52)" },
      children: /* @__PURE__ */ jsx34(Lock2, { width: 9, height: 9, "aria-hidden": "true" })
    }
  );
}
function Sidebar({
  navGroups,
  activeNavLabel,
  onNavClick,
  hovered,
  onHover,
  footerCustom
}) {
  const firstPinnedIdx = navGroups.findIndex((g) => g.pinToBottom === true);
  const resolvedFooter = typeof footerCustom === "function" ? footerCustom({ collapsed: !hovered }) : footerCustom;
  return /* @__PURE__ */ jsx34(
    "div",
    {
      className: "rounded-xl flex-shrink-0 overflow-hidden transition-all duration-300 hidden md:flex flex-col",
      style: {
        width: hovered ? 190 : 60,
        backgroundColor: "var(--card-background, #FFFFFF)",
        border: "1px solid var(--card-border, #D1D5DB)",
        minHeight: "100%"
      },
      onMouseEnter: () => onHover(true),
      onMouseLeave: () => onHover(false),
      children: /* @__PURE__ */ jsxs23("div", { className: "py-2 flex flex-col flex-1 min-h-0", children: [
        navGroups.map((group, gi) => /* @__PURE__ */ jsxs23(
          "div",
          {
            style: gi === firstPinnedIdx ? { marginTop: "auto" } : void 0,
            children: [
              group.label && hovered && /* @__PURE__ */ jsx34("p", { className: "text-[9px] font-semibold uppercase tracking-wider text-[var(--neutral-600,#525B62)] px-4 pt-3 pb-1", children: group.label }),
              group.items.map((item) => {
                const variant = item.variant;
                const isActive = variant === void 0 && !item.locked && item.label === activeNavLabel;
                const variantBg = variant ? {
                  primary: "var(--brand-primary, #3B5998)",
                  accent: "var(--brand-accent, #C9785D)",
                  danger: "var(--error, #C9605D)"
                }[variant] : void 0;
                const isProminent = isActive || variant !== void 0;
                const sharedClassName = cn(
                  "w-full flex items-center gap-2.5 py-2.5 min-h-[44px] transition-colors",
                  variant && "hover:opacity-90"
                );
                const sharedStyle = {
                  paddingLeft: hovered ? 14 : 16,
                  paddingRight: 14,
                  backgroundColor: variantBg ?? (isActive ? "var(--brand-primary, #3B5998)" : "transparent"),
                  color: isProminent ? "#fff" : "var(--neutral-600, #525B62)",
                  borderRadius: isProminent ? 10 : 0,
                  margin: isProminent ? "2px 6px" : "0",
                  width: isProminent ? "calc(100% - 12px)" : "100%"
                };
                const inner = /* @__PURE__ */ jsxs23(Fragment4, { children: [
                  /* @__PURE__ */ jsxs23("div", { className: "relative size-5 flex items-center justify-center shrink-0 [&>svg]:w-5 [&>svg]:h-5", children: [
                    item.icon,
                    item.locked && !hovered && /* @__PURE__ */ jsx34(LockOnIcon, {})
                  ] }),
                  hovered && /* @__PURE__ */ jsx34(
                    "span",
                    {
                      className: "text-xs font-medium whitespace-nowrap",
                      style: {
                        fontFamily: "var(--font-app-subtitle, var(--font-body, system-ui, sans-serif))"
                      },
                      children: item.label
                    }
                  ),
                  item.locked && hovered && /* @__PURE__ */ jsx34(LockedBadge, { label: lockedNavProps(item).lockedLabel, size: "sm", className: "ml-auto" })
                ] });
                if (item.locked) {
                  return /* @__PURE__ */ jsx34(
                    "button",
                    {
                      ...guideAttrs(item),
                      type: "button",
                      "data-locked": "true",
                      onClick: () => item.onLockedClick?.(),
                      "aria-label": lockedNavProps(item).ariaLabel,
                      className: sharedClassName,
                      style: sharedStyle,
                      children: inner
                    },
                    item.label
                  );
                }
                return item.href ? /* @__PURE__ */ jsx34(
                  Link,
                  {
                    ...guideAttrs(item),
                    href: item.href,
                    onClick: () => onNavClick?.(item),
                    "aria-label": item.ariaLabel ?? item.label,
                    "aria-current": isActive ? "page" : void 0,
                    className: sharedClassName,
                    style: sharedStyle,
                    children: inner
                  },
                  item.label
                ) : /* @__PURE__ */ jsx34(
                  "button",
                  {
                    ...guideAttrs(item),
                    type: "button",
                    onClick: () => onNavClick?.(item),
                    "aria-label": item.ariaLabel ?? item.label,
                    "aria-current": isActive ? "page" : void 0,
                    className: sharedClassName,
                    style: sharedStyle,
                    children: inner
                  },
                  item.label
                );
              })
            ]
          },
          gi
        )),
        resolvedFooter
      ] })
    }
  );
}
function MobileNav({
  open,
  onClose,
  navGroups,
  activeNavLabel,
  onNavClick,
  agentName,
  agentInitials,
  agentPhotoUrl,
  agentSubtitle,
  footerCustom
}) {
  const resolvedFooter = typeof footerCustom === "function" ? footerCustom({ collapsed: false }) : footerCustom;
  return /* @__PURE__ */ jsxs23(SlidePanel, { isOpen: open, onClose, position: "left", width: "280px", children: [
    /* @__PURE__ */ jsx34(SlidePanelHeader, { children: /* @__PURE__ */ jsx34("span", { className: "font-semibold text-[var(--neutral-900,#2D3339)]", children: "Menu" }) }),
    /* @__PURE__ */ jsxs23("div", { className: "flex items-center gap-3 px-5 py-4 border-b border-[var(--card-border,#D1D5DB)]", children: [
      /* @__PURE__ */ jsxs23(Avatar, { className: "w-9 h-9", children: [
        agentPhotoUrl ? /* @__PURE__ */ jsx34(AvatarImage, { src: agentPhotoUrl, alt: agentName, className: "object-cover" }) : null,
        /* @__PURE__ */ jsx34(
          AvatarFallback,
          {
            className: "text-xs font-semibold",
            style: { background: "var(--brand-primary-light, rgba(59, 89, 152, 0.15))", color: "var(--neutral-900, #2D3339)" },
            children: agentInitials
          }
        )
      ] }),
      /* @__PURE__ */ jsxs23("div", { children: [
        /* @__PURE__ */ jsx34("div", { className: "font-medium text-sm text-[var(--neutral-900,#2D3339)]", children: agentName }),
        agentSubtitle && /* @__PURE__ */ jsx34("div", { className: "text-xs text-[var(--neutral-500,#646F77)]", children: agentSubtitle })
      ] })
    ] }),
    /* @__PURE__ */ jsx34(SlidePanelBody, { children: /* @__PURE__ */ jsxs23("nav", { className: "py-2 flex flex-col min-h-full", children: [
      navGroups.map((group, gi) => {
        const firstPinnedIdx = navGroups.findIndex((g) => g.pinToBottom === true);
        return /* @__PURE__ */ jsxs23("div", { style: gi === firstPinnedIdx ? { marginTop: "auto" } : void 0, children: [
          group.label && /* @__PURE__ */ jsx34("p", { className: "text-[9px] font-semibold uppercase tracking-wider text-[var(--neutral-600,#525B62)] px-5 pt-3 pb-1", children: group.label }),
          group.items.map((item) => {
            const variant = item.variant;
            const isActive = variant === void 0 && !item.locked && item.label === activeNavLabel;
            const variantClass = variant ? {
              primary: "bg-[var(--brand-primary,#3B5998)] text-white hover:opacity-90",
              accent: "bg-[var(--brand-accent,#C9785D)] text-white hover:opacity-90",
              danger: "bg-[var(--error,#C9605D)] text-white hover:opacity-90"
            }[variant] : null;
            const sharedClassName = cn(
              "flex items-center gap-3 w-full px-5 py-2.5 min-h-[44px] text-sm transition-colors",
              variantClass ?? (isActive ? "bg-[var(--brand-primary-light,rgba(59,89,152,0.15))] text-[var(--brand-primary,#3B5998)] font-semibold" : "text-[var(--neutral-600,#525B62)] hover:bg-[var(--neutral-50,#FAFBFC)]")
            );
            const sharedStyle = {
              fontFamily: "var(--font-app-subtitle, var(--font-body, system-ui, sans-serif))"
            };
            const inner = /* @__PURE__ */ jsxs23(Fragment4, { children: [
              /* @__PURE__ */ jsx34("div", { className: "size-5 flex items-center justify-center shrink-0 [&>svg]:w-5 [&>svg]:h-5", children: item.icon }),
              item.label,
              item.locked && /* @__PURE__ */ jsx34(LockedBadge, { label: lockedNavProps(item).lockedLabel, size: "sm", className: "ml-auto" })
            ] });
            if (item.locked) {
              return /* @__PURE__ */ jsx34(
                "button",
                {
                  ...guideAttrs(item),
                  type: "button",
                  "data-locked": "true",
                  onClick: () => {
                    onClose();
                    item.onLockedClick?.();
                  },
                  "aria-label": lockedNavProps(item).ariaLabel,
                  className: sharedClassName,
                  style: sharedStyle,
                  children: inner
                },
                item.label
              );
            }
            return item.href ? /* @__PURE__ */ jsx34(
              Link,
              {
                ...guideAttrs(item),
                href: item.href,
                onClick: () => {
                  onNavClick?.(item);
                  onClose();
                },
                "aria-label": item.ariaLabel ?? item.label,
                "aria-current": isActive ? "page" : void 0,
                className: sharedClassName,
                style: sharedStyle,
                children: inner
              },
              item.label
            ) : /* @__PURE__ */ jsx34(
              "button",
              {
                ...guideAttrs(item),
                type: "button",
                onClick: () => {
                  onNavClick?.(item);
                  onClose();
                },
                "aria-label": item.ariaLabel ?? item.label,
                "aria-current": isActive ? "page" : void 0,
                className: sharedClassName,
                style: sharedStyle,
                children: inner
              },
              item.label
            );
          })
        ] }, gi);
      }),
      resolvedFooter
    ] }) })
  ] });
}
function DashboardShell({
  logo,
  appTitle,
  appSubtitle,
  highlightText,
  agentName,
  agentInitials,
  agentPhotoUrl,
  agentSubtitle,
  navGroups,
  activeNavLabel,
  onNavClick,
  heroContent,
  rightCard,
  children,
  headerActions,
  headerRightSlot,
  headerClassName,
  footerCustom,
  className
}) {
  const [sidebarHovered, setSidebarHovered] = useState3(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState3(false);
  return /* @__PURE__ */ jsxs23(
    "div",
    {
      className: cn("min-h-screen", className),
      style: { backgroundColor: "var(--background, #FAFBFC)" },
      children: [
        /* @__PURE__ */ jsxs23("div", { className: "flex items-start justify-between px-4 md:px-6 pt-4 md:pt-6", children: [
          /* @__PURE__ */ jsxs23("div", { className: cn("flex items-start gap-3 md:gap-4 max-w-xl", headerClassName), children: [
            /* @__PURE__ */ jsx34(
              "button",
              {
                type: "button",
                className: "md:hidden -ml-2 rounded-lg text-[var(--neutral-500,#646F77)] hover:bg-[var(--neutral-50,#FAFBFC)] inline-flex items-center justify-center min-h-[44px] min-w-[44px]",
                onClick: () => setMobileMenuOpen(true),
                "aria-label": "Open menu",
                "data-guide": "menu",
                children: /* @__PURE__ */ jsx34(Menu, { width: 20, height: 20, strokeWidth: 1.5 })
              }
            ),
            /* @__PURE__ */ jsx34("div", { className: "shrink-0 hidden md:block", children: logo }),
            /* @__PURE__ */ jsxs23("div", { children: [
              /* @__PURE__ */ jsx34(
                "h1",
                {
                  className: "text-2xl md:text-3xl font-bold tracking-tight leading-tight",
                  style: { color: "var(--app-title-color, var(--foreground, #2D3339))", fontFamily: "var(--font-app-title, var(--font-heading, system-ui, sans-serif))" },
                  children: appTitle
                }
              ),
              /* @__PURE__ */ jsx34(
                "p",
                {
                  className: "text-sm md:text-base font-bold",
                  style: { color: "var(--foreground, #2D3339)", fontFamily: "var(--font-app-subtitle, var(--font-body, system-ui, sans-serif))" },
                  children: appSubtitle
                }
              ),
              highlightText && /* @__PURE__ */ jsx34(
                "p",
                {
                  className: "text-sm leading-relaxed mt-1.5 hidden md:block",
                  style: { color: "var(--neutral-600, #525B62)", fontFamily: "var(--font-app-subtitle, var(--font-body, system-ui, sans-serif))" },
                  children: highlightText
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs23("div", { className: "flex items-center gap-3 shrink-0", children: [
            headerRightSlot,
            /* @__PURE__ */ jsxs23(
              "div",
              {
                className: "rounded-xl px-3 md:px-4 py-2 md:py-2.5 flex items-center gap-3 shrink-0",
                style: {
                  backgroundColor: "var(--card-background, #FFFFFF)",
                  border: "1px solid var(--card-border, #D1D5DB)"
                },
                children: [
                  /* @__PURE__ */ jsxs23("div", { className: "text-right hidden md:block", children: [
                    /* @__PURE__ */ jsx34("p", { className: "text-xs font-medium text-[var(--foreground,#2D3339)]", children: agentName }),
                    agentSubtitle && /* @__PURE__ */ jsx34("p", { className: "text-[10px] text-[var(--neutral-600,#525B62)]", children: agentSubtitle })
                  ] }),
                  /* @__PURE__ */ jsxs23(Avatar, { className: "size-9", children: [
                    agentPhotoUrl ? /* @__PURE__ */ jsx34(AvatarImage, { src: agentPhotoUrl, alt: agentName, className: "object-cover" }) : null,
                    /* @__PURE__ */ jsx34(
                      AvatarFallback,
                      {
                        className: "text-xs font-semibold",
                        style: {
                          backgroundColor: "var(--brand-primary-light, rgba(59, 89, 152, 0.15))",
                          color: "var(--neutral-900, #2D3339)"
                        },
                        children: agentInitials
                      }
                    )
                  ] })
                ]
              }
            )
          ] })
        ] }),
        headerActions && /* @__PURE__ */ jsx34("div", { className: "px-4 md:px-6 pt-3", children: headerActions }),
        /* @__PURE__ */ jsxs23("div", { className: "flex px-4 md:px-6 pt-4 pb-6 gap-4", style: { minHeight: 320 }, children: [
          /* @__PURE__ */ jsx34(
            Sidebar,
            {
              navGroups,
              activeNavLabel,
              onNavClick,
              hovered: sidebarHovered,
              onHover: setSidebarHovered,
              footerCustom
            }
          ),
          /* @__PURE__ */ jsxs23("div", { className: "flex-1 min-w-0 flex flex-col gap-4", children: [
            (heroContent || rightCard) && /* @__PURE__ */ jsxs23("div", { className: cn("flex flex-col lg:flex-row gap-4", !rightCard && "lg:flex-col"), children: [
              heroContent && /* @__PURE__ */ jsx34("div", { className: "flex-1 min-w-0", children: heroContent }),
              rightCard && /* @__PURE__ */ jsx34("div", { className: "flex-1 min-w-0", children: rightCard })
            ] }),
            children
          ] })
        ] }),
        /* @__PURE__ */ jsx34(
          MobileNav,
          {
            open: mobileMenuOpen,
            onClose: () => setMobileMenuOpen(false),
            navGroups,
            activeNavLabel,
            onNavClick,
            agentName,
            agentInitials,
            agentPhotoUrl,
            agentSubtitle,
            footerCustom
          }
        )
      ]
    }
  );
}

// src/components/pipeline-thermometer/stages.ts
var STAGES = ["cold", "warming", "engaged", "qualified", "hot"];
var STAGE_LABELS = {
  cold: "Cold",
  warming: "Warming",
  engaged: "Engaged",
  qualified: "Qualified",
  hot: "Hot"
};
var STAGE_COLORS = {
  cold: "var(--cold)",
  warming: "var(--warming)",
  engaged: "var(--engaged)",
  qualified: "var(--qualified)",
  hot: "var(--hot)"
};

// src/components/pipeline-thermometer/PipelineThermometer.tsx
import { jsx as jsx35, jsxs as jsxs24 } from "react/jsx-runtime";
var GRADIENT = "linear-gradient(to right, var(--cold), var(--warming), var(--engaged), var(--qualified), var(--hot))";
function PipelineThermometer({
  title = "Lead Pipeline",
  data,
  stats,
  totalLabel = "Total Leads",
  className,
  onSegmentClick,
  onTotalClick
}) {
  const total = STAGES.reduce((sum, stage) => sum + data[stage], 0);
  let highestActiveIndex = -1;
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (data[STAGES[i]] > 0) {
      highestActiveIndex = i;
      break;
    }
  }
  const fillPct = highestActiveIndex >= 0 ? (highestActiveIndex + 1) / STAGES.length * 100 : 0;
  return /* @__PURE__ */ jsxs24(
    "div",
    {
      className: cn("rounded-xl p-5", className),
      style: {
        backgroundColor: "var(--card-background)",
        border: "1px solid var(--card-border)"
      },
      children: [
        /* @__PURE__ */ jsxs24("div", { className: "flex items-center justify-between mb-4", children: [
          /* @__PURE__ */ jsx35(
            "span",
            {
              className: "font-semibold text-sm",
              style: { color: "var(--foreground)" },
              children: title
            }
          ),
          /* @__PURE__ */ jsxs24(
            "span",
            {
              className: cn("text-xs font-medium px-2.5 py-1 rounded-md", onTotalClick && "cursor-pointer hover:opacity-80 transition-opacity"),
              style: {
                backgroundColor: "var(--brand-primary-light)",
                color: "var(--brand-primary)"
              },
              onClick: onTotalClick,
              role: onTotalClick ? "button" : void 0,
              tabIndex: onTotalClick ? 0 : void 0,
              onKeyDown: onTotalClick ? (e) => {
                if (e.key === "Enter" || e.key === " ") onTotalClick();
              } : void 0,
              children: [
                total,
                " ",
                totalLabel
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsx35("div", { className: "relative h-4 rounded-full overflow-hidden mb-3", style: { backgroundColor: "var(--neutral-200)" }, children: fillPct > 0 && /* @__PURE__ */ jsx35(
          "div",
          {
            className: "absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-in-out",
            style: {
              width: `${fillPct}%`,
              backgroundImage: GRADIENT,
              backgroundSize: `${100 / fillPct * 100}% 100%`
            }
          }
        ) }),
        /* @__PURE__ */ jsx35("div", { className: "flex mb-4", children: STAGES.map((stage, i) => {
          const isActive = i <= highestActiveIndex;
          const clickable = onSegmentClick && isActive && data[stage] > 0;
          return /* @__PURE__ */ jsxs24(
            "div",
            {
              className: cn("flex-1 text-center", clickable && "cursor-pointer hover:opacity-80 transition-opacity"),
              onClick: clickable ? () => onSegmentClick(stage) : void 0,
              role: clickable ? "button" : void 0,
              tabIndex: clickable ? 0 : void 0,
              onKeyDown: clickable ? (e) => {
                if (e.key === "Enter" || e.key === " ") onSegmentClick(stage);
              } : void 0,
              children: [
                /* @__PURE__ */ jsx35(
                  "p",
                  {
                    className: "text-sm font-bold",
                    style: {
                      color: isActive ? "var(--foreground)" : "var(--neutral-300)",
                      fontFamily: "var(--font-stat, var(--font-heading))"
                    },
                    children: data[stage]
                  }
                ),
                /* @__PURE__ */ jsx35(
                  "p",
                  {
                    className: cn("text-[10px] font-medium", clickable && "underline decoration-dotted underline-offset-2"),
                    style: {
                      color: isActive ? STAGE_COLORS[stage] : "var(--neutral-300)"
                    },
                    children: STAGE_LABELS[stage]
                  }
                )
              ]
            },
            stage
          );
        }) }),
        stats && stats.length > 0 && /* @__PURE__ */ jsx35(
          "div",
          {
            className: "flex items-center justify-around pt-4",
            style: { borderTop: "1px solid var(--card-border)" },
            children: stats.map((stat, index) => /* @__PURE__ */ jsxs24("div", { className: "flex items-center gap-4", children: [
              /* @__PURE__ */ jsxs24("div", { className: "text-center", children: [
                /* @__PURE__ */ jsx35(
                  "div",
                  {
                    className: "text-lg font-bold",
                    style: {
                      color: "var(--brand-primary)",
                      fontFamily: "var(--font-stat, var(--font-heading))"
                    },
                    children: stat.value
                  }
                ),
                /* @__PURE__ */ jsx35(
                  "div",
                  {
                    className: "text-xs",
                    style: { color: "var(--neutral-500)" },
                    children: stat.label
                  }
                )
              ] }),
              index < stats.length - 1 && /* @__PURE__ */ jsx35(
                "div",
                {
                  className: "h-8 w-px",
                  style: { backgroundColor: "var(--neutral-200)" }
                }
              )
            ] }, index))
          }
        )
      ]
    }
  );
}

// src/components/category-section/CategorySection.tsx
import { useState as useState4 } from "react";
import { DragHandGesture, NavArrowDown as NavArrowDown2 } from "iconoir-react";

// src/components/category-section/AppCard.tsx
import { jsx as jsx36, jsxs as jsxs25 } from "react/jsx-runtime";
function AppCard({
  icon,
  title,
  status,
  statusVariant,
  value,
  valueLabel,
  description,
  subtext,
  large = false,
  accentColor,
  illustrationKey,
  onClick,
  className
}) {
  return /* @__PURE__ */ jsxs25(
    "button",
    {
      onClick,
      className: cn(
        "bg-[var(--card-background)] border border-[var(--card-border)] rounded-lg p-4 text-left transition-all",
        "hover:shadow-md hover:border-[var(--neutral-200)]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
        large && "col-span-2",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs25("div", { className: "flex items-center justify-between mb-3", children: [
          illustrationKey && APP_ILLUSTRATIONS[illustrationKey] ? /* @__PURE__ */ jsx36(
            AppCardIllustration,
            {
              illustrationKey,
              accentOverride: accentColor,
              size: 36,
              radius: 10,
              iconSize: 20
            }
          ) : accentColor ? /* @__PURE__ */ jsx36(
            CardIllustration,
            {
              accent: accentColor,
              size: 36,
              radius: 10,
              icon
            }
          ) : /* @__PURE__ */ jsx36(
            "div",
            {
              className: "w-8 h-8 rounded-md flex items-center justify-center text-[var(--neutral-600)]",
              style: { background: "var(--neutral-100)" },
              children: icon
            }
          ),
          /* @__PURE__ */ jsx36(Badge, { variant: statusVariant, children: status })
        ] }),
        /* @__PURE__ */ jsx36("h4", { className: "font-semibold text-sm text-[var(--neutral-900)] mb-2", children: title }),
        /* @__PURE__ */ jsxs25("div", { className: "flex items-baseline gap-1.5 mb-2", children: [
          /* @__PURE__ */ jsx36("span", { className: "stat-number text-2xl text-[var(--neutral-900)]", children: value }),
          /* @__PURE__ */ jsx36("span", { className: "text-xs text-[var(--neutral-500)]", children: valueLabel })
        ] }),
        /* @__PURE__ */ jsx36("p", { className: "text-xs text-[var(--neutral-500)] line-clamp-2", children: description }),
        subtext && /* @__PURE__ */ jsx36("p", { className: "text-xs text-[var(--brand-primary)] mt-2 font-medium", children: subtext })
      ]
    }
  );
}

// src/components/category-section/CategorySection.tsx
import { jsx as jsx37, jsxs as jsxs26 } from "react/jsx-runtime";
var ICON_SM = { width: 16, height: 16, strokeWidth: 1.5 };
var ICON_PROPS = { width: 20, height: 20, strokeWidth: 1.5 };
function CategorySection({
  id,
  title,
  subtitle,
  icon,
  iconBg,
  iconColor,
  apps,
  defaultExpanded = false,
  onAppClick,
  className
}) {
  const [isExpanded, setIsExpanded] = useState4(defaultExpanded);
  return /* @__PURE__ */ jsxs26(
    "div",
    {
      "data-category": id,
      className: cn(
        "bg-[var(--card-background)] border border-[var(--card-border)] rounded-xl overflow-hidden",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs26(
          "button",
          {
            onClick: () => setIsExpanded(!isExpanded),
            className: "w-full flex items-center justify-between p-4 hover:bg-[var(--neutral-50)] transition-colors",
            children: [
              /* @__PURE__ */ jsxs26("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ jsx37("div", { className: "text-[var(--neutral-300)] hover:text-[var(--neutral-500)] cursor-grab active:cursor-grabbing transition-colors", children: /* @__PURE__ */ jsx37(DragHandGesture, { ...ICON_SM }) }),
                /* @__PURE__ */ jsx37(
                  "div",
                  {
                    className: "w-10 h-10 rounded-lg flex items-center justify-center",
                    style: { background: iconBg, color: iconColor },
                    children: icon
                  }
                ),
                /* @__PURE__ */ jsxs26("div", { className: "text-left", children: [
                  /* @__PURE__ */ jsx37("h3", { className: "font-semibold text-[var(--neutral-900)]", children: title }),
                  /* @__PURE__ */ jsx37("p", { className: "text-sm text-[var(--neutral-500)]", children: subtitle })
                ] })
              ] }),
              /* @__PURE__ */ jsx37(
                NavArrowDown2,
                {
                  ...ICON_PROPS,
                  className: cn(
                    "text-[var(--neutral-400)] transition-transform duration-200",
                    isExpanded && "rotate-180"
                  )
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx37(
          "div",
          {
            className: "grid transition-[grid-template-rows] duration-300 ease-in-out",
            style: { gridTemplateRows: isExpanded ? "1fr" : "0fr" },
            children: /* @__PURE__ */ jsx37("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx37("div", { className: "px-4 pb-4", children: /* @__PURE__ */ jsx37("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3", children: apps.map((app, index) => /* @__PURE__ */ jsx37(
              AppCard,
              {
                icon: app.icon,
                title: app.title,
                status: app.status,
                statusVariant: app.statusVariant,
                value: app.value,
                valueLabel: app.valueLabel,
                description: app.description,
                subtext: app.subtext,
                large: app.large,
                accentColor: app.accentColor ?? iconColor,
                illustrationKey: app.illustrationKey,
                onClick: () => onAppClick?.(app)
              },
              index
            )) }) }) })
          }
        )
      ]
    }
  );
}

// src/components/today-schedule/TodaySchedule.tsx
import { Calendar } from "iconoir-react";
import { jsx as jsx38, jsxs as jsxs27 } from "react/jsx-runtime";
var ICON_PROPS2 = { width: 18, height: 18, strokeWidth: 1.5 };
function TodaySchedule({
  date,
  items,
  onViewAll,
  className
}) {
  const displayDate = date || (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
  return /* @__PURE__ */ jsxs27(Card, { padding: "sm", className, children: [
    /* @__PURE__ */ jsxs27("div", { className: "flex items-center justify-between mb-4", children: [
      /* @__PURE__ */ jsxs27("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsx38(
          "div",
          {
            className: "w-8 h-8 rounded-md flex items-center justify-center",
            style: { background: "var(--brand-accent-light)", color: "var(--brand-accent)" },
            children: /* @__PURE__ */ jsx38(Calendar, { ...ICON_PROPS2 })
          }
        ),
        /* @__PURE__ */ jsxs27("div", { children: [
          /* @__PURE__ */ jsx38("h4", { className: "font-semibold text-sm text-[var(--neutral-900)]", children: "Today's Schedule" }),
          /* @__PURE__ */ jsx38("p", { className: "text-xs text-[var(--neutral-500)]", children: displayDate })
        ] })
      ] }),
      onViewAll && /* @__PURE__ */ jsx38(
        "button",
        {
          onClick: onViewAll,
          className: "text-xs font-medium text-[var(--brand-primary)] hover:underline",
          children: "View All"
        }
      )
    ] }),
    /* @__PURE__ */ jsx38("div", { className: "space-y-0", children: items.map((item, index) => /* @__PURE__ */ jsxs27(
      "div",
      {
        className: "flex items-center gap-4 py-2 border-b border-[var(--card-border)] last:border-0",
        children: [
          /* @__PURE__ */ jsx38("span", { className: "text-xs font-medium text-[var(--neutral-400)] w-16", children: item.time }),
          /* @__PURE__ */ jsx38("span", { className: "text-sm text-[var(--neutral-700)]", children: item.event })
        ]
      },
      index
    )) }),
    items.length === 0 && /* @__PURE__ */ jsx38("p", { className: "text-sm text-[var(--neutral-400)] text-center py-4", children: "No events scheduled" })
  ] });
}

// src/components/drag-hint/DragHint.tsx
import { DragHandGesture as DragHandGesture2 } from "iconoir-react";
import { jsx as jsx39, jsxs as jsxs28 } from "react/jsx-runtime";
var ICON_SM2 = { width: 16, height: 16, strokeWidth: 1.5 };
function DragHint({
  message = "Drag sections to rearrange your dashboard",
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs28(
    "div",
    {
      className: cn(
        "flex items-center justify-center gap-2 text-xs text-[var(--neutral-400)] py-2",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx39(DragHandGesture2, { ...ICON_SM2 }),
        /* @__PURE__ */ jsx39("span", { children: message })
      ]
    }
  );
}

// src/components/stat-card/StatCard.tsx
import { jsx as jsx40, jsxs as jsxs29 } from "react/jsx-runtime";
function StatCard({
  label,
  value,
  icon,
  color = "var(--brand-primary)",
  subtitle,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx40(Card, { className, ...props, children: /* @__PURE__ */ jsxs29("div", { className: "flex items-start justify-between", children: [
    /* @__PURE__ */ jsxs29("div", { children: [
      /* @__PURE__ */ jsx40("p", { className: "text-sm text-[var(--neutral-500)]", children: label }),
      /* @__PURE__ */ jsx40("p", { className: "text-2xl font-bold stat-number", style: { color }, children: value }),
      subtitle && /* @__PURE__ */ jsx40("p", { className: "text-xs text-[var(--neutral-400)] mt-0.5", children: subtitle })
    ] }),
    icon && /* @__PURE__ */ jsx40(
      "div",
      {
        className: "w-10 h-10 rounded-lg flex items-center justify-center",
        style: {
          background: `${color}15`,
          color
        },
        children: icon
      }
    )
  ] }) });
}

// src/components/segmented-progress/SegmentedProgress.tsx
import { jsx as jsx41 } from "react/jsx-runtime";
var SIZE_MAP = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5"
};
function SegmentedProgress({
  segments,
  total,
  size = "md",
  className,
  ...props
}) {
  if (total <= 0) return null;
  return /* @__PURE__ */ jsx41(
    "div",
    {
      className: cn("flex gap-1 w-full", className),
      role: "progressbar",
      "aria-valuemin": 0,
      "aria-valuemax": total,
      "aria-valuenow": segments.reduce((sum, s) => sum + s.value, 0),
      ...props,
      children: Array.from({ length: total }).map((_, i) => {
        let color = "var(--neutral-200)";
        let filled2 = 0;
        for (const seg of segments) {
          if (i < filled2 + seg.value) {
            color = seg.color;
            break;
          }
          filled2 += seg.value;
        }
        const isFilled = i < segments.reduce((sum, s) => sum + s.value, 0);
        return /* @__PURE__ */ jsx41(
          "div",
          {
            className: cn("flex-1 rounded-full transition-colors duration-300", SIZE_MAP[size]),
            style: {
              backgroundColor: isFilled ? color : "var(--neutral-200)"
            }
          },
          i
        );
      })
    }
  );
}

// src/components/hero-action-card/HeroActionCard.tsx
import { Phone, Check as Check3, SendDiagonal, Mail, Eye } from "iconoir-react";
import { jsx as jsx42, jsxs as jsxs30 } from "react/jsx-runtime";
var TEMP_COLORS = {
  hot: "var(--hot)",
  qualified: "var(--qualified)",
  engaged: "var(--engaged)",
  warming: "var(--warming)",
  cold: "var(--cold)",
  sphere: "var(--neutral-400)"
};
var TEMP_LABELS = {
  hot: "HOT",
  qualified: "QUALIFIED",
  engaged: "ENGAGED",
  warming: "WARM",
  cold: "COLD",
  sphere: "SPHERE"
};
var ACTION_ICONS = {
  call: Phone,
  text: SendDiagonal,
  email: Mail,
  review: Eye,
  send: SendDiagonal
};
function HeroActionCard({
  title,
  heading,
  subtitle,
  completedCount,
  totalCount,
  tasks,
  onTaskToggle,
  onTaskClick,
  onViewFullPlan,
  footerText = "View Full Action Plan",
  illustration,
  className
}) {
  const segments = [];
  let completedSoFar = 0;
  for (const task of tasks) {
    if (task.completed) {
      segments.push({ value: 1, color: "var(--success)" });
      completedSoFar++;
    }
  }
  const nextUncompleted = tasks.find((t) => !t.completed);
  if (nextUncompleted) {
    segments.push({ value: 1, color: TEMP_COLORS[nextUncompleted.temperature] });
  }
  return /* @__PURE__ */ jsxs30(
    "div",
    {
      className: cn("rounded-xl overflow-hidden", className),
      style: {
        backgroundColor: "var(--hero-card-background, var(--card-background))",
        border: "1px solid var(--hero-card-border, var(--card-border))"
      },
      children: [
        /* @__PURE__ */ jsxs30("div", { className: "px-5 pt-5 pb-3 relative", children: [
          /* @__PURE__ */ jsxs30("div", { className: "flex items-start justify-between mb-1", children: [
            /* @__PURE__ */ jsxs30("div", { children: [
              /* @__PURE__ */ jsx42(
                "p",
                {
                  className: "text-[11px] font-semibold uppercase tracking-wider mb-1",
                  style: { color: "var(--brand-primary)" },
                  children: title
                }
              ),
              /* @__PURE__ */ jsx42(
                "h2",
                {
                  className: "text-xl font-bold",
                  style: { color: "var(--hero-card-title, var(--foreground))" },
                  children: heading
                }
              ),
              subtitle && /* @__PURE__ */ jsx42(
                "p",
                {
                  className: "text-sm mt-0.5",
                  style: { color: "var(--hero-card-body-text, var(--neutral-500))" },
                  children: subtitle
                }
              ),
              /* @__PURE__ */ jsxs30("div", { className: "mt-1", children: [
                /* @__PURE__ */ jsxs30(
                  "span",
                  {
                    className: "text-2xl font-bold",
                    style: {
                      color: "var(--brand-primary)",
                      fontFamily: "var(--font-stat, var(--font-heading))"
                    },
                    children: [
                      completedCount,
                      "/",
                      totalCount
                    ]
                  }
                ),
                /* @__PURE__ */ jsx42(
                  "span",
                  {
                    className: "text-xs ml-1.5",
                    style: { color: "var(--hero-card-body-text, var(--neutral-500))" },
                    children: "completed"
                  }
                )
              ] })
            ] }),
            illustration && /* @__PURE__ */ jsx42("div", { className: "shrink-0 ml-3", children: illustration })
          ] }),
          /* @__PURE__ */ jsx42("div", { className: "mt-3", children: /* @__PURE__ */ jsx42(
            SegmentedProgress,
            {
              segments,
              total: totalCount,
              size: "md"
            }
          ) })
        ] }),
        /* @__PURE__ */ jsx42("div", { className: "px-5 pb-5 space-y-2 mt-2", children: tasks.map((task) => {
          const isCompleted = task.completed;
          const isNext = !isCompleted && task.id === nextUncompleted?.id;
          const ActionIcon = task.actionType ? ACTION_ICONS[task.actionType] : Phone;
          const tempColor = TEMP_COLORS[task.temperature];
          return /* @__PURE__ */ jsxs30(
            "div",
            {
              className: cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 transition-all cursor-pointer",
                isCompleted && "opacity-60"
              ),
              style: {
                backgroundColor: isNext ? `color-mix(in srgb, ${tempColor} 12%, var(--hero-card-background, var(--card-background)))` : `color-mix(in srgb, var(--neutral-500) 8%, var(--hero-card-background, var(--card-background)))`,
                border: isNext ? `1px solid color-mix(in srgb, ${tempColor} 30%, transparent)` : "1px solid transparent"
              },
              onClick: () => onTaskClick?.(task.id),
              children: [
                /* @__PURE__ */ jsx42(
                  "button",
                  {
                    className: cn(
                      "size-9 rounded-full flex items-center justify-center shrink-0 transition-colors"
                    ),
                    style: {
                      backgroundColor: isCompleted ? "color-mix(in srgb, var(--success) 20%, transparent)" : "color-mix(in srgb, var(--neutral-400) 15%, transparent)",
                      color: isCompleted ? "var(--success)" : "var(--hero-card-body-text, var(--neutral-500))"
                    },
                    onClick: (e) => {
                      e.stopPropagation();
                      onTaskToggle?.(task.id, !isCompleted);
                    },
                    "aria-label": isCompleted ? "Mark incomplete" : "Mark complete",
                    children: isCompleted ? /* @__PURE__ */ jsx42(Check3, { width: 18, height: 18, strokeWidth: 2 }) : /* @__PURE__ */ jsx42(ActionIcon, { width: 18, height: 18, strokeWidth: 1.5 })
                  }
                ),
                /* @__PURE__ */ jsxs30("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsx42(
                    "p",
                    {
                      className: cn("font-semibold text-sm", isCompleted && "line-through"),
                      style: { color: "var(--hero-card-title, var(--foreground))" },
                      children: task.contactName
                    }
                  ),
                  /* @__PURE__ */ jsx42(
                    "p",
                    {
                      className: "text-xs truncate",
                      style: { color: "var(--hero-card-body-text, var(--neutral-500))" },
                      children: task.contextLine
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx42(
                  "span",
                  {
                    className: "text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md shrink-0",
                    style: {
                      backgroundColor: `color-mix(in srgb, ${tempColor} 15%, transparent)`,
                      color: tempColor
                    },
                    children: TEMP_LABELS[task.temperature]
                  }
                )
              ]
            },
            task.id
          );
        }) }),
        onViewFullPlan && /* @__PURE__ */ jsx42(
          "div",
          {
            className: "px-5 py-3 text-center",
            style: {
              borderTop: "1px solid var(--hero-card-border, var(--card-border))"
            },
            children: /* @__PURE__ */ jsx42(
              "button",
              {
                onClick: onViewFullPlan,
                className: "text-xs font-medium transition-opacity hover:opacity-80",
                style: { color: "var(--brand-primary)" },
                children: footerText
              }
            )
          }
        )
      ]
    }
  );
}

// src/components/audio-player-card/AudioPlayerCard.tsx
import { useState as useState5, useRef as useRef3, useEffect as useEffect4, useCallback as useCallback2 } from "react";
import { Play, Pause } from "iconoir-react";
import { jsx as jsx43, jsxs as jsxs31 } from "react/jsx-runtime";
function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
function AudioPlayerCard({
  src,
  title,
  subtitle,
  icon,
  className
}) {
  const audioRef = useRef3(null);
  const [isPlaying, setIsPlaying] = useState5(false);
  const [currentTime, setCurrentTime] = useState5(0);
  const [duration, setDuration] = useState5(0);
  const progress = duration > 0 ? currentTime / duration * 100 : 0;
  const togglePlay = useCallback2(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);
  const handleSeek = useCallback2(
    (e) => {
      const audio = audioRef.current;
      if (!audio || !duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      audio.currentTime = ratio * duration;
    },
    [duration]
  );
  useEffect4(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);
  return /* @__PURE__ */ jsxs31(
    "div",
    {
      className: cn("rounded-xl p-4", className),
      style: {
        backgroundColor: "var(--card-background)",
        border: "1px solid var(--card-border)"
      },
      children: [
        /* @__PURE__ */ jsx43("audio", { ref: audioRef, src, preload: "metadata" }),
        /* @__PURE__ */ jsxs31("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsx43(
            "button",
            {
              onClick: togglePlay,
              className: "size-10 rounded-full flex items-center justify-center shrink-0 transition-colors",
              style: {
                backgroundColor: "var(--brand-primary)",
                color: "#FFFFFF"
              },
              "aria-label": isPlaying ? "Pause" : "Play",
              children: isPlaying ? /* @__PURE__ */ jsx43(Pause, { width: 18, height: 18, strokeWidth: 2 }) : /* @__PURE__ */ jsx43(Play, { width: 18, height: 18, strokeWidth: 2 })
            }
          ),
          /* @__PURE__ */ jsxs31("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsxs31("div", { className: "flex items-center gap-2 mb-1", children: [
              icon && /* @__PURE__ */ jsx43("span", { style: { color: "var(--brand-primary)" }, children: icon }),
              /* @__PURE__ */ jsx43(
                "p",
                {
                  className: "font-semibold text-sm truncate",
                  style: { color: "var(--foreground)" },
                  children: title
                }
              )
            ] }),
            subtitle && /* @__PURE__ */ jsx43(
              "p",
              {
                className: "text-xs truncate mb-2",
                style: { color: "var(--neutral-500)" },
                children: subtitle
              }
            ),
            /* @__PURE__ */ jsx43(
              "div",
              {
                className: "h-1.5 rounded-full cursor-pointer",
                style: { backgroundColor: "var(--neutral-200)" },
                onClick: handleSeek,
                children: /* @__PURE__ */ jsx43(
                  "div",
                  {
                    className: "h-full rounded-full transition-all duration-100",
                    style: {
                      width: `${progress}%`,
                      backgroundColor: "var(--brand-primary)"
                    }
                  }
                )
              }
            ),
            /* @__PURE__ */ jsxs31("div", { className: "flex justify-between mt-1", children: [
              /* @__PURE__ */ jsx43(
                "span",
                {
                  className: "text-[10px]",
                  style: { color: "var(--neutral-400)" },
                  children: formatTime(currentTime)
                }
              ),
              /* @__PURE__ */ jsx43(
                "span",
                {
                  className: "text-[10px]",
                  style: { color: "var(--neutral-400)" },
                  children: formatTime(duration)
                }
              )
            ] })
          ] })
        ] })
      ]
    }
  );
}

// src/components/news-row/NewsRow.tsx
import { OpenNewWindow } from "iconoir-react";
import { jsx as jsx44, jsxs as jsxs32 } from "react/jsx-runtime";
var TAG_COLORS = {
  new: { bg: "var(--info-light)", text: "var(--info)" },
  sold: { bg: "var(--success-light)", text: "var(--success)" },
  price: { bg: "var(--warning-light)", text: "var(--warning)" },
  update: { bg: "var(--brand-primary-light)", text: "var(--brand-primary)" },
  alert: { bg: "var(--error-light)", text: "var(--error)" },
  report: { bg: "var(--brand-accent-light)", text: "var(--brand-accent)" }
};
var TAG_LABELS = {
  new: "NEW",
  sold: "SOLD",
  price: "PRICE",
  update: "UPDATE",
  alert: "ALERT",
  report: "REPORT"
};
function NewsRow({
  items,
  onItemClick,
  maxItems,
  className
}) {
  const visibleItems = maxItems ? items.slice(0, maxItems) : items;
  return /* @__PURE__ */ jsx44("div", { className: cn("space-y-1", className), children: visibleItems.map((item) => {
    const tagStyle = TAG_COLORS[item.tag];
    return /* @__PURE__ */ jsxs32(
      "div",
      {
        className: cn(
          "flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors",
          (item.href || onItemClick) && "cursor-pointer hover:opacity-80"
        ),
        style: {
          backgroundColor: "color-mix(in srgb, var(--neutral-500) 5%, transparent)"
        },
        onClick: () => {
          if (onItemClick) {
            onItemClick(item);
          } else if (item.href) {
            window.open(item.href, "_blank", "noopener");
          }
        },
        children: [
          /* @__PURE__ */ jsx44(
            "span",
            {
              className: "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shrink-0 mt-0.5",
              style: {
                backgroundColor: tagStyle.bg,
                color: tagStyle.text
              },
              children: TAG_LABELS[item.tag]
            }
          ),
          /* @__PURE__ */ jsxs32("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx44(
              "p",
              {
                className: "text-sm font-medium leading-tight",
                style: { color: "var(--foreground)" },
                children: item.headline
              }
            ),
            item.summary && /* @__PURE__ */ jsx44(
              "p",
              {
                className: "text-xs mt-0.5 line-clamp-2",
                style: { color: "var(--neutral-500)" },
                children: item.summary
              }
            )
          ] }),
          /* @__PURE__ */ jsxs32("div", { className: "flex items-center gap-1.5 shrink-0", children: [
            item.timestamp && /* @__PURE__ */ jsx44(
              "span",
              {
                className: "text-[10px]",
                style: { color: "var(--neutral-400)" },
                children: item.timestamp
              }
            ),
            item.href && /* @__PURE__ */ jsx44(
              OpenNewWindow,
              {
                width: 12,
                height: 12,
                strokeWidth: 1.5,
                style: { color: "var(--neutral-400)" }
              }
            )
          ] })
        ]
      },
      item.id
    );
  }) });
}

// src/components/mini-kanban/MiniKanban.tsx
import { jsx as jsx45, jsxs as jsxs33 } from "react/jsx-runtime";
function MiniKanban({
  columns,
  onItemClick,
  maxItemsPerColumn = 3,
  className
}) {
  return /* @__PURE__ */ jsx45("div", { className: cn("flex gap-2 overflow-x-auto", className), children: columns.map((col) => {
    const visibleItems = col.items.slice(0, maxItemsPerColumn);
    const hiddenCount = col.items.length - visibleItems.length;
    const displayCount = col.count ?? col.items.length;
    return /* @__PURE__ */ jsxs33(
      "div",
      {
        className: "flex-1 min-w-[140px] rounded-lg overflow-hidden",
        style: {
          backgroundColor: "color-mix(in srgb, var(--neutral-500) 6%, var(--card-background))",
          border: "1px solid var(--card-border)"
        },
        children: [
          /* @__PURE__ */ jsxs33(
            "div",
            {
              className: "px-3 py-2 flex items-center justify-between",
              style: {
                borderBottom: `2px solid ${col.color}`
              },
              children: [
                /* @__PURE__ */ jsx45(
                  "span",
                  {
                    className: "text-[11px] font-semibold uppercase tracking-wider truncate",
                    style: { color: "var(--foreground)" },
                    children: col.title
                  }
                ),
                /* @__PURE__ */ jsx45(
                  "span",
                  {
                    className: "text-[11px] font-bold ml-2 shrink-0",
                    style: { color: col.color },
                    children: displayCount
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ jsxs33("div", { className: "p-1.5 space-y-1", children: [
            visibleItems.map((item) => /* @__PURE__ */ jsxs33(
              "div",
              {
                className: cn(
                  "rounded-md px-2.5 py-2 transition-colors",
                  onItemClick && "cursor-pointer hover:opacity-80"
                ),
                style: {
                  backgroundColor: "var(--card-background)",
                  borderLeft: item.color ? `3px solid ${item.color}` : void 0
                },
                onClick: () => onItemClick?.(item.id, col.id),
                children: [
                  /* @__PURE__ */ jsx45(
                    "p",
                    {
                      className: "text-xs font-medium truncate",
                      style: { color: "var(--foreground)" },
                      children: item.label
                    }
                  ),
                  item.subtitle && /* @__PURE__ */ jsx45(
                    "p",
                    {
                      className: "text-[10px] truncate mt-0.5",
                      style: { color: "var(--neutral-500)" },
                      children: item.subtitle
                    }
                  )
                ]
              },
              item.id
            )),
            visibleItems.length === 0 && /* @__PURE__ */ jsx45(
              "p",
              {
                className: "text-[10px] text-center py-3",
                style: { color: "var(--neutral-400)" },
                children: "No items"
              }
            ),
            hiddenCount > 0 && /* @__PURE__ */ jsxs33(
              "p",
              {
                className: "text-[10px] text-center py-1 font-medium",
                style: { color: "var(--brand-primary)" },
                children: [
                  "+",
                  hiddenCount,
                  " more"
                ]
              }
            )
          ] })
        ]
      },
      col.id
    );
  }) });
}

// src/components/conversion-score/ConversionScore.tsx
import * as React21 from "react";
import { jsx as jsx46, jsxs as jsxs34 } from "react/jsx-runtime";
var gradients = {
  hot: ["#E8915A", "#D9534F"],
  warm: ["#E8915A", "#D4A84B"],
  cold: ["#7BAFD4", "#5B8DB8"]
};
var temperatureColors = {
  hot: "#D9534F",
  warm: "#D4A84B",
  cold: "#5B8DB8"
};
var temperatureBadgeVariant = {
  hot: "hot",
  warm: "warming",
  cold: "cold"
};
var RING_SIZE = 96;
var STROKE_WIDTH = 6;
var RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
var CIRCUMFERENCE = 2 * Math.PI * RADIUS;
function ConversionScore({
  score,
  temperature,
  trend,
  label = "Conversion Score",
  className,
  ...props
}) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const offset = CIRCUMFERENCE - clampedScore / 100 * CIRCUMFERENCE;
  const [start, end] = gradients[temperature];
  const gradientId = React21.useId();
  return /* @__PURE__ */ jsxs34(Card, { className: cn("inline-flex flex-col items-center gap-3", className), ...props, children: [
    /* @__PURE__ */ jsxs34("div", { className: "relative", style: { width: RING_SIZE, height: RING_SIZE }, children: [
      /* @__PURE__ */ jsxs34("svg", { width: RING_SIZE, height: RING_SIZE, viewBox: `0 0 ${RING_SIZE} ${RING_SIZE}`, children: [
        /* @__PURE__ */ jsx46("defs", { children: /* @__PURE__ */ jsxs34("linearGradient", { id: gradientId, x1: "0%", y1: "0%", x2: "100%", y2: "0%", children: [
          /* @__PURE__ */ jsx46("stop", { offset: "0%", stopColor: start }),
          /* @__PURE__ */ jsx46("stop", { offset: "100%", stopColor: end })
        ] }) }),
        /* @__PURE__ */ jsx46(
          "circle",
          {
            cx: RING_SIZE / 2,
            cy: RING_SIZE / 2,
            r: RADIUS,
            fill: "none",
            stroke: "var(--neutral-100)",
            strokeWidth: STROKE_WIDTH
          }
        ),
        /* @__PURE__ */ jsx46(
          "circle",
          {
            cx: RING_SIZE / 2,
            cy: RING_SIZE / 2,
            r: RADIUS,
            fill: "none",
            stroke: `url(#${gradientId})`,
            strokeWidth: STROKE_WIDTH,
            strokeLinecap: "round",
            strokeDasharray: CIRCUMFERENCE,
            strokeDashoffset: offset,
            transform: `rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`,
            className: "transition-all duration-500 ease-out"
          }
        )
      ] }),
      /* @__PURE__ */ jsx46("div", { className: "absolute inset-0 flex items-center justify-center", children: /* @__PURE__ */ jsx46(
        "span",
        {
          className: "text-2xl font-bold",
          style: { fontFamily: "var(--font-stat)", color: temperatureColors[temperature] },
          children: clampedScore
        }
      ) })
    ] }),
    /* @__PURE__ */ jsx46("p", { className: "text-xs text-[var(--neutral-500)]", children: label }),
    /* @__PURE__ */ jsx46(Badge, { variant: temperatureBadgeVariant[temperature], size: "sm", dot: true, children: temperature.charAt(0).toUpperCase() + temperature.slice(1) }),
    trend && /* @__PURE__ */ jsxs34("div", { className: "flex items-center gap-1 text-xs text-[var(--neutral-500)]", children: [
      /* @__PURE__ */ jsx46(
        "svg",
        {
          width: "12",
          height: "12",
          viewBox: "0 0 12 12",
          fill: "none",
          className: cn(
            trend.direction === "up" ? "text-[var(--success)]" : "text-[var(--error)]",
            trend.direction === "down" && "rotate-180"
          ),
          children: /* @__PURE__ */ jsx46(
            "path",
            {
              d: "M6 2.5V9.5M6 2.5L3 5.5M6 2.5L9 5.5",
              stroke: "currentColor",
              strokeWidth: "1.5",
              strokeLinecap: "round",
              strokeLinejoin: "round"
            }
          )
        }
      ),
      /* @__PURE__ */ jsx46("span", { children: trend.value })
    ] })
  ] });
}

// src/components/decision-explanation-card/DecisionExplanationCard.tsx
import * as React22 from "react";
import { jsx as jsx47, jsxs as jsxs35 } from "react/jsx-runtime";
var factorGradients = {
  hot: ["#E8915A", "#D9534F"],
  qualified: ["#D4A84B", "#E8915A"],
  engaged: ["#C4B84B", "#D4A84B"],
  warming: ["#7BB5C8", "#6A9FB5"],
  cold: ["#7BAFD4", "#5B8DB8"],
  success: ["#7BB59A", "#6B9080"]
};
function FactorBar({ label, weight, variant = "hot" }) {
  const gradientId = React22.useId();
  const [start, end] = factorGradients[variant];
  const clampedWeight = Math.max(0, Math.min(100, weight));
  return /* @__PURE__ */ jsxs35("div", { className: "flex items-center gap-3", children: [
    /* @__PURE__ */ jsx47("span", { className: "text-xs text-[var(--neutral-600)] w-24 shrink-0 truncate", children: label }),
    /* @__PURE__ */ jsx47("div", { className: "relative flex-1 h-2 rounded-full bg-[var(--neutral-100)] overflow-hidden", children: /* @__PURE__ */ jsxs35("svg", { className: "absolute inset-0 w-full h-full", preserveAspectRatio: "none", children: [
      /* @__PURE__ */ jsx47("defs", { children: /* @__PURE__ */ jsxs35("linearGradient", { id: gradientId, x1: "0%", y1: "0%", x2: "100%", y2: "0%", children: [
        /* @__PURE__ */ jsx47("stop", { offset: "0%", stopColor: start }),
        /* @__PURE__ */ jsx47("stop", { offset: "100%", stopColor: end })
      ] }) }),
      /* @__PURE__ */ jsx47(
        "rect",
        {
          x: "0",
          y: "0",
          width: `${clampedWeight}%`,
          height: "100%",
          rx: "4",
          fill: `url(#${gradientId})`,
          className: "transition-all duration-300 ease-out"
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxs35("span", { className: "text-xs font-medium text-[var(--neutral-500)] w-8 text-right shrink-0", children: [
      clampedWeight,
      "%"
    ] })
  ] });
}
function DecisionExplanationCard({
  title,
  subtitle,
  explanation,
  factors,
  confidence,
  illustration,
  showMiloBadge = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs35(Card, { className: cn("flex flex-col gap-4", className), ...props, children: [
    /* @__PURE__ */ jsxs35("div", { className: "flex items-start justify-between", children: [
      /* @__PURE__ */ jsxs35("div", { className: "flex flex-col gap-1.5 min-w-0", children: [
        /* @__PURE__ */ jsxs35("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx47("h3", { className: "text-lg font-semibold leading-none text-[var(--foreground)] truncate", children: title }),
          showMiloBadge && /* @__PURE__ */ jsx47(Badge, { variant: "primary", size: "xs", children: "Milo" })
        ] }),
        subtitle && /* @__PURE__ */ jsx47("p", { className: "text-sm text-[var(--neutral-500)]", children: subtitle })
      ] }),
      illustration && /* @__PURE__ */ jsx47("div", { className: "shrink-0 ml-4", children: illustration })
    ] }),
    /* @__PURE__ */ jsx47("p", { className: "text-sm text-[var(--neutral-700)]", style: { fontFamily: "var(--font-body)" }, children: explanation }),
    factors.length > 0 && /* @__PURE__ */ jsx47("div", { className: "flex flex-col gap-2.5", children: factors.map((factor) => /* @__PURE__ */ jsx47(FactorBar, { ...factor }, factor.label)) }),
    confidence && /* @__PURE__ */ jsxs35("div", { className: "flex items-center justify-between pt-4 border-t border-[var(--card-border)]", children: [
      /* @__PURE__ */ jsx47("span", { className: "text-xs text-[var(--neutral-500)]", children: "Confidence" }),
      /* @__PURE__ */ jsxs35("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx47("span", { className: "text-xs font-medium text-[var(--neutral-700)]", children: confidence.level }),
        /* @__PURE__ */ jsxs35("span", { className: "text-xs text-[var(--neutral-400)]", children: [
          (confidence.score * 100).toFixed(0),
          "%"
        ] })
      ] })
    ] })
  ] });
}

// src/components/behavioral-tag/BehavioralTag.tsx
import { jsx as jsx48, jsxs as jsxs36 } from "react/jsx-runtime";
function BehavioralTag({ onRemove, children, className, ...badgeProps }) {
  return /* @__PURE__ */ jsxs36(Badge, { className: cn(onRemove && "pr-1", className), ...badgeProps, children: [
    children,
    onRemove && /* @__PURE__ */ jsx48(
      "button",
      {
        type: "button",
        onClick: (e) => {
          e.stopPropagation();
          onRemove();
        },
        className: "inline-flex items-center justify-center size-3.5 rounded-full hover:bg-[rgba(0,0,0,0.12)] transition-colors duration-150",
        style: { backgroundColor: "rgba(0,0,0,0.08)" },
        "aria-label": "Remove",
        children: /* @__PURE__ */ jsx48("svg", { width: "8", height: "8", viewBox: "0 0 8 8", fill: "none", children: /* @__PURE__ */ jsx48(
          "path",
          {
            d: "M1.5 1.5L6.5 6.5M6.5 1.5L1.5 6.5",
            stroke: "currentColor",
            strokeWidth: "1.5",
            strokeLinecap: "round"
          }
        ) })
      }
    )
  ] });
}

// src/components/was-this-helpful/WasThisHelpful.tsx
import * as React26 from "react";

// src/components/was-this-helpful/help-feedback.tsx
import * as React25 from "react";

// src/lib/help-article.ts
function helpOrList(names) {
  return joinList(names, "or");
}
function helpAndList(names) {
  return joinList(names, "and");
}
function joinList(names, word2) {
  const list = names.filter((n) => typeof n === "string" && n.trim() !== "");
  if (list.length <= 1) return list[0] ?? "";
  return `${list.slice(0, -1).join(", ")} ${word2} ${list[list.length - 1]}`;
}
var QUICK_ANSWER_DEFAULT_COPY = {
  heading: "Quick answer",
  pathLabel: "Path"
};
var PLAN_BADGE_DEFAULT_COPY = {
  includedIn: (names) => `Included in: ${names.join(" \xB7 ")}`,
  partOf: (names) => `Part of the ${helpOrList(names)} plan.`,
  youreOn: (names) => names.length === 0 ? "" : `You're on ${helpAndList(names)}.`,
  seePlans: "See plans"
};
var STEP_SCREENSHOT_DEFAULT_COPY = {
  openLabel: (n) => `Open the picture for step ${n} full screen`,
  zoomHint: "Tap to enlarge",
  standIn: "Stand-in",
  dialogLabel: "Picture, full screen",
  close: "Close picture"
};
var VIDEO_SLOT_DEFAULT_COPY = {
  comingSoonTitle: "Video coming soon",
  comingSoonBody: "A short walk-through of these steps, with captions and a written transcript.",
  videoLabel: (title) => `Video: ${title}`,
  captionsLabel: "Captions",
  transcript: "Read the transcript",
  readyTitle: "Video walk-through",
  runningTimeLabel: (seconds) => `Running time: ${helpSpokenDuration(seconds)}`,
  chapters: "Chapters",
  chapterLabel: (title, start) => `Go to ${title}, at ${start} in the video`
};
var GLOSSARY_TERM_DEFAULT_COPY = {
  dialogLabel: (term) => term
};
var WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY = {
  yes: "Yes",
  no: "No",
  thanksYes: "Thanks. Glad it helped.",
  thanksNo: "Thanks for telling us.",
  noteLabel: "What were you looking for?",
  notePlaceholder: "",
  send: "Send",
  sending: "Sending\u2026",
  thanksNote: "Thanks. Your note goes to the team that writes these guides.",
  sendFailed: "Your note didn't send.",
  retry: "Retry"
};
var HELP_ARTICLE_DEFAULT_COPY = {
  meta: (minutes, updated) => {
    const read2 = minutes === null ? "" : `${minutes}-minute read`;
    const upd = updated === null ? "" : `Updated ${updated}`;
    return [read2, upd].filter(Boolean).join(" \xB7 ");
  },
  breadcrumbLabel: "Breadcrumb",
  toolsLabel: "Article tools",
  onThisPage: "On this page",
  copyLink: "Copy link",
  linkCopied: "Link copied.",
  copyFailed: "Couldn't copy the link. Here it is:",
  messageUs: "Still need help? Message us",
  back: "Back",
  openFullPage: "Open full page",
  seeFullArticle: "See the full article, with large pictures",
  opensInNewTab: "(opens in a new tab)",
  takeMeThere: "Take me there",
  related: "Related",
  feedbackHeading: "Was this helpful?",
  calloutBeforeYouStart: "Before you start",
  calloutGoodToKnow: "Good to know",
  calloutTip: "Pro tips",
  calloutTroubleshooting: "Troubleshooting"
};
var HELP_UNAVAILABLE_DEFAULT_COPY = {
  message: "Help couldn't load right now.",
  retry: "Try again",
  retrying: "Trying again\u2026",
  messageUs: "Message us"
};
function resolveHelpCopy(defaults, overrides) {
  if (!overrides || typeof overrides !== "object") return defaults;
  const out = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const value = overrides[key];
    const fallback = defaults[key];
    if (typeof fallback === "function") {
      if (typeof value === "function") out[key] = value;
    } else if (typeof fallback === "string") {
      if (typeof value === "string" && (fallback === "" || value.trim() !== "")) out[key] = value;
    }
  }
  return out;
}
var HELP_NOTE_MAX_CHARS = 1e3;
function isPlan(p) {
  return typeof p === "object" && p !== null && typeof p.key === "string" && p.key.trim() !== "" && typeof p.name === "string" && p.name.trim() !== "";
}
function readHelpPlans(articlePlans, userPlanKeys, allPlans) {
  const mine = Array.isArray(articlePlans) ? articlePlans.filter(isPlan) : [];
  const articlePlanNames = mine.map((p) => p.name.trim());
  if (!Array.isArray(userPlanKeys)) {
    return { status: "unknown", articlePlanNames, readerPlanNames: null, showPlanLine: false };
  }
  const keys = userPlanKeys.filter((k) => typeof k === "string" && k.trim() !== "");
  if (keys.length !== userPlanKeys.length) {
    return { status: "unknown", articlePlanNames, readerPlanNames: null, showPlanLine: false };
  }
  const articleKeys = new Set(mine.map((p) => p.key));
  if (keys.some((k) => articleKeys.has(k))) {
    return { status: "included", articlePlanNames, readerPlanNames: namesFor(keys, allPlans, mine), showPlanLine: false };
  }
  const readerPlanNames = namesFor(keys, allPlans, mine);
  return {
    status: "not-included",
    articlePlanNames,
    readerPlanNames,
    showPlanLine: articlePlanNames.length > 0 && readerPlanNames !== null
  };
}
function namesFor(keys, allPlans, fallback) {
  const list = (Array.isArray(allPlans) ? allPlans : fallback).filter(isPlan);
  const byKey = new Map(list.map((p) => [p.key, p.name.trim()]));
  const names = [];
  for (const k of keys) {
    const n = byKey.get(k);
    if (n === void 0) return null;
    if (!names.includes(n)) names.push(n);
  }
  return names;
}
function helpArticlePlans(articlePlanKeys, allPlans) {
  if (!Array.isArray(articlePlanKeys) || !Array.isArray(allPlans)) return [];
  const byKey = new Map(allPlans.filter(isPlan).map((p) => [p.key, p]));
  const out = [];
  for (const k of articlePlanKeys) {
    const p = typeof k === "string" ? byKey.get(k) : void 0;
    if (p && !out.includes(p)) out.push(p);
  }
  return out;
}
function helpStepAnchorId(stepNumber) {
  return `help-step-${stepNumber}`;
}
function collectHelpSteps(body) {
  const out = [];
  const walk = (blocks) => {
    for (const b of blocks) {
      if (!b || typeof b !== "object") continue;
      if (b.t === "steps" && Array.isArray(b.items)) {
        for (const s of b.items) {
          if (!s || typeof s.title !== "string") continue;
          out.push({ n: out.length + 1, title: s.title, goTo: readHelpGoTo(s.goTo) });
        }
      } else if (b.t === "callout" && Array.isArray(b.c)) {
        walk(b.c);
      } else if (b.t === "qa" && Array.isArray(b.a)) {
        walk(b.a);
      }
    }
  };
  if (Array.isArray(body)) walk(body);
  return out;
}
function readHelpGoTo(goTo) {
  if (typeof goTo !== "object" || goTo === null) return null;
  const { path, guide } = goTo;
  if (typeof path !== "string" || path.trim() === "" || typeof guide !== "string" || guide.trim() === "") return null;
  return { path, guide };
}
function findHelpGlossaryTerm(glossary, name) {
  if (!Array.isArray(glossary) || typeof name !== "string") return null;
  const want = name.trim().toLowerCase();
  if (want === "") return null;
  for (const g of glossary) {
    if (!g || typeof g.term !== "string" || typeof g.meaning !== "string") continue;
    if (g.term.trim().toLowerCase() === want) return g;
  }
  for (const g of glossary) {
    if (!g || typeof g.term !== "string" || typeof g.meaning !== "string" || !Array.isArray(g.aliases)) continue;
    if (g.aliases.some((a) => typeof a === "string" && a.trim().toLowerCase() === want)) return g;
  }
  return null;
}
function safeHelpHref(href) {
  if (typeof href !== "string") return null;
  const h = href.trim();
  if (h === "") return null;
  if (h.startsWith("#")) return h;
  if (h.startsWith("/")) return h.startsWith("//") || h.startsWith("/\\") ? null : h;
  if (/[\u0000-\u001f]/.test(h)) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(h);
  if (!scheme) return null;
  return ["http", "https", "mailto"].includes(scheme[1].toLowerCase()) ? h : null;
}
function formatHelpUpdated(iso) {
  if (typeof iso !== "string" || iso.trim() === "") return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(t));
}
function helpReadMinutes(n) {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 ? n : null;
}
function helpSupportEmail(v) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s) ? s : null;
}
var isFraction = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;
function helpMarkerBox(m) {
  if (!m || typeof m !== "object" || !isFraction(m.x) || !isFraction(m.y)) return null;
  const n = typeof m.n === "number" && Number.isInteger(m.n) && m.n >= 1 ? m.n : null;
  const pct2 = (v) => Math.round(v * 1e5) / 1e3;
  if (m.kind === "circle") return { kind: "circle", n, left: pct2(m.x), top: pct2(m.y), width: null, height: null };
  if (m.kind === "box") {
    if (!isFraction(m.w) || !isFraction(m.h) || m.w === 0 || m.h === 0) return null;
    if (m.x + m.w > 1 + 1e-9 || m.y + m.h > 1 + 1e-9) return null;
    return { kind: "box", n, left: pct2(m.x), top: pct2(m.y), width: pct2(m.w), height: pct2(m.h) };
  }
  return null;
}
var HELP_VIDEO_ANCHOR_ID = "video";
function helpVideoChapterAnchorId(chapterId) {
  return `${HELP_VIDEO_ANCHOR_ID}-${chapterId}`;
}
var wholeSeconds = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;
function formatHelpVideoTime(seconds) {
  if (!wholeSeconds(seconds) || !Number.isSafeInteger(seconds)) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = String(seconds % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
function helpSpokenDuration(seconds) {
  const n = wholeSeconds(seconds) ? seconds : 0;
  const unit = (v, one) => v === 0 ? null : `${v} ${one}${v === 1 ? "" : "s"}`;
  const parts = [unit(Math.floor(n / 3600), "hour"), unit(Math.floor(n % 3600 / 60), "minute"), unit(n % 60, "second")].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "0 seconds";
}
function readHelpVideoDuration(value) {
  if (value === void 0) return { status: "absent" };
  const text = typeof value === "number" && value > 0 ? formatHelpVideoTime(value) : null;
  return text !== null ? { status: "ok", seconds: value, text } : { status: "invalid", value };
}
var CHAPTER_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function readHelpVideoChapters(value, durationSeconds) {
  if (value === void 0) return { status: "absent" };
  if (!Array.isArray(value)) return { status: "invalid", reason: "not a list" };
  if (value.length === 0) return { status: "empty" };
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (!c || typeof c !== "object") return { status: "invalid", reason: `chapter ${i + 1} is not an object` };
    const { id, title, startSeconds } = c;
    if (typeof id !== "string" || !CHAPTER_ID.test(id)) return { status: "invalid", reason: `chapter ${i + 1} id is not lowercase-hyphen` };
    if (seen.has(id)) return { status: "invalid", reason: `chapter id "${id}" is used twice` };
    if (typeof title !== "string" || title.trim() === "") return { status: "invalid", reason: `chapter "${id}" has no title` };
    if (!wholeSeconds(startSeconds)) return { status: "invalid", reason: `chapter "${id}" start is not a whole number of seconds` };
    if (i === 0 && startSeconds !== 0) return { status: "invalid", reason: "the first chapter does not start at 0" };
    if (i > 0 && startSeconds <= out[i - 1].startSeconds) return { status: "invalid", reason: `chapter "${id}" does not start after the one before` };
    if (durationSeconds !== null && startSeconds >= durationSeconds) return { status: "invalid", reason: `chapter "${id}" starts at or past the end` };
    seen.add(id);
    out.push({ id, title: title.trim(), startSeconds });
  }
  return { status: "ok", chapters: out };
}

// src/lib/help-home.ts
var HELP_CLIENT_EVENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;
function hex(bytes) {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}
function mintHelpClientEventId() {
  const c = globalThis.crypto;
  try {
    if (c && typeof c.randomUUID === "function") {
      const id2 = c.randomUUID();
      if (HELP_CLIENT_EVENT_ID_PATTERN.test(id2)) return id2;
    }
  } catch (err) {
    console.warn("[rello-ui.help] crypto.randomUUID failed; using getRandomValues", { err });
  }
  try {
    if (c && typeof c.getRandomValues === "function") return hex(c.getRandomValues(new Uint8Array(16)));
  } catch (err) {
    console.warn("[rello-ui.help] crypto.getRandomValues failed; using the time and Math.random", { err });
  }
  let id = Date.now().toString(36);
  while (id.length < 24) id += Math.random().toString(36).slice(2);
  return id.replace(/[^A-Za-z0-9]/g, "").slice(0, 40);
}
var HELP_SEARCH_DEFAULT_COPY = {
  label: "Search the Help Center",
  placeholder: "What do you need help with?",
  tryLabel: "Try:",
  resultsHeading: "Results",
  resultsCount: (n) => n === 1 ? "1 result" : `${n} results`,
  zeroResults: (q) => `Nothing matches "${q}" yet. Try other words, or message us and we'll answer.`,
  unavailable: "Search isn't working right now. Browse the topics, or message us and we'll answer."
};
function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}
var HELP_CENTER_HOME_DEFAULT_COPY = {
  title: "Help Center",
  subtitle: (app) => `Step-by-step guides and quick answers for ${app}.`,
  startHereTitle: "Start here: Get set up",
  yourPlan: (plan) => `Your plan: ${plan}`,
  startHereIntro: "A few steps to get set up. You can do them in any order.",
  stepsDone: (done, total) => `${done} of ${total} steps done.`,
  stepDone: "(done)",
  readFullGuide: "Read the full guide",
  popularTitle: "Popular this week",
  topicsTitle: "Browse by topic",
  allArticles: "All articles",
  fewerArticles: "Show fewer",
  recentTitle: "Recently updated",
  updated: (date) => `Updated ${date}`,
  wordsTitle: "Words to know",
  stuckTitle: "Still stuck?",
  stuckText: (name) => `Send us a message and ${name} will answer by email.`,
  writeTo: "Or write to",
  messageUs: "Message us",
  footer: (sha7, age) => age === null ? `Help content ${sha7}` : `Help content ${sha7} \xB7 updated ${age}`,
  footerStale: "\xB7 couldn't refresh",
  age: (m) => m < 1 ? "just now" : m < 60 ? `${plural(m, "minute", "minutes")} ago` : m < 48 * 60 ? `${plural(Math.floor(m / 60), "hour", "hours")} ago` : `${plural(Math.floor(m / 1440), "day", "days")} ago`
};
var HELP_TAB_DEFAULT_COPY = {
  listHeading: "Help for this page",
  browse: "Browse the Help Center",
  opensInNewTab: "(opens in a new tab)",
  messageUs: "Message us",
  handoff: (title) => `I read '${title}' and still need help: `,
  searchLabel: "Search help",
  searchPlaceholder: "Search help"
};
var WAY_THERE_DEFAULT_COPY = {
  scrollUp: "\u2191 Scroll up to see it",
  scrollDown: "\u2193 Scroll down to see it",
  noteLabel: (title) => `Help: ${title}`,
  closeLabel: "Close highlight"
};
var HELP_SEARCH_MIN_CHARS = 2;
var QUERY_MAX_CHARS = 100;
function helpSearchCanRun(query) {
  return typeof query === "string" && [...query.trim()].length >= HELP_SEARCH_MIN_CHARS;
}
function helpSearchQueryKey(query) {
  if (typeof query !== "string") return "";
  return [...query.trim().toLowerCase()].slice(0, QUERY_MAX_CHARS).join("").trim();
}
function helpSearchReason(result) {
  const r = result?.reason;
  return r === "ok" || r === "no-match" || r === "too-short" || r === "unavailable" ? r : "unknown";
}
function helpHighlight(text, terms) {
  if (typeof text !== "string" || text === "") return [];
  const wanted = new Set((Array.isArray(terms) ? terms : []).filter((t) => typeof t === "string" && t.trim() !== "").map((t) => t.toLowerCase()));
  if (wanted.size === 0) return [{ text, mark: false }];
  const out = [];
  const push = (piece, mark) => {
    if (piece === "") return;
    const last = out[out.length - 1];
    if (last && last.mark === mark) last.text += piece;
    else out.push({ text: piece, mark });
  };
  let at = 0;
  for (const m of text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)) {
    const i = m.index ?? 0;
    push(text.slice(at, i), false);
    push(m[0], wanted.has(m[0].toLowerCase()));
    at = i + m[0].length;
  }
  push(text.slice(at), false);
  return out;
}
function readHelpHits(result) {
  if (!Array.isArray(result)) return [];
  return result.filter((h) => !!h && typeof h === "object" && typeof h.slug === "string" && typeof h.title === "string").slice(0, 8);
}
function helpSha7(commit) {
  return typeof commit === "string" && /^[0-9a-f]{7,64}$/i.test(commit.trim()) ? commit.trim().slice(0, 7).toLowerCase() : null;
}
function helpAgeMinutes(iso, now) {
  if (typeof iso !== "string" || iso.trim() === "" || !Number.isFinite(now)) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((now - t) / 6e4));
}
function formatHelpShortDate(iso) {
  if (typeof iso !== "string" || iso.trim() === "") return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(t));
}
function isArticle(a) {
  return !!a && typeof a === "object" && typeof a.slug === "string" && typeof a.title === "string";
}
function helpRecentArticles(articles, n = 5) {
  const list = (Array.isArray(articles) ? articles : []).filter(isArticle);
  const time = (a) => {
    const t = Date.parse(typeof a.updatedAt === "string" ? a.updatedAt : "");
    return Number.isFinite(t) ? t : -Infinity;
  };
  return [...list].sort((a, b) => time(b) - time(a) || a.title.localeCompare(b.title)).slice(0, Math.max(0, n));
}
function helpPopularArticles(popular, articles, n = 5) {
  if (!Array.isArray(popular)) return null;
  const bySlug = new Map((Array.isArray(articles) ? articles : []).filter(isArticle).map((a) => [a.slug, a]));
  const out = [];
  for (const slug of popular) {
    const a = typeof slug === "string" ? bySlug.get(slug) : void 0;
    if (a && !out.includes(a)) out.push(a);
    if (out.length >= n) break;
  }
  return out;
}

// src/components/help-article/help-styles.tsx
import * as React24 from "react";

// src/components/step-screenshot/help-picture.tsx
import * as React23 from "react";
import { jsx as jsx49, jsxs as jsxs37 } from "react/jsx-runtime";
var HELP_MARKER_SIZES = {
  base: { badge: 22, gap: 6, ring: 13 },
  panel: { badge: 18, gap: 4, ring: 10 }
};
var HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT = 1280;
var HELP_PICTURE_NUMBERS_ON = false;
var CHECK_AT = [
  [HELP_MARKER_SIZES.panel, 320],
  [HELP_MARKER_SIZES.panel, 348],
  [HELP_MARKER_SIZES.panel, 380],
  [HELP_MARKER_SIZES.base, 358],
  [HELP_MARKER_SIZES.base, 700],
  [HELP_MARKER_SIZES.base, 760],
  [HELP_MARKER_SIZES.base, 1e3],
  [HELP_MARKER_SIZES.base, 1400]
];
var BOX_CANDIDATES = [
  ["left", "start"],
  ["above", "start"],
  ["right", "start"],
  ["below", "start"],
  ["left", "end"],
  ["above", "end"],
  ["right", "end"],
  ["below", "end"]
];
var CIRCLE_CANDIDATES = [
  ["above", "center"],
  ["right", "center"],
  ["left", "center"],
  ["below", "center"],
  ["right", "start"],
  ["left", "start"],
  ["right", "end"],
  ["left", "end"]
];
function aspect(w, h) {
  const ok = (n) => typeof n === "number" && Number.isFinite(n) && n > 0;
  return ok(w) && ok(h) ? h / w : 0.625;
}
var clamp = (lo, v, hi) => Math.max(lo, Math.min(v, hi));
var overlapArea = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
function markerRect(m, W, H, z) {
  const x = m.left / 100 * W;
  const y = m.top / 100 * H;
  if (m.kind === "circle") return { x0: x - z.ring, y0: y - z.ring, x1: x + z.ring, y1: y + z.ring };
  return { x0: x, y0: y, x1: x + (m.width ?? 0) / 100 * W, y1: y + (m.height ?? 0) / 100 * H };
}
function along(m, axis, align, unit, S) {
  const start = axis === "x" ? m.left : m.top;
  const size = (axis === "x" ? m.width : m.height) ?? 0;
  const P3 = unit(start);
  if (m.kind === "circle") {
    if (align === "start") return `calc(${P3} - ${S})`;
    if (align === "end") return P3;
    return `calc(${P3} - ${S} / 2)`;
  }
  return align === "end" ? `calc(${unit(start + size)} - ${S})` : P3;
}
function badgeCss(m, [side, align]) {
  const S = "var(--rha-mk-s, " + HELP_MARKER_SIZES.base.badge + "px)";
  const GAP = "var(--rha-mk-gap, " + HELP_MARKER_SIZES.base.gap + "px)";
  const pad = m.kind === "circle" ? "var(--rha-ring-r, " + HELP_MARKER_SIZES.base.ring + "px)" : "0px";
  const pct2 = (v) => `${Math.round(v * 1e3) / 1e3}%`;
  const L = pct2(m.left);
  const T = pct2(m.top);
  const R = pct2(m.left + (m.width ?? 0));
  const B = pct2(m.top + (m.height ?? 0));
  const inside = (v) => `clamp(0px, ${v}, calc(100% - ${S}))`;
  const ax = inside(along(m, "x", align, pct2, S));
  const ay = inside(along(m, "y", align, pct2, S));
  if (side === "left") return { x: `max(0px, calc(${L} - ${pad} - ${GAP} - ${S}))`, y: ay };
  if (side === "above") return { x: ax, y: `max(0px, calc(${T} - ${pad} - ${GAP} - ${S}))` };
  if (side === "right") return { x: `min(calc(100% - ${S}), calc(${R} + ${pad} + ${GAP}))`, y: ay };
  return { x: ax, y: `min(calc(100% - ${S}), calc(${B} + ${pad} + ${GAP}))` };
}
function badgeRect(m, [side, align], W, H, z) {
  const s = z.badge;
  const pad = m.kind === "circle" ? z.ring : 0;
  const L = m.left / 100 * W;
  const T = m.top / 100 * H;
  const R = (m.left + (m.width ?? 0)) / 100 * W;
  const B = (m.top + (m.height ?? 0)) / 100 * H;
  const alongPx = (axis) => {
    const basis = axis === "x" ? W : H;
    const p = axis === "x" ? L : T;
    const end = axis === "x" ? R : B;
    const v = m.kind === "circle" ? align === "start" ? p - s : align === "end" ? p : p - s / 2 : align === "end" ? end - s : p;
    return clamp(0, v, basis - s);
  };
  let x;
  let y;
  if (side === "left") [x, y] = [Math.max(0, L - pad - z.gap - s), alongPx("y")];
  else if (side === "above") [x, y] = [alongPx("x"), Math.max(0, T - pad - z.gap - s)];
  else if (side === "right") [x, y] = [Math.min(W - s, R + pad + z.gap), alongPx("y")];
  else [x, y] = [alongPx("x"), Math.min(H - s, B + pad + z.gap)];
  return { x0: x, y0: y, x1: x + s, y1: y + s };
}
function placeBadges(markers, ar) {
  const placed = [];
  return markers.map((m) => {
    if (m.n === null) return null;
    const candidates = m.kind === "circle" ? CIRCLE_CANDIDATES : BOX_CANDIDATES;
    let best = candidates[0];
    let bestCover = Infinity;
    for (const c of candidates) {
      let cover = 0;
      for (const [z, W] of CHECK_AT) {
        const H = W * ar;
        const r = badgeRect(m, c, W, H, z);
        for (const o of markers) cover += overlapArea(r, markerRect(o, W, H, z));
        for (const p of placed) cover += overlapArea(r, badgeRect(p.m, p.c, W, H, z));
      }
      if (cover < bestCover) [best, bestCover] = [c, cover];
      if (cover === 0) break;
    }
    placed.push({ m, c: best });
    return best;
  });
}
function usableHelpPicture(image) {
  const d = image && typeof image === "object" ? image.desktop : null;
  if (!d || typeof d !== "object") return null;
  const src = safeHelpHref(d.src);
  if (!src) return null;
  return { src, w: d.w, h: d.h };
}
function dims(n) {
  return typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.round(n) : void 0;
}
function HelpPicture({
  image,
  phone = true,
  eager = false,
  numbers = false
}) {
  const desk = usableHelpPicture(image);
  if (!desk) return null;
  const phoneSrc = phone && image.phone && typeof image.phone === "object" ? safeHelpHref(image.phone.src) : null;
  const alt = typeof image.alt === "string" ? image.alt : "";
  const img = /* @__PURE__ */ jsx49(
    "img",
    {
      src: desk.src,
      alt,
      width: dims(desk.w),
      height: dims(desk.h),
      loading: eager ? "eager" : "lazy",
      decoding: "async"
    }
  );
  const markers = (Array.isArray(image.markers) ? image.markers.map(helpMarkerBox) : []).filter(
    (m) => m !== null
  );
  const numbered = numbers && markers.length >= 2;
  const places = numbered ? placeBadges(markers, aspect(desk.w, desk.h)) : [];
  return /* @__PURE__ */ jsxs37("span", { className: "rha-iw", "data-has-phone": phoneSrc ? "" : void 0, children: [
    phoneSrc ? /* @__PURE__ */ jsxs37("picture", { children: [
      /* @__PURE__ */ jsx49("source", { media: "(max-width: 639.98px)", srcSet: phoneSrc, width: dims(image.phone?.w), height: dims(image.phone?.h) }),
      img
    ] }) : img,
    markers.map((m, i) => {
      const tag = m.n !== null ? String(m.n) : void 0;
      const mark = m.kind === "circle" ? /* @__PURE__ */ jsx49("span", { className: "rha-ring", "aria-hidden": "true", "data-marker": tag, style: { left: `${m.left}%`, top: `${m.top}%` } }) : /* @__PURE__ */ jsx49(
        "span",
        {
          className: "rha-hl",
          "aria-hidden": "true",
          "data-marker": tag,
          style: { left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%` }
        }
      );
      const place = places[i];
      if (!numbered || m.n === null || !place) return /* @__PURE__ */ jsx49(React23.Fragment, { children: mark }, i);
      const at = badgeCss(m, place);
      return /* @__PURE__ */ jsxs37(React23.Fragment, { children: [
        mark,
        /* @__PURE__ */ jsx49(
          "span",
          {
            className: "rha-mk",
            "aria-hidden": "true",
            "data-side": place.join("-"),
            style: { "--rha-x": at.x, "--rha-y": at.y },
            children: m.n
          }
        )
      ] }, i);
    })
  ] });
}

// src/components/help-article/help-styles.tsx
import { jsx as jsx50 } from "react/jsx-runtime";
var BRAND = "var(--brand-primary, #3B5998)";
var ON_BRAND = "var(--brand-primary-foreground, #FFFFFF)";
var TEXT = "var(--foreground, #111827)";
var MUTED = "var(--secondary-text, var(--muted-foreground, #6B7280))";
var CARD = "var(--card-background, #FFFFFF)";
var BORDER = "var(--card-border, #E5E7EB)";
var SOFT = "var(--row-background, #F9FAFB)";
var HEAD = "var(--font-heading, Montserrat), system-ui, sans-serif";
var MARK = "var(--help-marker, #E4572E)";
var MARK_BG = "var(--help-marker-badge, #FFFFFF)";
var MARK_INK = "var(--help-marker-ink, #B3401C)";
var MK = HELP_MARKER_SIZES.base;
var MK_PANEL = HELP_MARKER_SIZES.panel;
var MK_S = `var(--rha-mk-s, ${MK.badge}px)`;
var RING_D = `calc(var(--rha-ring-r, ${MK.ring}px) * 2)`;
var RING = `outline:2px solid ${BRAND};outline-offset:2px`;
var TINT_BG = "background:var(--help-tint, #EEF4FB)";
var TINT_BORDER = "border-color:var(--help-tint-border, #CFE0F5)";
var HELP_ARTICLE_CSS = `
.rha-root{container:rha/inline-size;color:${TEXT};text-align:left}
.rha-root,.rha-root *,.rha-root *::before,.rha-root *::after,.rha-lb,.rha-lb *{box-sizing:border-box}
.rha-root svg,.rha-lb svg,.rha-ic{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.rha-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
.rha-root a:focus-visible,.rha-root button:focus-visible,.rha-root summary:focus-visible,.rha-root textarea:focus-visible,.rha-lb button:focus-visible{${RING}}
.rha-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:44px;padding:0 16px;border-radius:8px;border:1px solid ${BORDER};background:${CARD};color:${TEXT};font:inherit;font-size:15px;font-weight:600;line-height:1.2;cursor:pointer;text-decoration:none;text-align:center}
.rha-btn:hover{background:${SOFT}}
.rha-btn:disabled{opacity:.55;cursor:not-allowed}
.rha-btn--primary{background:${BRAND};border-color:${BRAND};color:${ON_BRAND}}
.rha-btn--primary:hover{background:${BRAND};opacity:.92}
.rha-btn svg{font-size:18px}
/* page */
.rha-page{font-size:17px;line-height:1.65}
.rha-crumb ol{display:flex;flex-wrap:wrap;gap:0 6px;align-items:center;margin:0 0 4px;padding:0;list-style:none;font-size:14px;color:${MUTED}}
.rha-crumb li{display:inline-flex;align-items:center;gap:6px}
.rha-crumb a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;color:${BRAND};text-decoration:none}
.rha-crumb a:hover{text-decoration:underline}
.rha-crumb svg{font-size:12px}
.rha-grid{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:36px;align-items:start}
.rha-body{max-width:720px;min-width:0}
.rha-title{font:700 30px/1.2 ${HEAD};margin:4px 0 8px;text-wrap:balance;color:${TEXT}}
.rha-meta{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;font-size:14px;color:${MUTED}}
.rha-meta .rha-plan{display:contents}
.rha-plan{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center}
.rha-pill{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;line-height:1.3;border-radius:999px;padding:4px 10px;${TINT_BG};color:${BRAND}}
.rha-pill svg{font-size:13px}
.rha-planline{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;margin:4px 0 0;font-size:15px;color:${TEXT}}
.rha-planline a{display:inline-flex;align-items:center;min-height:44px;color:${BRAND};font-weight:600;text-decoration:underline;text-underline-offset:2px}
.rha-qa{margin:20px 0;padding:16px 18px;border-radius:12px;border:1px solid;${TINT_BG};${TINT_BORDER}}
.rha-qa-h{font-weight:700;font-size:14px;line-height:1.2;margin:0 0 6px;color:${BRAND}}
.rha-qa p{margin:0}
.rha-path{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0 0;padding:0;list-style:none;font-size:14px;font-weight:600;color:${BRAND}}
.rha-path li{display:inline-flex;align-items:center;gap:6px}
.rha-path span{background:${CARD};border:1px solid;${TINT_BORDER};border-radius:6px;padding:2px 8px}
.rha-path svg{font-size:12px;color:${MUTED}}
.rha-h2{font:600 21px/1.3 ${HEAD};margin:30px 0 8px;color:${TEXT}}
.rha-body p{margin:0 0 12px}
.rha-body ul:not(.rha-related),.rha-body ol:not(.rha-steps):not(.rha-path){margin:0 0 12px;padding-left:22px}
.rha-body ul:not(.rha-related){list-style:disc}
.rha-body ol:not(.rha-steps):not(.rha-path){list-style:decimal}
.rha-body li{margin:4px 0}
.rha-body code{font-size:.9em;padding:1px 5px;border-radius:4px;background:${SOFT};border:1px solid ${BORDER}}
.rha-body a:not(.rha-btn){color:${BRAND}}
.rha-ui{font-weight:700}
.rha-callout{margin:0}
.rha-steps{list-style:none;margin:0;padding:0}
.rha-step{position:relative;padding-left:56px;margin:26px 0}
.rha-step-h{font:600 18px/1.35 ${HEAD};margin:7px 0 4px;color:${TEXT}}
.rha-stepnum{position:absolute;left:0;top:0;width:40px;height:40px;border-radius:999px;background:${BRAND};color:${ON_BRAND};font:700 18px/40px ${HEAD};text-align:center}
.rha-step p{margin:0 0 10px}
.rha-go{margin-top:10px}
.rha-shot{margin:0;position:relative}
.rha-standcap{position:absolute;top:14px;left:8px;margin:0;pointer-events:none}
.rha-shotbtn{position:relative;display:block;width:100%;padding:0;border:1px solid ${BORDER};border-radius:10px;overflow:hidden;background:${CARD};cursor:zoom-in;min-height:44px}
.rha-iw{position:relative;display:block;line-height:0}
.rha-iw img{display:block;width:100%;height:auto}
.rha-hl{position:absolute;box-sizing:border-box;border:3px solid ${MARK};border-radius:8px;box-shadow:0 0 0 4px rgba(228,87,46,.18);pointer-events:none}
.rha-ring{position:absolute;box-sizing:border-box;transform:translate(-50%,-50%);width:${RING_D};height:${RING_D};border:3px solid ${MARK};border-radius:999px;box-shadow:0 0 0 4px rgba(228,87,46,.18);pointer-events:none}
.rha-mk{position:absolute;box-sizing:border-box;left:var(--rha-x, 0px);top:var(--rha-y, 0px);width:${MK_S};height:${MK_S};border:1.5px solid ${MARK};border-radius:999px;background:${MARK_BG};color:${MARK_INK};font:600 12px/1 system-ui,sans-serif;line-height:calc(${MK_S} - 3px);text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.22);pointer-events:none}
.rha-zoomhint{position:absolute;right:10px;bottom:10px;display:inline-flex;gap:6px;align-items:center;background:rgba(17,24,39,.78);color:#FFFFFF;font:600 13px/1 system-ui,sans-serif;padding:8px 10px;border-radius:8px;pointer-events:none}
.rha-shot figcaption,.rha-figure figcaption{font-size:14px;color:${MUTED};margin-top:6px;line-height:1.45}
.rha-standin{display:inline-block;font-size:12px;font-weight:700;line-height:1.4;color:var(--help-standin-fg, #92400E);background:var(--help-standin-bg, #FEF3C7);border-radius:4px;padding:1px 6px}
.rha-iw[data-has-phone] .rha-mk,.rha-iw[data-has-phone] .rha-hl,.rha-iw[data-has-phone] .rha-ring{display:var(--rha-phone-markers, block)}
.rha-figure{margin:12px 0}
.rha-figure .rha-iw{border:1px solid ${BORDER};border-radius:10px;overflow:hidden;background:${CARD}}
.rha-video{display:flex;gap:14px;align-items:center;margin:28px 0 0;padding:16px 18px;border:1px dashed var(--neutral-400, #94A3B8);border-radius:12px;background:${SOFT}}
.rha-video>svg{font-size:40px;color:var(--neutral-400, #94A3B8)}
.rha-video b{display:block;font-size:16px}
.rha-video span{display:block;font-size:14px;color:${MUTED}}
.rha-video-ready{margin:28px 0 0}
.rha-video-ready video{display:block;width:100%;height:auto;border-radius:12px;background:#000000}
.rha-video-ready details{margin-top:8px}
.rha-video-ready summary,.rha-fold summary{cursor:pointer;min-height:44px;display:flex;align-items:center}
.rha-fold{border-top:1px solid ${BORDER}}
.rha-fold+.rha-fold{border-top:1px solid ${BORDER}}
.rha-fold:last-of-type{border-bottom:1px solid ${BORDER}}
.rha-fold summary{list-style:none;justify-content:space-between;gap:12px;min-height:56px;font:600 19px/1.3 ${HEAD}}
.rha-fold summary::-webkit-details-marker{display:none}
.rha-fold summary svg{font-size:20px;color:${MUTED};transition:transform .2s}
.rha-fold[open]>summary svg{transform:rotate(90deg)}
.rha-fold-in{padding:0 0 16px}
.rha-dl{margin:0}
.rha-dl dt{font-weight:700;margin-top:12px}
.rha-dl dd{margin:2px 0 0}
.rha-dl dd p{margin:0 0 6px}
.rha-fb{margin:30px 0 0;padding:18px;border-radius:12px;background:var(--help-soft, #F3F4F6)}
.rha-fb-h{font:600 18px/1.3 ${HEAD};margin:0 0 10px;color:${TEXT}}
.rha-related{margin:0;padding:0;list-style:none}
.rha-related li{margin:0}
.rha-related a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;border-top:1px solid ${BORDER};color:${BRAND};text-decoration:none;font-size:16px}
.rha-related a:hover{text-decoration:underline}
.rha-rail{position:sticky;top:16px;display:flex;flex-direction:column;gap:12px;font-size:14px}
.rha-toc{padding:14px 16px;background:${CARD};border:1px solid ${BORDER};border-radius:12px}
.rha-toc-h{margin:0;font-size:13px;font-weight:700;color:var(--neutral-700, #374151)}
.rha-toc ol{margin:6px 0 0;padding-left:20px;list-style:decimal}
.rha-toc li{margin:0}
.rha-toc a{display:flex;align-items:center;min-height:44px;color:var(--neutral-700, #374151);text-decoration:none;line-height:1.3}
.rha-toc a:hover{color:${BRAND};text-decoration:underline}
.rha-status{margin:0;font-size:14px;color:${MUTED};overflow-wrap:anywhere}
.rha-status:empty{display:none}
/* feedback (WasThisHelpful with onNote, and HelpArticle's) */
.rha-fbk-row{display:flex;gap:10px;flex-wrap:wrap}
.rha-fbk-row .rha-btn[aria-pressed="true"]{border-color:${BRAND};color:${BRAND}}
.rha-fbk-label{display:block;font-size:15px;font-weight:600;margin-top:12px}
.rha-fbk-text{display:block;width:100%;min-height:96px;margin:8px 0;padding:10px 12px;border:1px solid var(--card-border, #D1D5DB);border-radius:8px;font:inherit;font-size:16px;line-height:1.5;color:${TEXT};background:${CARD};resize:vertical}
.rha-fbk-status{margin:8px 0 0;font-size:15px}
.rha-fbk-status:empty{display:none}
.rha-fbk-status[data-tone="error"]{color:var(--error, #B91C1C)}
/* glossary term */
.rha-term-wrap{position:relative;display:inline}
.rha-term{position:relative;display:inline;padding:0;margin:0;border:0;background:none;font:inherit;color:inherit;cursor:help;text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px}
.rha-term::after{content:"";position:absolute;left:50%;top:50%;width:max(100%, 44px);height:44px;transform:translate(-50%,-50%)}
.rha-pop{position:absolute;left:0;top:calc(100% + 8px);z-index:var(--z-popover, 50);display:block;width:max-content;max-width:min(300px, calc(100vw - 32px));padding:12px 14px;border:1px solid ${BORDER};border-radius:10px;background:${CARD};color:${TEXT};box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));font-size:14px;line-height:1.5;font-weight:400;text-align:left;white-space:normal}
.rha-pop:focus{outline:none}
.rha-pop:focus-visible{${RING}}
.rha-pop b{display:block;margin-bottom:2px}
/* unavailable */
.rha-unavail{padding:20px;border:1px solid ${BORDER};border-radius:12px;background:${CARD};color:${TEXT}}
.rha-unavail p{margin:0 0 12px;font-size:16px}
.rha-unavail-row{display:flex;flex-wrap:wrap;gap:10px}
/* panel (inside the bubble, M3) */
.rha-panel{font-size:14px;line-height:1.5;padding:4px 16px 0;display:flex;flex-direction:column;min-height:100%}
.rha-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;background:${CARD}}
.rha-bar button,.rha-bar a{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 4px;border:0;background:none;color:${BRAND};font:inherit;font-weight:600;font-size:13px;cursor:pointer;text-decoration:none}
.rha-bar a:only-child{margin-left:auto}
.rha-bar svg{font-size:14px}
.rha-panel .rha-title{font-size:17px;line-height:1.3;margin:2px 0 6px}
.rha-panel .rha-qa{margin:10px 0;padding:10px 12px;font-size:14px}
.rha-panel .rha-h2{font-size:15px;margin:16px 0 6px}
.rha-panel .rha-body p{margin:0 0 8px}
.rha-panel .rha-step{padding-left:0;margin:0 0 14px}
.rha-panel .rha-stepnum{position:static;display:inline-block;width:auto;height:auto;margin-right:4px;background:none;color:inherit;font:inherit}
.rha-panel .rha-stepnum::after{content:"."}
.rha-panel .rha-step-h{font-family:inherit;font-weight:700;font-size:14px;line-height:1.4;margin:0}
.rha-panel .rha-shotbtn{border-radius:8px;margin-top:6px}
.rha-panel{--rha-mk-s:${MK_PANEL.badge}px;--rha-mk-gap:${MK_PANEL.gap}px;--rha-ring-r:${MK_PANEL.ring}px}
.rha-panel .rha-mk{font-size:11px}
.rha-panel .rha-hl,.rha-panel .rha-ring{border-width:2px}
.rha-panel .rha-zoomhint{display:none}
.rha-panel .rha-fold summary{font-size:15px;min-height:48px}
.rha-panel .rha-planline{font-size:14px}
.rha-fullart{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;margin:14px 0 12px;padding:10px 12px;border:1px solid ${BRAND};border-radius:10px;color:${BRAND};font-weight:600;text-decoration:none;text-align:center}
.rha-fullart:hover{${TINT_BG}}
.rha-still{position:sticky;bottom:0;margin:auto -16px 0;padding:10px 16px;background:${CARD};border-top:1px solid ${BORDER}}
.rha-still .rha-btn{width:100%}
/* lightbox (portalled to <body>) */
.rha-lb{position:fixed;inset:0;z-index:calc(var(--z-modal, 50) + 10);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 16px 16px;background:rgba(10,15,25,.86);color:#FFFFFF}
.rha-lb-in{position:relative;max-width:min(1400px, 100%);max-height:calc(100vh - 150px);overflow:auto;background:#FFFFFF;border-radius:8px}
.rha-lb-in .rha-iw img{display:block;max-width:100%;width:auto;height:auto}
.rha-lb-cap{max-width:900px;margin:12px 0 0;font-size:15px;line-height:1.45;text-align:center}
.rha-lb-x{position:absolute;top:8px;right:8px;display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border:0;border-radius:999px;background:#FFFFFF;color:#111827;font-size:22px;cursor:pointer}
/* narrow: the rail stacks, the page's step numbers sit above the step (M2 phone) */
@container rha (max-width: 900px){.rha-grid{grid-template-columns:minmax(0,1fr)}.rha-rail{position:static}.rha-toc{display:none}}
@container rha (max-width: 639.98px){
 .rha-page .rha-title{font-size:25px}
 .rha-page .rha-step{padding-left:0}
 .rha-page .rha-stepnum{position:static;display:block;margin-bottom:6px}
 .rha-crumb li[aria-current]{display:none}
}
/* the phone picture (<picture> media below) has its own layout, so the desktop markers are not laid on it */
@media (max-width: 639.98px){.rha-iw[data-has-phone]{--rha-phone-markers:none}}
/* R-105c: the full-screen view's numbers only on wide screens; narrower, the outlines and rings alone */
@media (max-width: ${HELP_FULLSCREEN_NUMBERS_MIN_VIEWPORT - 0.02}px){.rha-lb .rha-mk{display:none}}
@media (prefers-reduced-motion: reduce){.rha-root *,.rha-lb *{transition:none!important}}
`;
var HELP_VIDEO_PLAYER_CSS = `
.rha-vhead{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;margin:0 0 8px;font-size:15px;line-height:1.4;color:${TEXT}}
.rha-vhead b{font-weight:700}
.rha-vtime{font-variant-numeric:tabular-nums;color:${MUTED}}
.rha-vchaps{margin:10px 0 0}
.rha-vchaps-h{margin:0 0 6px;font-size:14px;font-weight:700;color:${MUTED}}
.rha-vchaps ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.rha-vchap{box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:44px;margin:0;padding:8px 12px;border:1px solid ${BORDER};border-radius:8px;background:${CARD};color:${TEXT};font:inherit;font-size:15px;line-height:1.35;text-align:left;text-decoration:none;cursor:pointer}
.rha-vchap:hover{background:${SOFT}}
.rha-vchap:focus-visible,.rha-video-ready video:focus-visible{${RING}}
.rha-vchap-t{flex:none;min-width:3.5em;font-variant-numeric:tabular-nums;font-weight:700;color:${BRAND}}
`;
var HelpStyleContext = React24.createContext(false);
function HelpStyles() {
  const inside = React24.useContext(HelpStyleContext);
  if (inside) return null;
  return /* @__PURE__ */ jsx50("style", { "data-rello-help-css": "", children: HELP_ARTICLE_CSS });
}
function HelpStyleScope({ children }) {
  return /* @__PURE__ */ jsx50(HelpStyleContext.Provider, { value: true, children });
}

// src/components/was-this-helpful/help-feedback.tsx
import { jsx as jsx51, jsxs as jsxs38 } from "react/jsx-runtime";
function onBody() {
  if (typeof document === "undefined") return false;
  const a = document.activeElement;
  return a === null || a === document.body || a === document.documentElement;
}
function focusInside(root) {
  if (!root || typeof document === "undefined") return false;
  const a = document.activeElement;
  return !!a && root.contains(a);
}
function HelpFeedback({ onFeedback, onNote, copy: copyIn, heading, className }) {
  const copy = resolveHelpCopy(WAS_THIS_HELPFUL_NOTE_DEFAULT_COPY, copyIn);
  const id = React25.useId();
  const [phase, setPhase] = React25.useState("idle");
  const [note, setNote] = React25.useState("");
  const [error, setError] = React25.useState("");
  const textRef = React25.useRef(null);
  const rootRef = React25.useRef(null);
  const statusRef = React25.useRef(null);
  const focusStatus = React25.useRef(false);
  const inFlight = React25.useRef(false);
  const noteEvent = React25.useRef(null);
  const mounted = React25.useRef(true);
  React25.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  React25.useEffect(() => {
    if (phase === "no") textRef.current?.focus();
    if (phase === "yes" || phase === "no-thanks" || phase === "sent") {
      const move = focusStatus.current;
      focusStatus.current = false;
      if (move && (onBody() || focusInside(rootRef.current))) statusRef.current?.focus();
    }
  }, [phase]);
  const answer = (helpful) => {
    if (phase !== "idle") return;
    try {
      onFeedback(helpful, { clientEventId: mintHelpClientEventId() });
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onFeedback threw", { helpful, err });
    }
    const next = helpful ? "yes" : onNote ? "no" : "no-thanks";
    if (next !== "no") focusStatus.current = focusInside(rootRef.current);
    setPhase(next);
  };
  const send = async () => {
    const text = note.trim().slice(0, HELP_NOTE_MAX_CHARS);
    if (!onNote || text === "" || inFlight.current) return;
    inFlight.current = true;
    const startedInside = focusInside(rootRef.current);
    setPhase("sending");
    setError("");
    if (!noteEvent.current || noteEvent.current.text !== text) noteEvent.current = { text, id: mintHelpClientEventId() };
    let result = null;
    try {
      result = await onNote(text, { clientEventId: noteEvent.current.id });
    } catch (err) {
      console.error("[rello-ui.was-this-helpful] onNote threw", { err });
    }
    inFlight.current = false;
    if (!mounted.current) return;
    if (result && result.ok === true) {
      focusStatus.current = focusInside(rootRef.current) || startedInside && onBody();
      setPhase("sent");
      return;
    }
    const said = result && result.ok === false && typeof result.error === "string" ? result.error.trim() : "";
    if (result && result.ok !== false) console.error("[rello-ui.was-this-helpful] onNote answered something unreadable", { result });
    setError(said || copy.sendFailed);
    setPhase("failed");
  };
  const status = phase === "yes" ? copy.thanksYes : phase === "no-thanks" ? copy.thanksNo : phase === "sending" ? copy.sending : phase === "sent" ? copy.thanksNote : phase === "failed" ? error : "";
  const showButtons = phase === "idle" || phase === "no" || phase === "sending" || phase === "failed";
  const showBox = phase === "no" || phase === "sending" || phase === "failed";
  const chosen = phase === "idle" ? null : phase === "yes" ? "yes" : "no";
  const boxId = `${id}-note`;
  return /* @__PURE__ */ jsxs38("div", { ref: rootRef, className, "data-help-feedback": "", children: [
    /* @__PURE__ */ jsx51(HelpStyles, {}),
    heading,
    showButtons ? /* @__PURE__ */ jsxs38("div", { className: "rha-fbk-row", children: [
      /* @__PURE__ */ jsx51(
        "button",
        {
          type: "button",
          className: "rha-btn",
          onClick: () => answer(true),
          disabled: phase !== "idle",
          "aria-pressed": chosen === "yes",
          children: copy.yes
        }
      ),
      /* @__PURE__ */ jsx51(
        "button",
        {
          type: "button",
          className: "rha-btn",
          onClick: () => answer(false),
          disabled: phase !== "idle",
          "aria-pressed": chosen === "no",
          "aria-expanded": onNote ? showBox : void 0,
          "aria-controls": onNote && showBox ? boxId : void 0,
          children: copy.no
        }
      )
    ] }) : null,
    showBox ? /* @__PURE__ */ jsxs38("div", { id: boxId, children: [
      /* @__PURE__ */ jsx51("label", { className: "rha-fbk-label", htmlFor: `${id}-text`, children: copy.noteLabel }),
      /* @__PURE__ */ jsx51(
        "textarea",
        {
          ref: textRef,
          id: `${id}-text`,
          className: "rha-fbk-text",
          value: note,
          maxLength: HELP_NOTE_MAX_CHARS,
          placeholder: copy.notePlaceholder || void 0,
          onChange: (e) => setNote(e.target.value),
          readOnly: phase === "sending"
        }
      ),
      /* @__PURE__ */ jsx51(
        "button",
        {
          type: "button",
          className: "rha-btn rha-btn--primary",
          onClick: () => void send(),
          disabled: phase === "sending" || note.trim() === "",
          children: phase === "failed" ? copy.retry : phase === "sending" ? copy.sending : copy.send
        }
      )
    ] }) : null,
    /* @__PURE__ */ jsx51("p", { ref: statusRef, tabIndex: -1, className: "rha-fbk-status", role: "status", "aria-live": "polite", "data-tone": phase === "failed" ? "error" : void 0, children: status })
  ] });
}

// src/components/was-this-helpful/WasThisHelpful.tsx
import { jsx as jsx52, jsxs as jsxs39 } from "react/jsx-runtime";
function ThumbsUpIcon({ className }) {
  return /* @__PURE__ */ jsxs39("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", strokeWidth: "1.5", className, children: [
    /* @__PURE__ */ jsx52(
      "path",
      {
        d: "M16.472 20H4.1a.6.6 0 0 1-.6-.6V9.6a.6.6 0 0 1 .6-.6h2.768a2 2 0 0 0 1.715-.971l2.71-4.517a1.631 1.631 0 0 1 2.961.974v3.014a.6.6 0 0 0 .6.6h3.404c1.263 0 2.164 1.222 1.771 2.402l-1.904 5.711c-.26.782-.985 1.308-1.803 1.308Z",
        stroke: "currentColor",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx52("path", { d: "M7 20V9", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function ThumbsDownIcon({ className }) {
  return /* @__PURE__ */ jsxs39("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", strokeWidth: "1.5", className, children: [
    /* @__PURE__ */ jsx52(
      "path",
      {
        d: "M7.528 4H19.9a.6.6 0 0 1 .6.6v9.8a.6.6 0 0 1-.6.6h-2.768a2 2 0 0 0-1.715.971l-2.71 4.517a1.631 1.631 0 0 1-2.961-.974v-3.014a.6.6 0 0 0-.6-.6H5.742c-1.263 0-2.164-1.222-1.771-2.402l1.904-5.711C6.135 6.005 6.86 5.479 7.678 5.479",
        stroke: "currentColor",
        strokeLinecap: "round"
      }
    ),
    /* @__PURE__ */ jsx52("path", { d: "M17 4v11", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function CheckIcon() {
  return /* @__PURE__ */ jsx52("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", children: /* @__PURE__ */ jsx52("path", { d: "M5 13l4 4L19 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function WasThisHelpful({ onNote, noteCopy, ...rest }) {
  if (typeof onNote === "function") {
    const { onFeedback, label = "Was this helpful?", variant: _variant, className, ...props } = rest;
    return /* @__PURE__ */ jsx52("div", { className: cn("rha-root", className), ...props, children: /* @__PURE__ */ jsx52(
      HelpFeedback,
      {
        onFeedback,
        onNote,
        copy: noteCopy,
        heading: /* @__PURE__ */ jsx52("p", { className: "rha-fbk-label", style: { marginTop: 0 }, children: label })
      }
    ) });
  }
  return /* @__PURE__ */ jsx52(LegacyWasThisHelpful, { ...rest });
}
function LegacyWasThisHelpful({
  onFeedback,
  label = "Was this helpful?",
  variant = "default",
  className,
  ...props
}) {
  const [state, setState] = React26.useState("idle");
  const timer = React26.useRef(null);
  React26.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const handleFeedback = (helpful) => {
    setState(helpful ? "selected-yes" : "selected-no");
    onFeedback(helpful);
    timer.current = setTimeout(() => setState("thanked"), 1200);
  };
  const isCompact = variant === "compact";
  if (state === "thanked") {
    return /* @__PURE__ */ jsxs39(
      "div",
      {
        className: cn(
          "flex items-center gap-1.5 text-[var(--success)]",
          variant === "inline" && "border-t border-[var(--card-border)] mt-4 pt-3",
          className
        ),
        ...props,
        children: [
          /* @__PURE__ */ jsx52(CheckIcon, {}),
          /* @__PURE__ */ jsx52("span", { className: "text-sm font-medium", children: "Thanks for your feedback!" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs39(
    "div",
    {
      className: cn(
        "flex items-center gap-2",
        variant === "inline" && "border-t border-[var(--card-border)] mt-4 pt-3",
        className
      ),
      ...props,
      children: [
        !isCompact && /* @__PURE__ */ jsx52("span", { className: "text-sm text-[var(--neutral-500)] mr-1", children: label }),
        /* @__PURE__ */ jsxs39(
          "button",
          {
            type: "button",
            onClick: () => handleFeedback(true),
            disabled: state !== "idle",
            className: cn(
              "inline-flex items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-all duration-200",
              isCompact ? "size-8" : "h-8 px-3",
              state === "idle" && "border-[var(--neutral-200)] bg-white text-[var(--neutral-700)] hover:bg-[var(--neutral-50)]",
              state === "selected-yes" && "bg-[var(--success-light)] border-[var(--success)] text-[var(--success)]",
              state === "selected-no" && "opacity-[0.35] border-[var(--neutral-200)] bg-white text-[var(--neutral-700)]"
            ),
            "aria-label": isCompact ? "Helpful" : void 0,
            children: [
              /* @__PURE__ */ jsx52(ThumbsUpIcon, {}),
              !isCompact && "Yes"
            ]
          }
        ),
        /* @__PURE__ */ jsxs39(
          "button",
          {
            type: "button",
            onClick: () => handleFeedback(false),
            disabled: state !== "idle",
            className: cn(
              "inline-flex items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-all duration-200",
              isCompact ? "size-8" : "h-8 px-3",
              state === "idle" && "border-[var(--neutral-200)] bg-white text-[var(--neutral-700)] hover:bg-[var(--neutral-50)]",
              state === "selected-no" && "bg-[var(--error-light)] border-[var(--error)] text-[var(--error)]",
              state === "selected-yes" && "opacity-[0.35] border-[var(--neutral-200)] bg-white text-[var(--neutral-700)]"
            ),
            "aria-label": isCompact ? "Not helpful" : void 0,
            children: [
              /* @__PURE__ */ jsx52(ThumbsDownIcon, {}),
              !isCompact && "No"
            ]
          }
        )
      ]
    }
  );
}

// src/components/tag-selector/TagSelector.tsx
import { useState as useState8, useRef as useRef6, useEffect as useEffect7 } from "react";
import { Plus, Search, Check as Check4 } from "iconoir-react";
import { jsx as jsx53, jsxs as jsxs40 } from "react/jsx-runtime";
function TagSelector({
  tags,
  selectedTagIds,
  onSelect,
  onCreate,
  isLoading = false,
  disabled = false,
  placeholder = "Add tag...",
  className,
  ...props
}) {
  const [isOpen, setIsOpen] = useState8(false);
  const [search, setSearch] = useState8("");
  const containerRef = useRef6(null);
  const inputRef = useRef6(null);
  useEffect7(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const filteredTags = tags.filter(
    (tag) => tag.name.toLowerCase().includes(search.toLowerCase()) || tag.slug.toLowerCase().includes(search.toLowerCase())
  );
  const groupedTags = filteredTags.reduce(
    (acc, tag) => {
      const category = tag.category || "CUSTOM";
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(tag);
      return acc;
    },
    {}
  );
  const exactMatch = tags.find(
    (t) => t.name.toLowerCase() === search.toLowerCase()
  );
  const handleSelect = (tagId) => {
    onSelect(tagId);
    setSearch("");
    inputRef.current?.focus();
  };
  const handleCreate = () => {
    if (onCreate && search.trim() && !exactMatch) {
      onCreate(search.trim());
      setSearch("");
      inputRef.current?.focus();
    }
  };
  return /* @__PURE__ */ jsxs40("div", { ref: containerRef, className: cn("relative", className), ...props, children: [
    /* @__PURE__ */ jsxs40(
      "button",
      {
        type: "button",
        onClick: () => {
          setIsOpen(!isOpen);
          setTimeout(() => inputRef.current?.focus(), 0);
        },
        disabled: disabled || isLoading,
        className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-dashed border-[var(--neutral-300)] text-[var(--neutral-600)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] hover:bg-[var(--brand-primary-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        children: [
          /* @__PURE__ */ jsx53(Plus, { width: 14, height: 14 }),
          placeholder
        ]
      }
    ),
    isOpen && /* @__PURE__ */ jsxs40("div", { className: "absolute z-50 mt-1 w-64 bg-white rounded-lg border border-[var(--neutral-200)] shadow-lg", children: [
      /* @__PURE__ */ jsx53("div", { className: "p-2 border-b border-[var(--neutral-100)]", children: /* @__PURE__ */ jsxs40("div", { className: "relative", children: [
        /* @__PURE__ */ jsx53(
          Search,
          {
            width: 14,
            height: 14,
            className: "absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--neutral-400)]"
          }
        ),
        /* @__PURE__ */ jsx53(
          "input",
          {
            ref: inputRef,
            type: "text",
            value: search,
            onChange: (e) => setSearch(e.target.value),
            placeholder: "Search or create tag...",
            className: "w-full pl-8 pr-3 py-1.5 text-sm border border-[var(--neutral-200)] rounded-md focus:outline-none focus:border-[var(--brand-primary)] focus:ring-1 focus:ring-[var(--brand-primary)]",
            onKeyDown: (e) => {
              if (e.key === "Enter" && search && !exactMatch && onCreate) {
                e.preventDefault();
                handleCreate();
              }
            }
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxs40("div", { className: "max-h-64 overflow-y-auto p-1", children: [
        Object.keys(groupedTags).length === 0 && !search && /* @__PURE__ */ jsx53("p", { className: "px-3 py-2 text-xs text-[var(--neutral-400)] text-center", children: "No tags available" }),
        Object.entries(groupedTags).map(([category, categoryTags]) => /* @__PURE__ */ jsxs40("div", { className: "mb-1", children: [
          /* @__PURE__ */ jsx53("div", { className: "px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--neutral-400)]", children: category }),
          categoryTags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id);
            return /* @__PURE__ */ jsxs40(
              "button",
              {
                type: "button",
                onClick: () => handleSelect(tag.id),
                disabled: isSelected,
                className: "w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[var(--neutral-50)] disabled:opacity-50 disabled:cursor-not-allowed",
                children: [
                  /* @__PURE__ */ jsx53(
                    Badge,
                    {
                      size: "xs",
                      className: "truncate max-w-[180px]",
                      style: tag.color ? {
                        backgroundColor: `${tag.color}15`,
                        color: tag.color
                      } : void 0,
                      children: tag.name
                    }
                  ),
                  isSelected && /* @__PURE__ */ jsx53(
                    Check4,
                    {
                      width: 14,
                      height: 14,
                      className: "text-[var(--success)]"
                    }
                  )
                ]
              },
              tag.id
            );
          })
        ] }, category)),
        search && !exactMatch && onCreate && /* @__PURE__ */ jsxs40(
          "button",
          {
            type: "button",
            onClick: handleCreate,
            className: "w-full flex items-center gap-2 px-2 py-2 text-sm text-[var(--brand-primary)] hover:bg-[var(--brand-primary-light)] rounded-md",
            children: [
              /* @__PURE__ */ jsx53(Plus, { width: 14, height: 14 }),
              'Create "',
              search,
              '"'
            ]
          }
        ),
        search && filteredTags.length === 0 && !onCreate && /* @__PURE__ */ jsx53("p", { className: "px-3 py-2 text-xs text-[var(--neutral-400)] text-center", children: "No matching tags" })
      ] })
    ] })
  ] });
}

// src/components/insight-card/InsightCard.tsx
import { useState as useState9 } from "react";
import { Check as Check5, Xmark as Xmark2, NavArrowDown as NavArrowDown3, NavArrowUp as NavArrowUp2 } from "iconoir-react";
import { jsx as jsx54, jsxs as jsxs41 } from "react/jsx-runtime";
function InsightCard({
  title,
  confidence,
  reasoning,
  keyFactors = [],
  onConfirm,
  onDismiss,
  defaultExpanded = false,
  className,
  ...props
}) {
  const [expanded, setExpanded] = useState9(defaultExpanded);
  const pct2 = Math.round(confidence * 100);
  const barColor = confidence >= 0.8 ? "var(--success, #10B981)" : confidence >= 0.6 ? "var(--warning, #F59E0B)" : "var(--neutral-400, #9CA3AF)";
  return /* @__PURE__ */ jsxs41(
    "div",
    {
      className: cn(
        "rounded-lg border border-[var(--neutral-100)] bg-[var(--neutral-50)] px-3 py-2",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsxs41("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx54("span", { className: "flex-1 text-sm font-medium text-[var(--neutral-800)] truncate", children: title }),
          /* @__PURE__ */ jsxs41("div", { className: "flex items-center gap-1.5 shrink-0", children: [
            /* @__PURE__ */ jsx54("div", { className: "w-20 h-1.5 rounded-full bg-[var(--neutral-200)] overflow-hidden", children: /* @__PURE__ */ jsx54(
              "div",
              {
                className: "h-full rounded-full transition-all",
                style: { width: `${pct2}%`, backgroundColor: barColor }
              }
            ) }),
            /* @__PURE__ */ jsx54("span", { className: "text-[10px] font-mono text-[var(--neutral-500)] w-8 text-right", children: confidence.toFixed(2) })
          ] }),
          onConfirm && /* @__PURE__ */ jsx54(
            "button",
            {
              type: "button",
              onClick: onConfirm,
              className: "p-1 rounded hover:bg-green-100 text-green-600 transition-colors",
              "aria-label": "Confirm insight",
              title: "Confirm",
              children: /* @__PURE__ */ jsx54(Check5, { width: 14, height: 14 })
            }
          ),
          onDismiss && /* @__PURE__ */ jsx54(
            "button",
            {
              type: "button",
              onClick: onDismiss,
              className: "p-1 rounded hover:bg-red-100 text-red-500 transition-colors",
              "aria-label": "Dismiss insight",
              title: "Dismiss",
              children: /* @__PURE__ */ jsx54(Xmark2, { width: 14, height: 14 })
            }
          ),
          (reasoning || keyFactors.length > 0) && /* @__PURE__ */ jsx54(
            "button",
            {
              type: "button",
              onClick: () => setExpanded(!expanded),
              className: "p-1 rounded hover:bg-[var(--neutral-200)] text-[var(--neutral-400)] transition-colors",
              "aria-label": expanded ? "Collapse details" : "Expand details",
              children: expanded ? /* @__PURE__ */ jsx54(NavArrowUp2, { width: 14, height: 14 }) : /* @__PURE__ */ jsx54(NavArrowDown3, { width: 14, height: 14 })
            }
          )
        ] }),
        expanded && (reasoning || keyFactors.length > 0) && /* @__PURE__ */ jsxs41("div", { className: "mt-2 pt-2 border-t border-[var(--neutral-200)]", children: [
          reasoning && /* @__PURE__ */ jsx54("p", { className: "text-xs text-[var(--neutral-600)] leading-relaxed", children: reasoning }),
          keyFactors.length > 0 && /* @__PURE__ */ jsx54("div", { className: "mt-1.5 flex flex-wrap gap-1", children: keyFactors.map((factor, i) => /* @__PURE__ */ jsx54(
            "span",
            {
              className: "inline-block px-1.5 py-0.5 text-[10px] bg-[var(--neutral-200)] text-[var(--neutral-600)] rounded",
              children: factor
            },
            i
          )) })
        ] })
      ]
    }
  );
}

// src/components/address-autocomplete/AddressAutocomplete.tsx
import { useState as useState10, useRef as useRef7, useEffect as useEffect8, useCallback as useCallback3 } from "react";

// src/components/address-autocomplete/slug.ts
function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}
function buildLocationTagSlug(address) {
  if (address.city && address.state) {
    return `location:${slugify(address.city)}-${address.state.toLowerCase()}`;
  }
  if (address.zip) {
    return `location:${address.zip}`;
  }
  return `location:${slugify(address.formattedAddress)}`;
}

// src/components/address-autocomplete/AddressAutocomplete.tsx
import { jsx as jsx55, jsxs as jsxs42 } from "react/jsx-runtime";
function getGoogle() {
  return window.google;
}
var scriptLoadPromise = null;
function loadGooglePlacesScript(apiKey) {
  if (typeof window !== "undefined" && getGoogle()?.maps?.places) {
    return Promise.resolve();
  }
  if (scriptLoadPromise) return scriptLoadPromise;
  scriptLoadPromise = new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      reject(new Error("document is not available"));
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error("Failed to load Google Places script"));
    };
    document.head.appendChild(script);
  });
  return scriptLoadPromise;
}
function extractComponent(components, type, useShortName = false) {
  const match = components.find(
    (c) => c.types.includes(type)
  );
  return match ? useShortName ? match.short_name : match.long_name : "";
}
function AddressAutocomplete({
  apiKey,
  onSelect,
  countryRestrictions = ["us"],
  label,
  error,
  hint,
  className,
  id,
  placeholder = "Start typing an address...",
  ...inputProps
}) {
  const [inputValue, setInputValue] = useState10("");
  const [predictions, setPredictions] = useState10([]);
  const [isOpen, setIsOpen] = useState10(false);
  const [activeIndex, setActiveIndex] = useState10(-1);
  const [isLoaded, setIsLoaded] = useState10(false);
  const containerRef = useRef7(null);
  const inputRef = useRef7(null);
  const autocompleteServiceRef = useRef7(null);
  const placesServiceRef = useRef7(null);
  const sessionTokenRef = useRef7(null);
  const debounceRef = useRef7(null);
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  useEffect8(() => {
    loadGooglePlacesScript(apiKey).then(() => {
      const g = getGoogle();
      autocompleteServiceRef.current = new g.maps.places.AutocompleteService();
      const attrDiv = document.createElement("div");
      placesServiceRef.current = new g.maps.places.PlacesService(attrDiv);
      sessionTokenRef.current = new g.maps.places.AutocompleteSessionToken();
      setIsLoaded(true);
    });
  }, [apiKey]);
  useEffect8(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const fetchPredictions = useCallback3(
    (value) => {
      if (!autocompleteServiceRef.current || !value.trim()) {
        setPredictions([]);
        return;
      }
      autocompleteServiceRef.current.getPlacePredictions(
        {
          input: value,
          componentRestrictions: countryRestrictions.length ? { country: countryRestrictions } : void 0,
          types: ["address"],
          sessionToken: sessionTokenRef.current ?? void 0
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (results, status) => {
          const g = getGoogle();
          if (status === g.maps.places.PlacesServiceStatus.OK && results) {
            setPredictions(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              results.map((r) => ({
                placeId: r.place_id,
                description: r.description,
                mainText: r.structured_formatting.main_text,
                secondaryText: r.structured_formatting.secondary_text
              }))
            );
            setIsOpen(true);
          } else {
            setPredictions([]);
          }
        }
      );
    },
    [countryRestrictions]
  );
  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    setActiveIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchPredictions(value), 300);
  };
  const handleSelectPrediction = useCallback3(
    (prediction) => {
      if (!placesServiceRef.current) return;
      placesServiceRef.current.getDetails(
        {
          placeId: prediction.placeId,
          fields: [
            "address_components",
            "formatted_address",
            "geometry",
            "place_id"
          ],
          sessionToken: sessionTokenRef.current ?? void 0
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (place, status) => {
          const g = getGoogle();
          if (status !== g.maps.places.PlacesServiceStatus.OK || !place?.address_components) {
            return;
          }
          const components = place.address_components;
          const streetNumber = extractComponent(components, "street_number");
          const route = extractComponent(components, "route");
          const city = extractComponent(components, "locality");
          const state = extractComponent(
            components,
            "administrative_area_level_1",
            true
          );
          const zip = extractComponent(components, "postal_code");
          const county = extractComponent(
            components,
            "administrative_area_level_2"
          );
          const country = extractComponent(components, "country", true);
          const structured = {
            street: [streetNumber, route].filter(Boolean).join(" "),
            city,
            state,
            zip,
            county: county || void 0,
            country,
            formattedAddress: place.formatted_address || prediction.description,
            placeId: prediction.placeId,
            lat: place.geometry?.location?.lat(),
            lng: place.geometry?.location?.lng()
          };
          const locationTag = buildLocationTagSlug(structured);
          setInputValue(structured.formattedAddress);
          setPredictions([]);
          setIsOpen(false);
          sessionTokenRef.current = new g.maps.places.AutocompleteSessionToken();
          onSelect(structured, locationTag);
        }
      );
    },
    [onSelect]
  );
  const handleKeyDown = (e) => {
    if (!isOpen || predictions.length === 0) return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex(
          (prev) => prev < predictions.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex(
          (prev) => prev > 0 ? prev - 1 : predictions.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < predictions.length) {
          handleSelectPrediction(predictions[activeIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setActiveIndex(-1);
        break;
    }
  };
  const inputElement = /* @__PURE__ */ jsxs42("div", { ref: containerRef, className: "relative", children: [
    /* @__PURE__ */ jsx55(
      "input",
      {
        ...inputProps,
        ref: inputRef,
        id: inputId,
        type: "text",
        role: "combobox",
        "aria-expanded": isOpen,
        "aria-autocomplete": "list",
        "aria-controls": "address-listbox",
        "aria-activedescendant": activeIndex >= 0 ? `address-option-${activeIndex}` : void 0,
        "aria-invalid": !!error,
        value: inputValue,
        onChange: handleInputChange,
        onKeyDown: handleKeyDown,
        onFocus: () => {
          if (predictions.length > 0) setIsOpen(true);
        },
        placeholder: isLoaded ? placeholder : "Loading...",
        disabled: !isLoaded || inputProps.disabled,
        className: cn(
          "h-9 w-full rounded-md border bg-white px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none",
          "border-[var(--neutral-200)] text-[var(--foreground)] placeholder:text-[var(--neutral-400)]",
          "focus-visible:border-[var(--brand-primary)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/20",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--neutral-50)]",
          error && "border-[var(--error)] focus-visible:border-[var(--error)] focus-visible:ring-[var(--error)]/20",
          className
        )
      }
    ),
    isOpen && predictions.length > 0 && /* @__PURE__ */ jsx55(
      "ul",
      {
        id: "address-listbox",
        role: "listbox",
        className: "absolute z-50 mt-1 w-full bg-white rounded-lg border border-[var(--neutral-200)] shadow-lg overflow-hidden",
        children: predictions.map((prediction, index) => /* @__PURE__ */ jsxs42(
          "li",
          {
            id: `address-option-${index}`,
            role: "option",
            "aria-selected": index === activeIndex,
            onClick: () => handleSelectPrediction(prediction),
            onMouseEnter: () => setActiveIndex(index),
            className: cn(
              "flex flex-col gap-0.5 px-3 py-2 cursor-pointer transition-colors",
              index === activeIndex ? "bg-[var(--brand-primary-light)]" : "hover:bg-[var(--neutral-50)]"
            ),
            children: [
              /* @__PURE__ */ jsx55("span", { className: "text-sm font-medium text-[var(--neutral-800)] truncate", children: prediction.mainText }),
              /* @__PURE__ */ jsx55("span", { className: "text-xs text-[var(--neutral-500)] truncate", children: prediction.secondaryText })
            ]
          },
          prediction.placeId
        ))
      }
    )
  ] });
  if (!label && !error && !hint) return inputElement;
  return /* @__PURE__ */ jsxs42("div", { className: "w-full", children: [
    label && /* @__PURE__ */ jsx55(
      "label",
      {
        htmlFor: inputId,
        className: "block text-sm font-medium text-[var(--neutral-700)] mb-1.5",
        children: label
      }
    ),
    inputElement,
    (error || hint) && /* @__PURE__ */ jsx55(
      "p",
      {
        className: cn(
          "mt-1.5 text-xs",
          error ? "text-[var(--error)]" : "text-[var(--neutral-500)]"
        ),
        children: error || hint
      }
    )
  ] });
}

// src/components/social-links-input/SocialLinksInput.tsx
import { Facebook, Instagram, Linkedin, Youtube } from "iconoir-react";
import { jsx as jsx56, jsxs as jsxs43 } from "react/jsx-runtime";
var PLATFORMS = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage", icon: Facebook },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourhandle", icon: Instagram },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/you", icon: Linkedin },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel", icon: Youtube }
];
function SocialLinksInput({
  value,
  onChange,
  label,
  hint,
  error,
  disabled,
  className
}) {
  function handleChange(platform, url) {
    onChange({ ...value, [platform]: url || null });
  }
  return /* @__PURE__ */ jsxs43("div", { className: cn("w-full space-y-3", className), children: [
    label && /* @__PURE__ */ jsx56("p", { className: "text-sm font-medium text-[var(--neutral-700,#374151)]", children: label }),
    /* @__PURE__ */ jsx56("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-2", children: PLATFORMS.map(({ key, label: platformLabel, placeholder, icon: Icon2 }) => /* @__PURE__ */ jsx56(
      Input,
      {
        type: "url",
        label: platformLabel,
        placeholder,
        value: value[key] ?? "",
        onChange: (e) => handleChange(key, e.target.value),
        leftIcon: /* @__PURE__ */ jsx56(Icon2, { className: "size-4" }),
        disabled
      },
      key
    )) }),
    (error || hint) && /* @__PURE__ */ jsx56("p", { className: cn("text-xs", error ? "text-[var(--error,#C9605D)]" : "text-[var(--neutral-500,#6B7280)]"), children: error || hint })
  ] });
}
SocialLinksInput.displayName = "SocialLinksInput";

// src/components/brand-color-picker/BrandColorPicker.tsx
import { jsx as jsx57, jsxs as jsxs44 } from "react/jsx-runtime";
var HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;
function ColorField({
  label,
  value,
  onChange,
  disabled
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  function handleTextChange(e) {
    let hex2 = e.target.value;
    if (hex2 && !hex2.startsWith("#")) {
      hex2 = `#${hex2}`;
    }
    onChange(hex2);
  }
  return /* @__PURE__ */ jsxs44("div", { className: "space-y-1.5", children: [
    /* @__PURE__ */ jsx57("label", { htmlFor: id, className: "block text-sm font-medium text-[var(--neutral-700,#374151)]", children: label }),
    /* @__PURE__ */ jsxs44("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx57(
        "input",
        {
          type: "color",
          value: value || "#000000",
          onChange: (e) => onChange(e.target.value),
          disabled,
          className: cn(
            "h-9 w-12 cursor-pointer rounded-md border border-[var(--neutral-200,#E5E7EB)] bg-white p-0.5",
            "disabled:cursor-not-allowed disabled:opacity-50"
          ),
          "aria-label": `${label} color picker`
        }
      ),
      /* @__PURE__ */ jsx57(
        "input",
        {
          id,
          type: "text",
          value: value ?? "",
          onChange: handleTextChange,
          disabled,
          maxLength: 7,
          placeholder: "#000000",
          "aria-invalid": !!value && !HEX_PATTERN.test(value),
          className: cn(
            "h-9 w-full rounded-md border bg-white px-3 py-1 text-sm font-mono shadow-xs transition-[color,box-shadow] outline-none",
            "border-[var(--neutral-200,#E5E7EB)] text-[var(--foreground,#111827)] placeholder:text-[var(--neutral-400,#9CA3AF)]",
            "focus-visible:border-[var(--brand-primary,#3B5998)] focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)]/20",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--neutral-50,#F9FAFB)]",
            value && !HEX_PATTERN.test(value) && "border-[var(--error,#C9605D)]"
          )
        }
      ),
      value && HEX_PATTERN.test(value) && /* @__PURE__ */ jsx57(
        "div",
        {
          className: "h-9 w-9 shrink-0 rounded-md border border-[var(--neutral-200,#E5E7EB)]",
          style: { backgroundColor: value },
          "aria-hidden": "true"
        }
      )
    ] })
  ] });
}
function BrandColorPicker({
  value,
  onChange,
  label,
  hint,
  error,
  disabled,
  className
}) {
  function handleChange(key, hex2) {
    onChange({ ...value, [key]: hex2 || null });
  }
  return /* @__PURE__ */ jsxs44("div", { className: cn("w-full space-y-3", className), children: [
    label && /* @__PURE__ */ jsx57("p", { className: "text-sm font-medium text-[var(--neutral-700,#374151)]", children: label }),
    /* @__PURE__ */ jsxs44("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsx57(
        ColorField,
        {
          label: "Primary",
          value: value.primary ?? "",
          onChange: (hex2) => handleChange("primary", hex2),
          disabled
        }
      ),
      /* @__PURE__ */ jsx57(
        ColorField,
        {
          label: "Accent",
          value: value.accent ?? "",
          onChange: (hex2) => handleChange("accent", hex2),
          disabled
        }
      )
    ] }),
    (error || hint) && /* @__PURE__ */ jsx57("p", { className: cn("text-xs", error ? "text-[var(--error,#C9605D)]" : "text-[var(--neutral-500,#6B7280)]"), children: error || hint })
  ] });
}
BrandColorPicker.displayName = "BrandColorPicker";

// src/components/lead-team/TeamMemberCard.tsx
import { Phone as Phone2, Mail as Mail2 } from "iconoir-react";

// src/components/lead-team/catalog.ts
var DEFAULT_TEAM_COPY = {
  LOAN_OFFICER: {
    title: "{firstName}, your loan officer",
    shortTitle: "Your loan officer",
    bio: "{firstName} specializes in helping people just like you get mortgage-ready. When it\u2019s time to pull the trigger on pre-approval, {firstName} will make the process painless."
  },
  REAL_ESTATE_AGENT: {
    title: "{firstName}, your amazing real estate agent",
    shortTitle: "Your real estate agent",
    bio: "{firstName} will be with you from day one \u2014 helping you explore neighborhoods, understand the market, and find the perfect home when you\u2019re ready."
  },
  MANAGING_BROKER: {
    title: "{firstName}, your managing broker",
    shortTitle: "Your managing broker",
    bio: "{firstName} oversees your team and is here to make sure your home-buying experience runs smoothly from start to finish."
  },
  SMART_ASSISTANT: {
    title: "Milo, your smart assistant",
    shortTitle: "Smart assistant",
    bio: "He\u2019s small, blue, and weirdly passionate about helping you get into a home. Milo never sleeps, never forgets, and somehow makes budgeting feel less painful. We\u2019d promote him but he\u2019s already running the place."
  }
};
function getTeamCopy(role, override) {
  const def = DEFAULT_TEAM_COPY[role];
  const o = override?.[role];
  if (!o) return def;
  return {
    title: o.title ?? def.title,
    shortTitle: o.shortTitle ?? def.shortTitle,
    bio: o.bio ?? def.bio
  };
}
function formatCopy(template, firstName, lastName) {
  return template.replace(/\{firstName\}/g, firstName).replace(/\{lastName\}/g, lastName);
}

// src/components/lead-team/TeamMemberCard.tsx
import { jsx as jsx58, jsxs as jsxs45 } from "react/jsx-runtime";
function TeamMemberCard({
  member,
  copyOverride,
  variant = "full",
  className,
  ...props
}) {
  const copy = getTeamCopy(member.role, copyOverride);
  const fullName = `${member.firstName} ${member.lastName}`.trim();
  const initials = (member.avatarInitials ?? `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`).toUpperCase();
  const title = formatCopy(copy.title, member.firstName, member.lastName);
  const shortTitle = copy.shortTitle;
  const bio = member.bio || formatCopy(copy.bio, member.firstName, member.lastName);
  if (variant === "header") {
    return /* @__PURE__ */ jsxs45("div", { className: cn("flex items-center gap-3", className), ...props, children: [
      /* @__PURE__ */ jsxs45(Avatar, { size: "sm", children: [
        member.photoUrl ? /* @__PURE__ */ jsx58(AvatarImage, { src: member.photoUrl, alt: fullName }) : null,
        /* @__PURE__ */ jsx58(AvatarFallback, { children: initials })
      ] }),
      /* @__PURE__ */ jsxs45("div", { className: "flex-1 min-w-0", children: [
        /* @__PURE__ */ jsx58("p", { className: "font-semibold text-sm text-[var(--neutral-900)] truncate", children: fullName }),
        member.brokerageLogoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          /* @__PURE__ */ jsx58(
            "img",
            {
              src: member.brokerageLogoUrl,
              alt: member.brokerage ?? "Brokerage",
              className: "h-4 mt-0.5 max-w-[120px] object-contain object-left"
            }
          )
        ) : member.brokerage ? /* @__PURE__ */ jsx58("p", { className: "text-[var(--neutral-500)] text-xs truncate", children: member.brokerage }) : /* @__PURE__ */ jsx58("p", { className: "text-[var(--neutral-500)] text-xs truncate", children: shortTitle })
      ] })
    ] });
  }
  if (variant === "compact") {
    return /* @__PURE__ */ jsxs45(
      "div",
      {
        className: cn(
          "flex items-start gap-3 p-3 rounded-lg bg-[var(--neutral-50)]",
          className
        ),
        ...props,
        children: [
          /* @__PURE__ */ jsxs45(Avatar, { size: "md", children: [
            member.photoUrl ? /* @__PURE__ */ jsx58(AvatarImage, { src: member.photoUrl, alt: fullName }) : null,
            /* @__PURE__ */ jsx58(AvatarFallback, { children: initials })
          ] }),
          /* @__PURE__ */ jsxs45("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx58("p", { className: "font-semibold text-[var(--neutral-900)]", children: fullName }),
            /* @__PURE__ */ jsx58("p", { className: "text-xs text-[var(--neutral-500)]", children: shortTitle }),
            member.brokerage ? /* @__PURE__ */ jsx58("p", { className: "text-xs text-[var(--neutral-400)]", children: member.brokerage }) : null,
            member.showContactRow ? /* @__PURE__ */ jsx58(ContactRow, { phone: member.phone, email: member.email, className: "mt-2" }) : null
          ] })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs45("div", { className: cn("flex items-start gap-4", className), ...props, children: [
    /* @__PURE__ */ jsxs45(Avatar, { size: "lg", children: [
      member.photoUrl ? /* @__PURE__ */ jsx58(AvatarImage, { src: member.photoUrl, alt: fullName }) : null,
      /* @__PURE__ */ jsx58(AvatarFallback, { children: initials })
    ] }),
    /* @__PURE__ */ jsxs45("div", { className: "space-y-1 flex-1 min-w-0", children: [
      /* @__PURE__ */ jsx58("p", { className: "font-semibold text-[var(--neutral-900)]", children: title }),
      /* @__PURE__ */ jsx58("p", { className: "text-sm text-[var(--neutral-600)] leading-relaxed", children: bio }),
      member.brokerageLogoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx58(
          "img",
          {
            src: member.brokerageLogoUrl,
            alt: member.brokerage ?? "Brokerage",
            className: "h-5 mt-1 max-w-[120px] object-contain object-left"
          }
        )
      ) : member.brokerage ? /* @__PURE__ */ jsx58("p", { className: "text-xs text-[var(--neutral-500)]", children: member.brokerage }) : null,
      member.showContactRow ? /* @__PURE__ */ jsx58(ContactRow, { phone: member.phone, email: member.email, className: "pt-1" }) : null
    ] })
  ] });
}
function ContactRow({
  phone,
  email,
  className
}) {
  if (!phone && !email) return null;
  return /* @__PURE__ */ jsxs45("div", { className: cn("flex flex-wrap gap-4", className), children: [
    phone ? /* @__PURE__ */ jsxs45(
      "a",
      {
        href: `tel:${phone}`,
        className: "inline-flex items-center gap-1.5 text-sm text-[var(--neutral-600)] hover:text-[var(--brand-primary)]",
        children: [
          /* @__PURE__ */ jsx58(Phone2, { width: 16, height: 16 }),
          phone
        ]
      }
    ) : null,
    email ? /* @__PURE__ */ jsxs45(
      "a",
      {
        href: `mailto:${email}`,
        className: "inline-flex items-center gap-1.5 text-sm text-[var(--neutral-600)] hover:text-[var(--brand-primary)]",
        children: [
          /* @__PURE__ */ jsx58(Mail2, { width: 16, height: 16 }),
          email
        ]
      }
    ) : null
  ] });
}

// src/components/lead-team/TeamRoster.tsx
import { jsx as jsx59, jsxs as jsxs46 } from "react/jsx-runtime";
function TeamRoster({
  roster,
  copyOverride,
  variant = "full",
  heading = "Your home buying team",
  className,
  ...props
}) {
  if (roster.length === 0) return null;
  const gap = variant === "header" ? "gap-3" : "gap-5";
  const dividers = variant === "full";
  return /* @__PURE__ */ jsxs46("div", { className: cn("flex flex-col", gap, className), ...props, children: [
    heading ? /* @__PURE__ */ jsx59("h2", { className: "font-semibold text-[var(--neutral-900)]", children: heading }) : null,
    /* @__PURE__ */ jsx59("div", { className: cn("flex flex-col", gap), children: roster.map((member, i) => /* @__PURE__ */ jsx59(
      "div",
      {
        className: cn(
          dividers && i < roster.length - 1 ? "pb-5 border-b border-[var(--neutral-100)]" : null
        ),
        children: /* @__PURE__ */ jsx59(
          TeamMemberCard,
          {
            member,
            copyOverride,
            variant
          }
        )
      },
      `${member.role}-${member.email ?? i}`
    )) })
  ] });
}

// src/components/dial-button/DialButton.tsx
import * as React27 from "react";
import { jsx as jsx60 } from "react/jsx-runtime";
var DialButton = React27.forwardRef(
  function DialButton2({
    leadId,
    phoneNumber,
    phoneId = "primary",
    onDial,
    entitled,
    fallbackHref,
    onContactInitiated,
    children,
    ariaLabel,
    disabled,
    className
  }, ref) {
    const href = fallbackHref ?? `tel:${phoneNumber}`;
    const handleClick = (e) => {
      if (disabled) {
        e.preventDefault();
        return;
      }
      if (onDial && entitled === true) {
        e.preventDefault();
        try {
          const result = onDial(leadId, { phoneId, number: phoneNumber });
          if (result && typeof result.catch === "function") {
            result.catch((err) => {
              console.error("[DialButton] onDial rejected", {
                leadId,
                phoneId,
                error: err instanceof Error ? err.message : String(err)
              });
            });
          }
          onContactInitiated?.("softphone");
        } catch (err) {
          console.error("[DialButton] onDial threw synchronously", {
            leadId,
            phoneId,
            error: err instanceof Error ? err.message : String(err)
          });
        }
        return;
      }
      onContactInitiated?.("tel");
    };
    return /* @__PURE__ */ jsx60(
      "a",
      {
        ref,
        href,
        onClick: handleClick,
        "aria-label": ariaLabel ?? `Call ${phoneNumber}`,
        "aria-disabled": disabled || void 0,
        className,
        children: /* @__PURE__ */ jsx60(Button, { variant: "primary", disabled, children: children ?? "Call" })
      }
    );
  }
);

// src/components/error-banner/ErrorBanner.tsx
import { WarningCircle } from "iconoir-react";
import { jsx as jsx61, jsxs as jsxs47 } from "react/jsx-runtime";
function ErrorBanner({
  message,
  headline = "Couldn't load this content",
  onRetry,
  reason,
  retryLabel = "Retry",
  className,
  ...props
}) {
  const isRetryMode = typeof onRetry === "function";
  const bodyText = isRetryMode ? message : reason ?? message;
  return /* @__PURE__ */ jsxs47(
    "div",
    {
      role: "alert",
      className: cn(
        "rounded-lg border p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3",
        className
      ),
      style: {
        borderColor: "var(--error, #dc2626)",
        backgroundColor: "color-mix(in srgb, var(--error, #dc2626) 8%, transparent)"
      },
      ...props,
      children: [
        /* @__PURE__ */ jsxs47("div", { className: "flex items-start gap-2 flex-1", children: [
          /* @__PURE__ */ jsx61(
            WarningCircle,
            {
              width: 18,
              height: 18,
              style: { color: "var(--error, #dc2626)", flexShrink: 0, marginTop: 2 }
            }
          ),
          /* @__PURE__ */ jsxs47("div", { children: [
            /* @__PURE__ */ jsx61("p", { className: "text-sm font-medium", style: { color: "var(--error, #dc2626)" }, children: headline }),
            bodyText && /* @__PURE__ */ jsx61("p", { className: "text-xs mt-1", style: { color: "var(--neutral-700, #374151)" }, children: bodyText })
          ] })
        ] }),
        isRetryMode && /* @__PURE__ */ jsx61(
          Button,
          {
            variant: "secondary",
            size: "sm",
            onClick: onRetry,
            "aria-label": `${retryLabel} loading`,
            children: retryLabel
          }
        )
      ]
    }
  );
}

// src/components/multi-feedback-widget/MultiFeedbackWidget.tsx
import * as React28 from "react";
import { jsx as jsx62, jsxs as jsxs48 } from "react/jsx-runtime";
function CheckIcon2() {
  return /* @__PURE__ */ jsx62("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", strokeWidth: "2", children: /* @__PURE__ */ jsx62("path", { d: "M5 13l4 4L19 7", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
function MultiFeedbackWidget({
  prompt,
  options,
  onSelect,
  variant = "default",
  disabled = false,
  thanksLabel = "Thanks for your feedback!",
  className,
  ...props
}) {
  const [state, setState] = React28.useState({ kind: "idle" });
  const [correctionText, setCorrectionText] = React28.useState("");
  const handleOptionClick = React28.useCallback(
    (option) => {
      if (disabled) return;
      if (option.requiresCorrectionText) {
        setState({ kind: "awaiting-correction", option });
        setCorrectionText("");
        return;
      }
      onSelect(option.key);
      setState({ kind: "submitted", key: option.key });
    },
    [disabled, onSelect]
  );
  const handleCancel = React28.useCallback(() => {
    setState({ kind: "idle" });
    setCorrectionText("");
  }, []);
  const handleSubmit = React28.useCallback(() => {
    if (state.kind !== "awaiting-correction") return;
    onSelect(state.option.key, correctionText);
    setState({ kind: "submitted", key: state.option.key });
  }, [state, correctionText, onSelect]);
  const isCompact = variant === "compact";
  const containerClass = cn(
    "flex flex-col gap-3",
    variant === "inline" && "border-t mt-4 pt-3",
    className
  );
  const containerStyle = variant === "inline" ? { borderColor: "var(--card-border, #e5e7eb)" } : void 0;
  if (state.kind === "submitted") {
    return /* @__PURE__ */ jsxs48(
      "div",
      {
        className: cn("flex items-center gap-1.5", className),
        style: { color: "var(--success, #10b981)" },
        ...props,
        children: [
          /* @__PURE__ */ jsx62(CheckIcon2, {}),
          /* @__PURE__ */ jsx62("span", { className: "text-sm font-medium", children: thanksLabel })
        ]
      }
    );
  }
  if (state.kind === "awaiting-correction") {
    return /* @__PURE__ */ jsxs48("div", { className: containerClass, style: containerStyle, ...props, children: [
      prompt && !isCompact && /* @__PURE__ */ jsx62("p", { className: "text-sm", style: { color: "var(--neutral-600, #4b5563)" }, children: prompt }),
      /* @__PURE__ */ jsxs48("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsx62(
          "p",
          {
            className: "text-xs font-medium",
            style: { color: "var(--neutral-700, #374151)" },
            children: state.option.label
          }
        ),
        /* @__PURE__ */ jsx62(
          Textarea,
          {
            value: correctionText,
            onChange: (e) => setCorrectionText(e.target.value),
            placeholder: "Tell us more (optional)",
            "aria-label": "Correction text"
          }
        ),
        /* @__PURE__ */ jsxs48("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx62(Button, { variant: "secondary", size: "sm", onClick: handleCancel, children: "Cancel" }),
          /* @__PURE__ */ jsx62(Button, { variant: "primary", size: "sm", onClick: handleSubmit, children: "Submit" })
        ] })
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxs48("div", { className: containerClass, style: containerStyle, ...props, children: [
    prompt && !isCompact && /* @__PURE__ */ jsx62("p", { className: "text-sm", style: { color: "var(--neutral-600, #4b5563)" }, children: prompt }),
    /* @__PURE__ */ jsx62(
      "div",
      {
        className: cn(
          "flex flex-wrap gap-2",
          variant === "inline" && "items-center"
        ),
        role: "group",
        "aria-label": prompt ?? "Feedback options",
        children: options.map((option) => /* @__PURE__ */ jsx62(
          Button,
          {
            variant: "outline",
            size: isCompact ? "sm" : "md",
            disabled,
            onClick: () => handleOptionClick(option),
            leftIcon: option.icon,
            children: option.label
          },
          option.key
        ))
      }
    )
  ] });
}

// src/components/session-retry-banner/SessionRetryBanner.tsx
import { WarningCircle as WarningCircle2 } from "iconoir-react";
import { jsx as jsx63, jsxs as jsxs49 } from "react/jsx-runtime";
function SessionRetryBanner({
  message,
  headline = "Couldn't load this section",
  onRetry,
  visible = true,
  retryLabel = "Retry",
  className,
  ...props
}) {
  if (visible === false) return null;
  return /* @__PURE__ */ jsxs49(
    "div",
    {
      role: "alert",
      className: cn(
        "rounded-lg border p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3",
        className
      ),
      style: {
        borderColor: "var(--error, #dc2626)",
        backgroundColor: "color-mix(in srgb, var(--error, #dc2626) 8%, transparent)"
      },
      ...props,
      children: [
        /* @__PURE__ */ jsxs49("div", { className: "flex items-start gap-2 flex-1", children: [
          /* @__PURE__ */ jsx63(
            WarningCircle2,
            {
              width: 18,
              height: 18,
              style: { color: "var(--error, #dc2626)", flexShrink: 0, marginTop: 2 }
            }
          ),
          /* @__PURE__ */ jsxs49("div", { children: [
            /* @__PURE__ */ jsx63("p", { className: "text-sm font-medium", style: { color: "var(--error, #dc2626)" }, children: headline }),
            /* @__PURE__ */ jsx63("p", { className: "text-xs mt-1", style: { color: "var(--neutral-700, #374151)" }, children: message })
          ] })
        ] }),
        /* @__PURE__ */ jsx63(
          Button,
          {
            variant: "secondary",
            size: "sm",
            onClick: onRetry,
            "aria-label": `${retryLabel} loading`,
            children: retryLabel
          }
        )
      ]
    }
  );
}

// src/components/voice-corpus-input/VoiceCorpusInput.tsx
import * as React29 from "react";
import { Trash, Upload } from "iconoir-react";
import { Fragment as Fragment6, jsx as jsx64, jsxs as jsxs50 } from "react/jsx-runtime";
function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
function VoiceCorpusInput({
  samples,
  onAdd,
  onRemove,
  minSamples = 1,
  maxSamples = 10,
  acceptFileUpload = true,
  acceptedFileTypes = [".txt", ".docx"],
  placeholder = "Paste a writing sample (a recent email, blog post, social caption\u2026)",
  minWordsPerSample = 25,
  className,
  ...props
}) {
  const [draft, setDraft] = React29.useState("");
  const [uploadError, setUploadError] = React29.useState(null);
  const fileInputRef = React29.useRef(null);
  const draftWordCount = React29.useMemo(() => countWords(draft), [draft]);
  const meetsMinimum = draftWordCount >= minWordsPerSample;
  const atMax = samples.length >= maxSamples;
  const handleAdd = React29.useCallback(() => {
    if (!meetsMinimum || atMax) return;
    onAdd(draft.trim());
    setDraft("");
  }, [meetsMinimum, atMax, onAdd, draft]);
  const handleFileButtonClick = React29.useCallback(() => {
    setUploadError(null);
    fileInputRef.current?.click();
  }, []);
  const handleFileChange = React29.useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const lower = file.name.toLowerCase();
      const isTxt = lower.endsWith(".txt");
      const isDocx = lower.endsWith(".docx");
      if (file.size === 0) {
        setUploadError("Empty file \u2014 paste your sample directly or pick another file.");
        e.target.value = "";
        return;
      }
      if (isDocx) {
        setUploadError(".docx isn't supported yet \u2014 paste the text directly or upload a .txt file.");
        e.target.value = "";
        return;
      }
      if (!isTxt) {
        setUploadError("Use a .txt file or paste the text directly.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === "string" ? reader.result : "";
        if (!text.trim()) {
          setUploadError("File appears to be empty.");
          return;
        }
        if (samples.length >= maxSamples) {
          setUploadError(`Already at the maximum of ${maxSamples} samples.`);
          return;
        }
        onAdd(text.trim());
        setUploadError(null);
      };
      reader.onerror = () => {
        setUploadError("Couldn't read the file. Try pasting the text directly.");
      };
      reader.readAsText(file);
      e.target.value = "";
    },
    [onAdd, samples.length, maxSamples]
  );
  const helperText = atMax ? `Maximum of ${maxSamples} samples reached.` : !meetsMinimum && draft.length > 0 ? `${draftWordCount} / ${minWordsPerSample} words minimum` : `${draftWordCount} word${draftWordCount === 1 ? "" : "s"}`;
  return /* @__PURE__ */ jsxs50("div", { className: cn("flex flex-col gap-4", className), ...props, children: [
    samples.length > 0 && /* @__PURE__ */ jsx64("ul", { className: "flex flex-col gap-2", "aria-label": "Writing samples", children: samples.map((sample) => /* @__PURE__ */ jsxs50(
      "li",
      {
        className: "flex items-start gap-3 rounded-md border p-3",
        style: {
          borderColor: "var(--card-border, #e5e7eb)",
          backgroundColor: "var(--card-background, #ffffff)"
        },
        children: [
          /* @__PURE__ */ jsxs50("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx64(
              "p",
              {
                className: "text-sm whitespace-pre-wrap break-words",
                style: { color: "var(--foreground, #111827)" },
                children: sample.content
              }
            ),
            /* @__PURE__ */ jsx64("div", { className: "mt-2", children: /* @__PURE__ */ jsxs50(Badge, { variant: "default", size: "sm", children: [
              sample.wordCount,
              " word",
              sample.wordCount === 1 ? "" : "s"
            ] }) })
          ] }),
          /* @__PURE__ */ jsx64(
            Button,
            {
              variant: "ghost",
              size: "icon-sm",
              onClick: () => onRemove(sample.id),
              "aria-label": "Remove sample",
              children: /* @__PURE__ */ jsx64(Trash, { width: 16, height: 16 })
            }
          )
        ]
      },
      sample.id
    )) }),
    samples.length < minSamples && /* @__PURE__ */ jsxs50(
      "p",
      {
        className: "text-xs",
        style: { color: "var(--neutral-500, #6b7280)" },
        "aria-live": "polite",
        children: [
          "Add at least ",
          minSamples,
          " sample",
          minSamples === 1 ? "" : "s",
          " (",
          samples.length,
          " of ",
          minSamples,
          ")."
        ]
      }
    ),
    !atMax && /* @__PURE__ */ jsxs50("div", { className: "flex flex-col gap-2", children: [
      /* @__PURE__ */ jsx64(
        Textarea,
        {
          value: draft,
          onChange: (e) => setDraft(e.target.value),
          placeholder,
          "aria-label": "New writing sample",
          disabled: atMax
        }
      ),
      /* @__PURE__ */ jsxs50("div", { className: "flex items-center justify-between gap-3 flex-wrap", children: [
        /* @__PURE__ */ jsx64(
          "span",
          {
            className: "text-xs",
            style: { color: "var(--neutral-500, #6b7280)" },
            "aria-live": "polite",
            children: helperText
          }
        ),
        /* @__PURE__ */ jsxs50("div", { className: "flex items-center gap-2", children: [
          acceptFileUpload && /* @__PURE__ */ jsxs50(Fragment6, { children: [
            /* @__PURE__ */ jsx64(
              "input",
              {
                ref: fileInputRef,
                type: "file",
                accept: acceptedFileTypes.join(","),
                onChange: handleFileChange,
                className: "hidden",
                "aria-hidden": "true"
              }
            ),
            /* @__PURE__ */ jsx64(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: handleFileButtonClick,
                leftIcon: /* @__PURE__ */ jsx64(Upload, { width: 14, height: 14 }),
                disabled: atMax,
                children: "Upload file"
              }
            )
          ] }),
          /* @__PURE__ */ jsx64(
            Button,
            {
              variant: "primary",
              size: "sm",
              onClick: handleAdd,
              disabled: !meetsMinimum || atMax,
              children: "Add sample"
            }
          )
        ] })
      ] }),
      uploadError && /* @__PURE__ */ jsx64(
        "p",
        {
          className: "text-xs",
          style: { color: "var(--error, #dc2626)" },
          role: "alert",
          children: uploadError
        }
      )
    ] }),
    atMax && /* @__PURE__ */ jsxs50(
      "p",
      {
        className: "text-xs",
        style: { color: "var(--neutral-500, #6b7280)" },
        children: [
          "Maximum of ",
          maxSamples,
          " samples reached. Remove one to add another."
        ]
      }
    )
  ] });
}

// src/components/wizard-shell/WizardShell.tsx
import * as React30 from "react";
import { jsx as jsx65, jsxs as jsxs51 } from "react/jsx-runtime";
function clampStep(currentStep, total) {
  if (total <= 0) return 0;
  if (currentStep < 0) return 0;
  if (currentStep >= total) return total - 1;
  return currentStep;
}
function AutosaveBadge({ status }) {
  if (status === "idle") return null;
  if (status === "saving") {
    return /* @__PURE__ */ jsx65(Badge, { variant: "default", size: "sm", children: "Saving\u2026" });
  }
  if (status === "saved") {
    return /* @__PURE__ */ jsx65(Badge, { variant: "success", size: "sm", children: "Saved" });
  }
  return /* @__PURE__ */ jsx65(Badge, { variant: "error", size: "sm", children: "Save failed \u2014 retry" });
}
function WizardShell({
  steps,
  currentStep,
  onStepChange,
  onComplete,
  autosaveStatus = "idle",
  children,
  backLabel = "Back",
  continueLabel = "Continue",
  skipLabel = "Skip",
  completeLabel = "Finish",
  disableContinue = false,
  className
}) {
  const total = steps.length;
  const safeStep = clampStep(currentStep, total);
  const isLastStep = total > 0 && safeStep === total - 1;
  const activeStep = total > 0 ? steps[safeStep] : void 0;
  const allowSkip = activeStep?.allowSkip === true;
  const handleBack = React30.useCallback(() => {
    if (safeStep > 0) {
      onStepChange(safeStep - 1);
    }
  }, [safeStep, onStepChange]);
  const handleContinue = React30.useCallback(() => {
    if (total === 0 || isLastStep) {
      onComplete();
      return;
    }
    onStepChange(safeStep + 1);
  }, [total, isLastStep, onComplete, onStepChange, safeStep]);
  const handleSkip = React30.useCallback(() => {
    if (isLastStep) {
      onComplete();
      return;
    }
    onStepChange(safeStep + 1);
  }, [isLastStep, onComplete, onStepChange, safeStep]);
  return /* @__PURE__ */ jsxs51(
    "div",
    {
      className: cn(
        "flex flex-col gap-6 w-full",
        className
      ),
      children: [
        total > 0 && /* @__PURE__ */ jsxs51("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsx65(
            SegmentedProgress,
            {
              segments: [{ value: safeStep + 1, color: "var(--brand-primary, #2563eb)" }],
              total,
              size: "sm",
              className: "flex-1"
            }
          ),
          /* @__PURE__ */ jsxs51(
            "span",
            {
              className: "text-xs whitespace-nowrap",
              style: { color: "var(--neutral-500, #6b7280)" },
              "aria-live": "polite",
              children: [
                "Step ",
                safeStep + 1,
                " of ",
                total
              ]
            }
          ),
          /* @__PURE__ */ jsx65(AutosaveBadge, { status: autosaveStatus })
        ] }),
        activeStep && /* @__PURE__ */ jsxs51("div", { className: "flex flex-col gap-1", children: [
          /* @__PURE__ */ jsx65(
            "h2",
            {
              className: "text-lg font-semibold",
              style: { color: "var(--foreground, #111827)" },
              children: activeStep.label
            }
          ),
          activeStep.description && /* @__PURE__ */ jsx65(
            "p",
            {
              className: "text-sm",
              style: { color: "var(--neutral-500, #6b7280)" },
              children: activeStep.description
            }
          )
        ] }),
        /* @__PURE__ */ jsx65("div", { className: "min-h-[120px]", children }),
        /* @__PURE__ */ jsxs51("div", { className: "flex items-center justify-between gap-3 pt-4 border-t", style: { borderColor: "var(--card-border, #e5e7eb)" }, children: [
          /* @__PURE__ */ jsx65("div", { children: safeStep > 0 && /* @__PURE__ */ jsx65(Button, { variant: "ghost", onClick: handleBack, children: backLabel }) }),
          /* @__PURE__ */ jsxs51("div", { className: "flex items-center gap-2", children: [
            allowSkip && !isLastStep && /* @__PURE__ */ jsx65(Button, { variant: "ghost", onClick: handleSkip, children: skipLabel }),
            /* @__PURE__ */ jsx65(
              Button,
              {
                variant: "primary",
                onClick: handleContinue,
                disabled: disableContinue,
                children: isLastStep || total === 0 ? completeLabel : continueLabel
              }
            )
          ] })
        ] })
      ]
    }
  );
}

// src/components/rello-upsell-nudge/RelloUpsellNudge.tsx
import * as React31 from "react";
import { Xmark as Xmark3 } from "iconoir-react";

// node_modules/@rello-platform/slugs/dist/index.js
var APP_SLUGS = [
  "arive",
  "rello",
  "harvest-home",
  "home-ready",
  "home-stretch",
  "home-scout",
  "market-intel",
  "newsletter-studio",
  "the-oven",
  "the-drumbeat",
  "open-house-hub",
  "pathfinder-pro",
  // prequal-pro: consumer-facing pre-qualification app (its own repo,
  // PreQual-Pro). Emits document-upload / signal traffic to Rello with
  // sourceApp "prequal-pro" / "PREQUAL_PRO". Added v0.8.0 (C-49) — it had a
  // Rello App row and emitters but was missing from this registry, which forced
  // Rello's document-upload receiver to hand-roll a bridge for it (A-107).
  "prequal-pro"
];
var ENGINE_SLUGS = [
  "milo-engine",
  "content-engine",
  "property-engine",
  "journey-engine",
  "report-engine",
  "drumbeat-video-engine",
  "tracking-engine"
];
var PLATFORM_SLUGS = [...APP_SLUGS, ...ENGINE_SLUGS];
var CANONICAL_SET = new Set(PLATFORM_SLUGS);
var FEATURE_SLUGS = [
  "pfp-rates",
  "pfp-full",
  "check-your-rate",
  "refi-radar",
  "pfp-signature"
];
var FEATURE_SET = new Set(FEATURE_SLUGS);
var PLATFORM_BRAND = Object.freeze({
  name: "Rallyroo",
  domain: "hellorallyroo.com",
  appUrl: "https://hellorallyroo.com",
  supportEmail: "support@hellorallyroo.com",
  logoUrl: "https://hellorallyroo.com/email/logos/rallyroo.png",
  legacyName: "Rello"
});

// src/components/rello-upsell-nudge/copy.ts
var TOKEN = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;
function usableValue(name, values) {
  const raw = name === "monthlyPrice" ? values.monthlyPrice : name === "roiCopy" ? values.roiCopy : void 0;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  if (name === "monthlyPrice" && !/[1-9]/.test(trimmed)) return null;
  return trimmed;
}
function splitSentences(template) {
  const pieces = [];
  const re = /([\s\S]*?)(?:([.!?\u2026]+["\u201D\u2019')\]]*)(\s+|$)|(\n\s*)|$)/g;
  let match;
  while ((match = re.exec(template)) !== null) {
    const [whole, body = "", stop = "", stopSep = "", lineSep = ""] = match;
    if (whole === "") break;
    pieces.push({ text: body + stop, sep: stop ? stopSep : lineSep });
    if (re.lastIndex >= template.length) break;
  }
  return pieces;
}
function newlineCount(s) {
  return (s.match(/\n/g) ?? []).length;
}
function renderUpsellCopy(template, values = {}) {
  if (typeof template !== "string") return "";
  if (!template.includes("{{")) return template;
  const pieces = splitSentences(template);
  const kept = [];
  let pendingSep = "";
  for (const piece of pieces) {
    let missing = false;
    const rendered = piece.text.replace(TOKEN, (_match, name) => {
      const value = usableValue(name, values);
      if (value === null) {
        missing = true;
        return "";
      }
      return value;
    });
    const leftover = missing ? false : /\{\{|\}\}/.test(rendered);
    if (missing || leftover) {
      if (kept.length > 0 && newlineCount(piece.sep) > newlineCount(pendingSep)) pendingSep = piece.sep;
      continue;
    }
    if (kept.length > 0) kept[kept.length - 1].sep = pendingSep;
    kept.push({ text: rendered, sep: piece.sep });
    pendingSep = piece.sep;
  }
  return kept.map((p, i) => i < kept.length - 1 ? p.text + p.sep : p.text).join("").trim();
}

// src/components/rello-upsell-nudge/events.ts
var UPSELL_ENGAGED_DWELL_MS = 3e3;

// src/components/rello-upsell-nudge/RelloUpsellNudge.tsx
import { Fragment as Fragment7, jsx as jsx66, jsxs as jsxs52 } from "react/jsx-runtime";
var DEFAULT_CTA_LABEL = `Upgrade to ${PLATFORM_BRAND.name}`;
function RelloUpsellNudge({
  seam,
  headline,
  body,
  ctaLabel = DEFAULT_CTA_LABEL,
  onClick,
  onDismiss,
  icon,
  monthlyPrice,
  roiCopy,
  onEngaged,
  details,
  detailsLabel = "How it works",
  className,
  onKeyDown,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}) {
  const values = { monthlyPrice, roiCopy };
  const headlineHasToken = typeof headline === "string" && headline.includes("{{");
  const bodyHasToken = typeof body === "string" && body.includes("{{");
  const ctaHasToken = typeof ctaLabel === "string" && ctaLabel.includes("{{");
  const renderedHeadline = headlineHasToken ? renderUpsellCopy(headline, values) : headline;
  const renderedBody = bodyHasToken ? renderUpsellCopy(body, values) : body;
  const renderedCtaRaw = ctaHasToken ? renderUpsellCopy(ctaLabel, values) : ctaLabel;
  const renderedCta = ctaHasToken && renderedCtaRaw === "" ? DEFAULT_CTA_LABEL : renderedCtaRaw;
  const showHeadline = !headlineHasToken || renderedHeadline !== "";
  const showBody = !bodyHasToken || renderedBody !== "";
  const panelId = React31.useId();
  const [detailsOpen, setDetailsOpen] = React31.useState(false);
  const onEngagedRef = React31.useRef(onEngaged);
  onEngagedRef.current = onEngaged;
  const engagedRef = React31.useRef(false);
  const dwellTimerRef = React31.useRef(null);
  const hoveringRef = React31.useRef(false);
  const focusedRef = React31.useRef(false);
  const clearDwell = React31.useCallback(() => {
    if (dwellTimerRef.current !== null) {
      clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
  }, []);
  const fireEngaged = React31.useCallback(() => {
    clearDwell();
    if (engagedRef.current) return;
    engagedRef.current = true;
    onEngagedRef.current?.();
  }, [clearDwell]);
  const startDwell = React31.useCallback(() => {
    if (engagedRef.current || dwellTimerRef.current !== null || !onEngagedRef.current) return;
    dwellTimerRef.current = setTimeout(fireEngaged, UPSELL_ENGAGED_DWELL_MS);
  }, [fireEngaged]);
  const stopDwellIfIdle = React31.useCallback(() => {
    if (!hoveringRef.current && !focusedRef.current) clearDwell();
  }, [clearDwell]);
  React31.useEffect(() => clearDwell, [clearDwell]);
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onDismiss();
    }
    onKeyDown?.(e);
  };
  const handleMouseEnter = (e) => {
    hoveringRef.current = true;
    startDwell();
    onMouseEnter?.(e);
  };
  const handleMouseLeave = (e) => {
    hoveringRef.current = false;
    stopDwellIfIdle();
    onMouseLeave?.(e);
  };
  const handleFocus = (e) => {
    focusedRef.current = true;
    startDwell();
    onFocus?.(e);
  };
  const handleBlur = (e) => {
    const next = e.relatedTarget;
    if (!next || !e.currentTarget.contains(next)) {
      focusedRef.current = false;
      stopDwellIfIdle();
    }
    onBlur?.(e);
  };
  const toggleDetails = () => {
    setDetailsOpen((open) => !open);
    fireEngaged();
  };
  return /* @__PURE__ */ jsxs52(
    "section",
    {
      role: "region",
      "aria-label": `${PLATFORM_BRAND.name} upgrade option`,
      "data-seam": seam,
      className: cn(
        "rounded-lg p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-3",
        className
      ),
      style: {
        border: "1px solid var(--neutral-200, #e5e7eb)",
        backgroundColor: "transparent"
      },
      ...props,
      onKeyDown: handleKeyDown,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      onFocus: handleFocus,
      onBlur: handleBlur,
      children: [
        /* @__PURE__ */ jsxs52("div", { className: "flex items-start gap-3 flex-1 min-w-0", children: [
          icon ? /* @__PURE__ */ jsx66(
            "div",
            {
              "aria-hidden": "true",
              className: "shrink-0 flex items-center justify-center",
              style: { color: "var(--brand-primary, #6b4f7e)" },
              children: icon
            }
          ) : null,
          /* @__PURE__ */ jsxs52("div", { className: "min-w-0 flex-1", children: [
            showHeadline ? /* @__PURE__ */ jsx66(
              "h3",
              {
                className: "text-sm font-semibold",
                style: { color: "var(--foreground, #111827)" },
                children: renderedHeadline
              }
            ) : null,
            showBody ? /* @__PURE__ */ jsx66(
              "p",
              {
                className: "text-xs mt-1",
                style: { color: "var(--neutral-700, #374151)" },
                children: renderedBody
              }
            ) : null,
            details ? /* @__PURE__ */ jsxs52(Fragment7, { children: [
              /* @__PURE__ */ jsx66(
                "button",
                {
                  type: "button",
                  "aria-expanded": detailsOpen,
                  "aria-controls": detailsOpen ? panelId : void 0,
                  onClick: toggleDetails,
                  className: "mt-1 inline-flex items-center min-h-[44px] text-xs font-medium underline-offset-4 hover:underline rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2",
                  style: { color: "var(--brand-primary, #3B5998)" },
                  children: detailsLabel
                }
              ),
              detailsOpen ? /* @__PURE__ */ jsx66(
                "div",
                {
                  id: panelId,
                  className: "text-xs",
                  style: { color: "var(--neutral-700, #374151)" },
                  children: details
                }
              ) : null
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ jsxs52("div", { className: "flex items-center gap-2 shrink-0 self-stretch sm:self-auto", children: [
          /* @__PURE__ */ jsx66(
            Button,
            {
              type: "button",
              variant: "primary",
              size: "lg",
              onClick,
              className: "min-h-[44px] w-full sm:w-auto",
              children: renderedCta
            }
          ),
          /* @__PURE__ */ jsx66(
            "button",
            {
              type: "button",
              onClick: onDismiss,
              "aria-label": "Dismiss upgrade nudge",
              className: "inline-flex items-center justify-center rounded-md min-w-[44px] min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#6b4f7e)] focus-visible:ring-offset-2 transition-colors hover:bg-[var(--neutral-100,#f3f4f6)]",
              style: { color: "var(--neutral-500, #6b7280)" },
              children: /* @__PURE__ */ jsx66(Xmark3, { width: 20, height: 20 })
            }
          )
        ] })
      ]
    }
  );
}

// src/components/trial-countdown-banner/TrialCountdownBanner.tsx
import * as React32 from "react";
import Link2 from "next/link";
import { Clock, WarningCircle as WarningCircle3 } from "iconoir-react";

// src/components/trial-countdown-banner/remaining.ts
var MINUTE_MS = 6e4;
var HOUR_MS = 60 * MINUTE_MS;
var DAY_MS = 24 * HOUR_MS;
var TRIAL_URGENT_WINDOW_MS = 48 * HOUR_MS;
function parseTrialEndsAt(trialEndsAt) {
  let ms;
  if (trialEndsAt instanceof Date) ms = trialEndsAt.getTime();
  else if (typeof trialEndsAt === "number") ms = trialEndsAt;
  else if (typeof trialEndsAt === "string" && trialEndsAt.trim() !== "") ms = Date.parse(trialEndsAt);
  else return null;
  return Number.isFinite(ms) ? ms : null;
}
function getTrialTimeRemaining(trialEndsAt, now = Date.now()) {
  const end = parseTrialEndsAt(trialEndsAt);
  if (end === null || !Number.isFinite(now)) return null;
  const msRemaining = end - now;
  if (msRemaining <= 0) return null;
  const isUrgent = msRemaining <= TRIAL_URGENT_WINDOW_MS;
  if (msRemaining >= DAY_MS) return { unit: "days", value: Math.ceil(msRemaining / DAY_MS), msRemaining, isUrgent };
  if (msRemaining >= HOUR_MS) return { unit: "hours", value: Math.ceil(msRemaining / HOUR_MS), msRemaining, isUrgent };
  return { unit: "minutes", value: Math.ceil(msRemaining / MINUTE_MS), msRemaining, isUrgent };
}
var UNIT_SINGULAR = { days: "day", hours: "hour", minutes: "minute" };
function formatTrialTimeRemaining(remaining) {
  return `${remaining.value} ${remaining.value === 1 ? UNIT_SINGULAR[remaining.unit] : remaining.unit}`;
}

// src/components/trial-countdown-banner/TrialCountdownBanner.tsx
import { jsx as jsx67, jsxs as jsxs53 } from "react/jsx-runtime";
var TICK_MS = 3e4;
function TrialCountdownBanner({
  trialEndsAt,
  onShown,
  ctaHref,
  onCtaClick,
  ctaLabel = `Upgrade to ${PLATFORM_BRAND.name}`,
  className,
  style,
  ...props
}) {
  const endMs = parseTrialEndsAt(trialEndsAt);
  const [now, setNow] = React32.useState(() => Date.now());
  React32.useEffect(() => {
    if (endMs === null) return void 0;
    setNow(Date.now());
    if (endMs <= Date.now()) return void 0;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endMs) clearInterval(id);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [endMs]);
  const remaining = endMs === null ? null : getTrialTimeRemaining(endMs, now);
  const visible = remaining !== null;
  const onShownRef = React32.useRef(onShown);
  onShownRef.current = onShown;
  const shownRef = React32.useRef(false);
  React32.useEffect(() => {
    if (visible && !shownRef.current) {
      shownRef.current = true;
      onShownRef.current?.();
    }
  }, [visible]);
  if (!remaining) return null;
  const { isUrgent } = remaining;
  const accent = "var(--error, #C9605D)";
  const ctaClass = "inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-4 rounded-md text-sm font-medium transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2";
  const ctaStyle = {
    backgroundColor: "var(--brand-primary, #3B5998)",
    color: "var(--brand-primary-foreground, #FFFFFF)"
  };
  return /* @__PURE__ */ jsxs53(
    "section",
    {
      "aria-label": `${PLATFORM_BRAND.name} trial`,
      "data-urgent": isUrgent ? "true" : "false",
      className: cn(
        "w-full flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6",
        className
      ),
      style: {
        backgroundColor: isUrgent ? "color-mix(in srgb, var(--error, #C9605D) 8%, var(--card-background, #FFFFFF))" : "var(--neutral-50, #FAFBFC)",
        borderBottom: `1px solid ${isUrgent ? accent : "var(--card-border, #D1D5DB)"}`,
        color: "var(--foreground, #2D3339)",
        ...style
      },
      ...props,
      children: [
        /* @__PURE__ */ jsxs53("div", { className: "flex items-center gap-2 min-w-0", children: [
          isUrgent ? /* @__PURE__ */ jsx67("span", { "data-urgent-icon": "", "aria-hidden": "true", className: "inline-flex shrink-0", style: { color: accent }, children: /* @__PURE__ */ jsx67(WarningCircle3, { width: 18, height: 18 }) }) : /* @__PURE__ */ jsx67("span", { "aria-hidden": "true", className: "inline-flex shrink-0", style: { color: "var(--neutral-500, #646F77)" }, children: /* @__PURE__ */ jsx67(Clock, { width: 18, height: 18 }) }),
          /* @__PURE__ */ jsxs53("p", { role: "status", "aria-live": "polite", "aria-atomic": "true", className: "text-sm font-medium", suppressHydrationWarning: true, children: [
            "Your ",
            PLATFORM_BRAND.name,
            " trial ends in ",
            formatTrialTimeRemaining(remaining),
            "."
          ] })
        ] }),
        ctaHref ? /* @__PURE__ */ jsx67(Link2, { href: ctaHref, onClick: onCtaClick, className: ctaClass, style: ctaStyle, children: ctaLabel }) : onCtaClick ? /* @__PURE__ */ jsx67("button", { type: "button", onClick: onCtaClick, className: ctaClass, style: ctaStyle, children: ctaLabel }) : null
      ]
    }
  );
}

// src/components/trial-start-modal/TrialStartModal.tsx
import * as React33 from "react";
import * as DialogPrimitive3 from "@radix-ui/react-dialog";
import { Fragment as Fragment8, jsx as jsx68, jsxs as jsxs54 } from "react/jsx-runtime";
var DEFAULT_ERROR_HINT = "Check your connection and try again.";
var DEFAULT_UNKNOWN_HINT = "Check your plan to see whether it did.";
function readResult(raw) {
  if (!raw || typeof raw !== "object") return null;
  const status = raw.status;
  if (status === "started" || status === "already-used" || status === "error" || status === "unknown") {
    return raw;
  }
  return null;
}
function toDate(value) {
  if (value === null || value === void 0 || value === "") return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isFinite(d.getTime()) ? d : null;
}
var DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });
var PRIMARY_CLASS = "inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2";
var PRIMARY_STYLE = {
  backgroundColor: "var(--brand-primary, #3B5998)",
  color: "var(--brand-primary-foreground, #FFFFFF)"
};
var SECONDARY_CLASS = "inline-flex items-center justify-center min-h-[44px] px-5 rounded-md text-sm font-medium border transition-colors hover:bg-[var(--neutral-50,#FAFBFC)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2";
var SECONDARY_STYLE = {
  borderColor: "var(--card-border, #D1D5DB)",
  color: "var(--neutral-700, #434B52)",
  backgroundColor: "transparent"
};
function TrialStartModal({
  open,
  onClose,
  onConfirm,
  upgradeHref,
  upgradeLabel = `Upgrade to ${PLATFORM_BRAND.name}`,
  title = "Start your 14-day free trial",
  description = `You'll have full ${PLATFORM_BRAND.name} free for 14 days.`,
  confirmLabel = "Start trial",
  cancelLabel = "Not now",
  successAction,
  onResult,
  className
}) {
  const [phase, setPhase] = React33.useState({ kind: "idle" });
  const inFlightRef = React33.useRef(false);
  const mountedRef = React33.useRef(false);
  const returnFocusRef = React33.useRef(null);
  const onConfirmRef = React33.useRef(onConfirm);
  onConfirmRef.current = onConfirm;
  const onResultRef = React33.useRef(onResult);
  onResultRef.current = onResult;
  React33.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const wasOpenRef = React33.useRef(open);
  React33.useEffect(() => {
    if (open && !wasOpenRef.current && !inFlightRef.current) {
      setPhase((p) => p.kind === "error" ? { kind: "idle" } : p);
    }
    wasOpenRef.current = open;
  }, [open]);
  const submit = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setPhase({ kind: "pending" });
    let result;
    try {
      const raw = await onConfirmRef.current();
      const read2 = readResult(raw);
      if (read2) {
        result = read2;
      } else {
        console.error("[TrialStartModal] onConfirm resolved with an unreadable trial-start result; showing the error state", {
          received: raw === null ? "null" : typeof raw
        });
        result = { status: "error" };
      }
    } catch (err) {
      console.error("[TrialStartModal] trial start failed", err);
      result = { status: "error" };
    } finally {
      inFlightRef.current = false;
    }
    try {
      onResultRef.current?.(result);
    } catch (err) {
      console.error("[TrialStartModal] onResult threw", { status: result.status, err });
    }
    if (!mountedRef.current) return;
    if (result.status === "started") setPhase({ kind: "started", trialEndsAt: result.trialEndsAt });
    else if (result.status === "already-used") setPhase({ kind: "already-used", trialEndsAt: result.trialEndsAt });
    else if (result.status === "unknown") {
      const message = typeof result.message === "string" && result.message.trim() !== "" ? result.message.trim() : void 0;
      setPhase({ kind: "unknown", message });
    } else {
      const message = typeof result.message === "string" && result.message.trim() !== "" ? result.message.trim() : void 0;
      setPhase({ kind: "error", message });
    }
  };
  const handleOpenChange = (next) => {
    if (!next) onClose();
  };
  const body = (() => {
    switch (phase.kind) {
      case "started": {
        const end = toDate(phase.trialEndsAt);
        return /* @__PURE__ */ jsxs54(Fragment8, { children: [
          /* @__PURE__ */ jsx68(DialogPrimitive3.Description, { asChild: true, children: /* @__PURE__ */ jsxs54("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxs54("p", { className: "text-sm font-medium", children: [
              "Your ",
              PLATFORM_BRAND.name,
              " trial has started."
            ] }),
            end ? /* @__PURE__ */ jsxs54("p", { className: "text-sm", children: [
              "It runs until ",
              DATE_FORMAT.format(end),
              "."
            ] }) : null
          ] }) }),
          /* @__PURE__ */ jsxs54("div", { className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", children: [
            /* @__PURE__ */ jsx68("button", { type: "button", className: SECONDARY_CLASS, style: SECONDARY_STYLE, onClick: onClose, children: "Done" }),
            successAction ? /* @__PURE__ */ jsx68("a", { href: successAction.href, onClick: successAction.onClick, className: PRIMARY_CLASS, style: PRIMARY_STYLE, children: successAction.label }) : null
          ] })
        ] });
      }
      case "already-used": {
        const end = toDate(phase.trialEndsAt);
        const ended = end ? end.getTime() <= Date.now() : false;
        return /* @__PURE__ */ jsxs54(Fragment8, { children: [
          /* @__PURE__ */ jsx68(DialogPrimitive3.Description, { asChild: true, children: /* @__PURE__ */ jsxs54("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxs54("p", { className: "text-sm font-medium", children: [
              "You've already used your ",
              PLATFORM_BRAND.name,
              " trial."
            ] }),
            end ? /* @__PURE__ */ jsxs54("p", { className: "text-sm", children: [
              ended ? "Your trial ended on" : "Your trial runs until",
              " ",
              DATE_FORMAT.format(end),
              "."
            ] }) : null
          ] }) }),
          /* @__PURE__ */ jsxs54("div", { className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", children: [
            /* @__PURE__ */ jsx68("button", { type: "button", className: SECONDARY_CLASS, style: SECONDARY_STYLE, onClick: onClose, children: "Close" }),
            /* @__PURE__ */ jsx68("a", { href: upgradeHref, className: PRIMARY_CLASS, style: PRIMARY_STYLE, children: upgradeLabel })
          ] })
        ] });
      }
      case "error":
        return /* @__PURE__ */ jsxs54(Fragment8, { children: [
          /* @__PURE__ */ jsx68(DialogPrimitive3.Description, { asChild: true, children: /* @__PURE__ */ jsxs54("p", { role: "alert", className: "text-sm", style: { color: "var(--error, #C9605D)" }, children: [
            "We couldn't start your trial. ",
            phase.message ?? DEFAULT_ERROR_HINT
          ] }) }),
          /* @__PURE__ */ jsxs54("div", { className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", children: [
            /* @__PURE__ */ jsx68("button", { type: "button", className: SECONDARY_CLASS, style: SECONDARY_STYLE, onClick: onClose, children: cancelLabel }),
            /* @__PURE__ */ jsx68("button", { type: "button", className: PRIMARY_CLASS, style: PRIMARY_STYLE, onClick: submit, children: "Try again" })
          ] })
        ] });
      case "unknown":
        return /* @__PURE__ */ jsxs54(Fragment8, { children: [
          /* @__PURE__ */ jsx68(DialogPrimitive3.Description, { asChild: true, children: /* @__PURE__ */ jsxs54("p", { role: "alert", className: "text-sm", style: { color: "var(--neutral-700, #434B52)" }, children: [
            "We couldn't confirm whether your trial started. ",
            phase.message ?? DEFAULT_UNKNOWN_HINT
          ] }) }),
          /* @__PURE__ */ jsxs54("div", { className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", children: [
            /* @__PURE__ */ jsx68("button", { type: "button", className: SECONDARY_CLASS, style: SECONDARY_STYLE, onClick: onClose, children: cancelLabel }),
            /* @__PURE__ */ jsx68("button", { type: "button", className: PRIMARY_CLASS, style: PRIMARY_STYLE, onClick: submit, children: "Check my plan" })
          ] })
        ] });
      default: {
        const pending = phase.kind === "pending";
        return /* @__PURE__ */ jsxs54(Fragment8, { children: [
          /* @__PURE__ */ jsx68(DialogPrimitive3.Description, { asChild: true, children: /* @__PURE__ */ jsx68("div", { className: "text-sm", style: { color: "var(--neutral-700, #434B52)" }, children: description }) }),
          /* @__PURE__ */ jsxs54("div", { className: "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", children: [
            /* @__PURE__ */ jsx68("button", { type: "button", className: SECONDARY_CLASS, style: SECONDARY_STYLE, onClick: onClose, children: cancelLabel }),
            /* @__PURE__ */ jsx68(
              "button",
              {
                type: "button",
                className: PRIMARY_CLASS,
                style: PRIMARY_STYLE,
                onClick: submit,
                disabled: pending,
                "aria-busy": pending ? "true" : void 0,
                children: pending ? /* @__PURE__ */ jsxs54(Fragment8, { children: [
                  /* @__PURE__ */ jsx68(
                    "span",
                    {
                      "aria-hidden": "true",
                      className: "size-4 rounded-full border-2 border-current border-t-transparent animate-spin"
                    }
                  ),
                  "Starting your trial\u2026"
                ] }) : confirmLabel
              }
            )
          ] })
        ] });
      }
    }
  })();
  return /* @__PURE__ */ jsx68(DialogPrimitive3.Root, { open, onOpenChange: handleOpenChange, children: /* @__PURE__ */ jsxs54(DialogPrimitive3.Portal, { children: [
    /* @__PURE__ */ jsx68(
      DialogPrimitive3.Overlay,
      {
        className: "fixed inset-0",
        style: {
          zIndex: "var(--z-modal, 50)",
          backgroundColor: "color-mix(in srgb, var(--neutral-900, #2D3339) 50%, transparent)"
        }
      }
    ),
    /* @__PURE__ */ jsxs54(
      DialogPrimitive3.Content,
      {
        "aria-modal": "true",
        "aria-label": title,
        onOpenAutoFocus: () => {
          const active = typeof document !== "undefined" ? document.activeElement : null;
          returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
        },
        onCloseAutoFocus: (event) => {
          event.preventDefault();
          const el = returnFocusRef.current;
          returnFocusRef.current = null;
          if (el && el.isConnected) el.focus();
        },
        className: cn(
          "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg border p-6 shadow-lg outline-none space-y-4",
          className
        ),
        style: {
          zIndex: "var(--z-modal, 50)",
          backgroundColor: "var(--card-background, #FFFFFF)",
          borderColor: "var(--card-border, #D1D5DB)",
          color: "var(--foreground, #2D3339)"
        },
        children: [
          /* @__PURE__ */ jsx68(DialogPrimitive3.Title, { className: "text-lg font-semibold leading-tight", children: title }),
          body
        ]
      }
    )
  ] }) });
}

// src/components/upgrade-menu-item/UpgradeMenuItem.tsx
import * as React34 from "react";
import Link3 from "next/link";
import { Sparks } from "iconoir-react";
import { jsx as jsx69, jsxs as jsxs55 } from "react/jsx-runtime";
function UpgradeMenuItem({
  href,
  isEntitled,
  isEmbed,
  label = "Upgrade",
  onClick,
  onShown,
  active = false,
  hideIcon = false,
  className
}) {
  const visible = !isEntitled && !isEmbed;
  const onShownRef = React34.useRef(onShown);
  onShownRef.current = onShown;
  const shownRef = React34.useRef(false);
  React34.useEffect(() => {
    if (visible && !shownRef.current) {
      shownRef.current = true;
      onShownRef.current?.();
    }
  }, [visible]);
  if (!visible) return null;
  return /* @__PURE__ */ jsxs55(
    Link3,
    {
      href,
      onClick,
      "aria-current": active ? "page" : void 0,
      "data-active": active ? "true" : void 0,
      className: cn(
        "inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-md text-sm font-medium transition-colors",
        "hover:bg-[var(--brand-primary-light,rgba(59,89,152,0.15))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2",
        className
      ),
      style: { color: "var(--brand-primary, #3B5998)" },
      children: [
        hideIcon ? null : /* @__PURE__ */ jsx69(Sparks, { width: 16, height: 16, "aria-hidden": "true" }),
        /* @__PURE__ */ jsx69("span", { children: label })
      ]
    }
  );
}

// src/components/card-tooltip/CardTooltip.tsx
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { InfoCircle } from "iconoir-react";
import { jsx as jsx70, jsxs as jsxs56 } from "react/jsx-runtime";
var POPOVER_CLASS = cn(
  "z-50 max-w-xs select-text rounded-md border px-3 py-2 text-sm shadow-lg",
  "bg-white",
  "border-[var(--neutral-200,#e5e7eb)]",
  "text-[var(--neutral-900,#111827)]",
  // Radix data-state-driven fade; prefers-reduced-motion disables it.
  "data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0",
  "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
  "motion-reduce:animate-none motion-reduce:transition-none"
);
var ARROW_FILL = "var(--neutral-200, #e5e7eb)";
var TRIGGER_CLASS = cn(
  // 44×44 touch target (w-11 h-11 = 2.75rem each = 44px).
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
  "bg-transparent",
  "text-[var(--neutral-400,#94a3b8)]",
  "transition-colors duration-150",
  "hover:text-[var(--brand-primary,#2563eb)]",
  "focus-visible:text-[var(--brand-primary,#2563eb)]",
  "focus-visible:outline-2 focus-visible:outline-offset-2",
  "focus-visible:outline-[var(--brand-primary,#2563eb)]",
  "focus:outline-none",
  "cursor-pointer"
);
var WRAPPER_RELATIVE_CLASS = "relative";
var WRAPPER_ICON_POSITION_CLASS = "absolute right-2 top-2";
function CardTooltipIcon({
  text,
  placement = "top",
  ariaLabel = "More info",
  className
}) {
  if (text === "") return null;
  return /* @__PURE__ */ jsxs56(TooltipPrimitive.Root, { children: [
    /* @__PURE__ */ jsx70(TooltipPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx70(
      "button",
      {
        type: "button",
        "aria-label": ariaLabel,
        className: cn(TRIGGER_CLASS, className),
        children: /* @__PURE__ */ jsx70(
          InfoCircle,
          {
            width: 16,
            height: 16,
            strokeWidth: 2,
            "aria-hidden": "true"
          }
        )
      }
    ) }),
    /* @__PURE__ */ jsx70(TooltipPrimitive.Portal, { children: /* @__PURE__ */ jsxs56(
      TooltipPrimitive.Content,
      {
        side: placement,
        sideOffset: 6,
        className: POPOVER_CLASS,
        children: [
          text,
          /* @__PURE__ */ jsx70(TooltipPrimitive.Arrow, { width: 10, height: 5, style: { fill: ARROW_FILL } })
        ]
      }
    ) })
  ] });
}
CardTooltipIcon.displayName = "CardTooltipIcon";
function CardTooltip({
  text,
  placement,
  ariaLabel,
  children
}) {
  return /* @__PURE__ */ jsxs56("div", { className: WRAPPER_RELATIVE_CLASS, children: [
    children,
    text !== "" && /* @__PURE__ */ jsx70("div", { className: WRAPPER_ICON_POSITION_CLASS, children: /* @__PURE__ */ jsx70(
      CardTooltipIcon,
      {
        text,
        placement,
        ariaLabel
      }
    ) })
  ] });
}
CardTooltip.displayName = "CardTooltip";

// src/components/card-tooltip/index.ts
import * as Tooltip from "@radix-ui/react-tooltip";

// src/components/spend-panel/SpendPanel.tsx
import { Fragment as Fragment9, jsx as jsx71, jsxs as jsxs57 } from "react/jsx-runtime";
var COLOR = {
  foreground: "var(--foreground, #2D3339)",
  muted: "var(--neutral-500, #646F77)",
  faint: "var(--neutral-400, #98A1AA)",
  border: "var(--card-border, #D1D5DB)",
  track: "var(--neutral-100, #D1D5DB)",
  brand: "var(--brand-primary, #3B5998)",
  error: "var(--error, #C9605D)"
};
var currencyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});
var numberFmt = new Intl.NumberFormat("en-US");
function formatCents(cents) {
  if (cents == null || !Number.isFinite(cents)) return "\u2014";
  return currencyFmt.format(cents / 100);
}
function formatQuantity(n) {
  return Number.isFinite(n) ? numberFmt.format(n) : "0";
}
function AllotmentBar({ allotment }) {
  const { metricName, included, used, remaining, overageCents } = allotment;
  const over = used > included;
  const pct2 = included > 0 ? Math.min(Math.max(used / included * 100, 0), 100) : 0;
  const fillColor = over ? COLOR.error : COLOR.brand;
  return /* @__PURE__ */ jsxs57("div", { className: "flex flex-col gap-1.5", children: [
    /* @__PURE__ */ jsxs57("div", { className: "flex items-baseline justify-between gap-2", children: [
      /* @__PURE__ */ jsx71(
        "span",
        {
          className: "text-sm font-medium",
          style: { color: COLOR.foreground },
          children: metricName
        }
      ),
      /* @__PURE__ */ jsxs57("span", { className: "text-xs tabular-nums", style: { color: COLOR.muted }, children: [
        formatQuantity(used),
        " / ",
        formatQuantity(included)
      ] })
    ] }),
    /* @__PURE__ */ jsx71(
      "div",
      {
        role: "progressbar",
        "aria-valuemin": 0,
        "aria-valuemax": included,
        "aria-valuenow": Math.min(used, included),
        "aria-label": `${metricName}: ${formatQuantity(used)} of ${formatQuantity(
          included
        )} used`,
        className: "h-2 w-full overflow-hidden rounded-full",
        style: { backgroundColor: COLOR.track },
        children: /* @__PURE__ */ jsx71(
          "div",
          {
            className: "h-full rounded-full transition-all duration-300",
            style: { width: `${pct2}%`, backgroundColor: fillColor }
          }
        )
      }
    ),
    /* @__PURE__ */ jsx71("div", { className: "flex items-center justify-between gap-2 text-xs", children: over ? /* @__PURE__ */ jsxs57("span", { style: { color: COLOR.error }, children: [
      formatQuantity(used - included),
      " over plan",
      overageCents != null ? ` \xB7 ${formatCents(overageCents)}` : ""
    ] }) : /* @__PURE__ */ jsxs57("span", { style: { color: COLOR.muted }, children: [
      formatQuantity(remaining),
      " remaining"
    ] }) })
  ] });
}
function rowKey(row) {
  return `${row.metric}::${row.service ?? "\u2014"}`;
}
function SpendPanel({ data, onManageBilling, className }) {
  const {
    appName,
    period,
    totalRevenueCents,
    totalRevenueKnown,
    recordCount,
    rows,
    allotments,
    portalAvailable
  } = data;
  const isEmpty = rows.length === 0 && allotments.length === 0;
  const showPortal = portalAvailable && typeof onManageBilling === "function";
  return /* @__PURE__ */ jsxs57(Card, { className: cn("flex flex-col gap-5", className), children: [
    /* @__PURE__ */ jsxs57("div", { className: "flex flex-wrap items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxs57("div", { children: [
        /* @__PURE__ */ jsx71(
          "h3",
          {
            className: "text-lg font-semibold",
            style: { color: COLOR.foreground },
            children: "Usage & spend"
          }
        ),
        /* @__PURE__ */ jsxs57("p", { className: "text-sm", style: { color: COLOR.muted }, children: [
          appName,
          " \xB7 ",
          period.label
        ] })
      ] }),
      showPortal && /* @__PURE__ */ jsx71(
        Button,
        {
          variant: "outline",
          size: "lg",
          className: "min-h-[44px]",
          onClick: onManageBilling,
          children: "Manage billing"
        }
      )
    ] }),
    /* @__PURE__ */ jsx71(
      StatCard,
      {
        label: "Total this period",
        value: totalRevenueKnown ? formatCents(totalRevenueCents) : "\u2014",
        subtitle: recordCount === 1 ? "1 metered event" : `${recordCount} metered events`
      }
    ),
    isEmpty ? /* @__PURE__ */ jsx71(
      EmptyState,
      {
        title: "No usage yet this period",
        description: "$0 this month \u2014 nothing has been metered yet. Charges will appear here as you use the app."
      }
    ) : /* @__PURE__ */ jsxs57(Fragment9, { children: [
      allotments.length > 0 && /* @__PURE__ */ jsxs57(
        "section",
        {
          "aria-label": "Plan allotments",
          className: "flex flex-col gap-4",
          children: [
            /* @__PURE__ */ jsx71(
              "h4",
              {
                className: "text-sm font-semibold",
                style: { color: COLOR.foreground },
                children: "Plan allotments"
              }
            ),
            allotments.map((a) => /* @__PURE__ */ jsx71(AllotmentBar, { allotment: a }, a.metric))
          ]
        }
      ),
      rows.length > 0 && /* @__PURE__ */ jsxs57("section", { "aria-label": "Usage breakdown", className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsx71(
          "h4",
          {
            className: "text-sm font-semibold",
            style: { color: COLOR.foreground },
            children: "Breakdown"
          }
        ),
        /* @__PURE__ */ jsx71("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxs57("table", { className: "w-full border-collapse text-sm", children: [
          /* @__PURE__ */ jsxs57("caption", { className: "sr-only", children: [
            "Per-metric usage and revenue for ",
            appName,
            ", ",
            period.label
          ] }),
          /* @__PURE__ */ jsx71("thead", { children: /* @__PURE__ */ jsxs57(
            "tr",
            {
              className: "text-left",
              style: { color: COLOR.muted },
              children: [
                /* @__PURE__ */ jsx71("th", { scope: "col", className: "py-2 pr-3 font-medium", children: "Metric" }),
                /* @__PURE__ */ jsx71("th", { scope: "col", className: "py-2 pr-3 font-medium", children: "Service" }),
                /* @__PURE__ */ jsx71(
                  "th",
                  {
                    scope: "col",
                    className: "py-2 pr-3 text-right font-medium",
                    children: "Quantity"
                  }
                ),
                /* @__PURE__ */ jsx71("th", { scope: "col", className: "py-2 text-right font-medium", children: "Revenue" })
              ]
            }
          ) }),
          /* @__PURE__ */ jsx71("tbody", { children: rows.map((row) => /* @__PURE__ */ jsxs57(
            "tr",
            {
              className: "border-t",
              style: { borderColor: COLOR.border },
              children: [
                /* @__PURE__ */ jsx71(
                  "th",
                  {
                    scope: "row",
                    className: "py-2 pr-3 text-left font-normal",
                    style: { color: COLOR.foreground },
                    children: row.metricName
                  }
                ),
                /* @__PURE__ */ jsx71("td", { className: "py-2 pr-3", style: { color: COLOR.muted }, children: row.service ?? "\u2014" }),
                /* @__PURE__ */ jsxs57(
                  "td",
                  {
                    className: "py-2 pr-3 text-right tabular-nums",
                    style: { color: COLOR.foreground },
                    children: [
                      formatQuantity(row.quantity),
                      row.unit ? /* @__PURE__ */ jsxs57("span", { style: { color: COLOR.faint }, children: [
                        " ",
                        row.unit
                      ] }) : null
                    ]
                  }
                ),
                /* @__PURE__ */ jsx71(
                  "td",
                  {
                    className: "py-2 text-right tabular-nums",
                    style: { color: COLOR.foreground },
                    children: row.revenueKnown ? formatCents(row.revenueCents) : "\u2014"
                  }
                )
              ]
            },
            rowKey(row)
          )) })
        ] }) })
      ] })
    ] })
  ] });
}

// src/components/underline-tab-bar/UnderlineTabBar.tsx
import * as React35 from "react";
import Link4 from "next/link";
import clsx2 from "clsx";
import { NavArrowLeft as NavArrowLeft2, NavArrowRight as NavArrowRight2 } from "iconoir-react";
import { Fragment as Fragment10, jsx as jsx72, jsxs as jsxs58 } from "react/jsx-runtime";
function guideAttrs2(tab) {
  return tab.guideKey ? { "data-guide": tab.guideKey } : {};
}
function UnderlineTabBar({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  className
}) {
  const visibleTabs = tabs.filter((t) => !t.hidden);
  const activeIndex = Math.max(
    0,
    visibleTabs.findIndex((t) => t.id === activeTab)
  );
  const scrollRef = React35.useRef(null);
  const [canScrollLeft, setCanScrollLeft] = React35.useState(false);
  const [canScrollRight, setCanScrollRight] = React35.useState(false);
  const updateScrollState = React35.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, clientWidth, scrollWidth } = el;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);
  React35.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => updateScrollState());
      observer.observe(el);
      if (el.firstElementChild) observer.observe(el.firstElementChild);
    }
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      observer?.disconnect();
    };
  }, [updateScrollState, visibleTabs.length]);
  function scrollByDirection(direction) {
    const el = scrollRef.current;
    if (!el) return;
    const firstTab = el.querySelector('[role="tab"]');
    const step = firstTab?.offsetWidth ? firstTab.offsetWidth + 24 : Math.max(120, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth"
    });
  }
  function handleKeyDown(e) {
    if (visibleTabs.length === 0) return;
    let nextIndex = activeIndex;
    let step = 1;
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        nextIndex = (activeIndex + 1) % visibleTabs.length;
        break;
      case "ArrowLeft":
        e.preventDefault();
        nextIndex = (activeIndex - 1 + visibleTabs.length) % visibleTabs.length;
        step = -1;
        break;
      case "Home":
        e.preventDefault();
        nextIndex = 0;
        break;
      case "End":
        e.preventDefault();
        nextIndex = visibleTabs.length - 1;
        step = -1;
        break;
      default:
        return;
    }
    let target = visibleTabs[nextIndex];
    let safety = visibleTabs.length;
    while (target && (target.disabled || target.locked) && safety > 0) {
      nextIndex = (nextIndex + step + visibleTabs.length) % visibleTabs.length;
      target = visibleTabs[nextIndex];
      safety -= 1;
    }
    if (target && !target.disabled && !target.locked) onChange?.(target.id);
  }
  return /* @__PURE__ */ jsxs58(
    "div",
    {
      role: "tablist",
      "aria-label": ariaLabel,
      "aria-orientation": "horizontal",
      className: clsx2(
        "relative border-b",
        "border-[var(--neutral-200,#e5e7eb)]",
        className
      ),
      children: [
        canScrollLeft && /* @__PURE__ */ jsxs58(Fragment10, { children: [
          /* @__PURE__ */ jsx72(
            "div",
            {
              "aria-hidden": true,
              className: "absolute left-0 top-0 bottom-px w-8 bg-gradient-to-r from-[var(--background,#ffffff)] to-transparent pointer-events-none z-10"
            }
          ),
          /* @__PURE__ */ jsx72(
            "button",
            {
              type: "button",
              "aria-label": "Scroll tabs left",
              onClick: () => scrollByDirection("left"),
              className: "absolute left-0 top-0 bottom-px z-20 inline-flex items-center justify-center w-9 min-h-[44px] text-[var(--neutral-500,#6b7280)] hover:text-[var(--neutral-900,#111827)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary,#2563eb)]",
              children: /* @__PURE__ */ jsx72(NavArrowLeft2, { "aria-hidden": true, width: 20, height: 20 })
            }
          )
        ] }),
        canScrollRight && /* @__PURE__ */ jsxs58(Fragment10, { children: [
          /* @__PURE__ */ jsx72(
            "div",
            {
              "aria-hidden": true,
              className: "absolute right-0 top-0 bottom-px w-8 bg-gradient-to-l from-[var(--background,#ffffff)] to-transparent pointer-events-none z-10"
            }
          ),
          /* @__PURE__ */ jsx72(
            "button",
            {
              type: "button",
              "aria-label": "Scroll tabs right",
              onClick: () => scrollByDirection("right"),
              className: "absolute right-0 top-0 bottom-px z-20 inline-flex items-center justify-center w-9 min-h-[44px] text-[var(--neutral-500,#6b7280)] hover:text-[var(--neutral-900,#111827)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary,#2563eb)]",
              children: /* @__PURE__ */ jsx72(NavArrowRight2, { "aria-hidden": true, width: 20, height: 20 })
            }
          )
        ] }),
        /* @__PURE__ */ jsx72(
          "div",
          {
            ref: scrollRef,
            className: "flex gap-2 sm:gap-4 md:gap-6 -mb-px overflow-x-auto no-scrollbar px-1 -mx-1",
            children: visibleTabs.map((tab) => {
              const isLocked = tab.locked === true;
              const isActive = !isLocked && tab.id === activeTab;
              const tabClassName = clsx2(
                "inline-flex items-center gap-2",
                "pb-3 pt-3 px-1",
                "text-xs sm:text-sm",
                "border-b-2 transition-colors",
                "whitespace-nowrap flex-shrink-0",
                "min-h-[44px]",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary,#2563eb)]",
                isActive ? "border-[var(--brand-primary,#2563eb)] text-[var(--neutral-900,#111827)] font-semibold" : "border-transparent text-[var(--neutral-500,#6b7280)] hover:text-[var(--neutral-700,#374151)] font-medium",
                tab.disabled && "opacity-40 cursor-not-allowed pointer-events-none"
              );
              const inner = /* @__PURE__ */ jsxs58(Fragment10, { children: [
                tab.icon && /* @__PURE__ */ jsx72(
                  "span",
                  {
                    "aria-hidden": true,
                    className: clsx2(
                      "inline-flex shrink-0",
                      isActive && "[&>svg]:stroke-[2]"
                    ),
                    children: tab.icon
                  }
                ),
                /* @__PURE__ */ jsx72("span", { children: tab.label }),
                isLocked && /* @__PURE__ */ jsx72(LockedBadge, { label: tab.lockedLabel ?? "Locked", size: "sm" }),
                typeof tab.count === "number" && tab.count > 0 && /* @__PURE__ */ jsx72(
                  "span",
                  {
                    className: clsx2(
                      "inline-flex items-center justify-center",
                      "rounded-full px-1.5 min-w-[20px] h-5 text-[10px]",
                      isActive ? "bg-[var(--brand-primary,#2563eb)] text-white" : "bg-[var(--neutral-100,#f3f4f6)] text-[var(--neutral-700,#374151)]"
                    ),
                    "aria-label": `${tab.count} pending`,
                    children: tab.count
                  }
                )
              ] });
              if (isLocked) {
                return /* @__PURE__ */ jsx72(
                  "button",
                  {
                    ...guideAttrs2(tab),
                    role: "tab",
                    type: "button",
                    id: `tab-${tab.id}`,
                    "aria-selected": false,
                    "data-locked": "true",
                    tabIndex: 0,
                    disabled: tab.disabled,
                    onClick: () => !tab.disabled && tab.onLockedClick?.(),
                    onKeyDown: handleKeyDown,
                    className: tabClassName,
                    children: inner
                  },
                  tab.id
                );
              }
              if (tab.href && !tab.disabled) {
                return /* @__PURE__ */ jsx72(
                  Link4,
                  {
                    ...guideAttrs2(tab),
                    href: tab.href,
                    scroll: false,
                    replace: tab.replace ?? false,
                    role: "tab",
                    id: `tab-${tab.id}`,
                    "aria-selected": isActive,
                    "aria-controls": `tabpanel-${tab.id}`,
                    tabIndex: isActive ? 0 : -1,
                    onClick: () => onChange?.(tab.id),
                    onKeyDown: handleKeyDown,
                    className: tabClassName,
                    children: inner
                  },
                  tab.id
                );
              }
              return /* @__PURE__ */ jsx72(
                "button",
                {
                  ...guideAttrs2(tab),
                  role: "tab",
                  type: "button",
                  id: `tab-${tab.id}`,
                  "aria-selected": isActive,
                  "aria-controls": `tabpanel-${tab.id}`,
                  tabIndex: isActive ? 0 : -1,
                  disabled: tab.disabled,
                  onClick: () => !tab.disabled && onChange?.(tab.id),
                  onKeyDown: handleKeyDown,
                  className: tabClassName,
                  children: inner
                },
                tab.id
              );
            })
          }
        )
      ]
    }
  );
}

// src/components/locked-feature-banner/LockedFeatureBanner.tsx
import * as React36 from "react";
import { Lock as Lock3 } from "iconoir-react";

// src/components/locked-feature-banner/actions.tsx
import { jsx as jsx73, jsxs as jsxs59 } from "react/jsx-runtime";
function emitLockedEvent(onEvent, event, seam, source) {
  if (!onEvent) return;
  try {
    onEvent(event, seam);
  } catch (err) {
    console.error(`[${source}] onEvent threw`, { event, seam, err });
  }
}
var LOCKED_PRIMARY_CLASS = "inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-4 rounded-md text-sm font-semibold text-center no-underline transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2";
var LOCKED_PRIMARY_STYLE = {
  backgroundColor: "var(--brand-primary, #3B5998)",
  color: "var(--brand-primary-foreground, #FFFFFF)"
};
var LOCKED_SECONDARY_CLASS = "inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-4 rounded-md text-sm font-semibold text-center no-underline border transition-colors hover:bg-[var(--neutral-50,#FAFBFC)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] focus-visible:ring-offset-2";
var LOCKED_SECONDARY_STYLE = {
  borderColor: "var(--card-border, #D1D5DB)",
  color: "var(--neutral-700, #434B52)",
  backgroundColor: "var(--card-background, #FFFFFF)"
};
var SR_ONLY = "sr-only";
function LockedActions({ primary, learnMore, seam, onEvent, source, stacked = false, className }) {
  const primaryEl = typeof primary.href === "string" && primary.href !== "" ? /* @__PURE__ */ jsx73(
    "a",
    {
      href: primary.href,
      className: LOCKED_PRIMARY_CLASS,
      style: LOCKED_PRIMARY_STYLE,
      onClick: (event) => {
        emitLockedEvent(onEvent, "clicked", seam, source);
        primary.onClick?.(event);
      },
      children: primary.label
    }
  ) : /* @__PURE__ */ jsx73(
    "button",
    {
      type: "button",
      className: LOCKED_PRIMARY_CLASS,
      style: LOCKED_PRIMARY_STYLE,
      onClick: (event) => {
        emitLockedEvent(onEvent, "clicked", seam, source);
        primary.onClick?.(event);
      },
      children: primary.label
    }
  );
  const hint = learnMore?.newTabHint ?? "(opens in a new tab)";
  return /* @__PURE__ */ jsxs59("div", { className: cn("flex flex-wrap gap-2", stacked ? "flex-col items-stretch" : "items-center", className), children: [
    primaryEl,
    learnMore ? /* @__PURE__ */ jsxs59(
      "a",
      {
        href: learnMore.href,
        target: "_blank",
        rel: "noopener noreferrer",
        className: LOCKED_SECONDARY_CLASS,
        style: LOCKED_SECONDARY_STYLE,
        onClick: () => emitLockedEvent(onEvent, "clicked", seam, source),
        children: [
          learnMore.label,
          hint !== "" ? /* @__PURE__ */ jsxs59("span", { className: SR_ONLY, children: [
            " ",
            hint
          ] }) : null
        ]
      }
    ) : null
  ] });
}

// src/components/locked-feature-banner/LockedFeatureBanner.tsx
import { jsx as jsx74, jsxs as jsxs60 } from "react/jsx-runtime";
var VARIANT_CLASS = {
  page: "flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5",
  section: "flex-col items-start gap-3 p-4 sm:flex-row sm:items-center",
  card: "flex-col items-start gap-3 p-3"
};
function LockedFeatureBanner({ title, body, variant, primary, learnMore, seam, onEvent, className }) {
  const titleId = React36.useId();
  const rootRef = React36.useRef(null);
  const onEventRef = React36.useRef(onEvent);
  onEventRef.current = onEvent;
  const seamRef = React36.useRef(seam);
  seamRef.current = seam;
  const shownRef = React36.useRef(false);
  React36.useEffect(() => {
    const fireShown = () => {
      if (shownRef.current) return;
      shownRef.current = true;
      emitLockedEvent(onEventRef.current, "shown", seamRef.current, "LockedFeatureBanner");
    };
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      fireShown();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        fireShown();
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return /* @__PURE__ */ jsxs60(
    "div",
    {
      ref: rootRef,
      role: "note",
      "aria-labelledby": titleId,
      "data-seam": seam,
      "data-variant": variant,
      className: cn("flex w-full min-w-0 rounded-xl border", VARIANT_CLASS[variant], className),
      style: {
        backgroundColor: "var(--warning-light, rgba(212, 168, 75, 0.15))",
        borderColor: "color-mix(in srgb, var(--warning, #D4A84B) 45%, transparent)",
        color: "var(--foreground, #2D3339)"
      },
      children: [
        /* @__PURE__ */ jsx74(
          Lock3,
          {
            "aria-hidden": "true",
            width: variant === "card" ? 20 : 26,
            height: variant === "card" ? 20 : 26,
            className: "shrink-0",
            style: { color: "var(--warning, #D4A84B)" }
          }
        ),
        /* @__PURE__ */ jsxs60("p", { className: "m-0 min-w-0 flex-1 text-sm [overflow-wrap:anywhere]", children: [
          /* @__PURE__ */ jsx74("strong", { id: titleId, className: "font-semibold", children: title }),
          " ",
          body
        ] }),
        /* @__PURE__ */ jsx74(
          LockedActions,
          {
            primary,
            learnMore,
            seam,
            onEvent,
            source: "LockedFeatureBanner",
            stacked: variant === "card",
            className: variant === "card" ? "w-full" : "shrink-0"
          }
        )
      ]
    }
  );
}

// src/components/locked-feature-dialog/LockedFeatureDialog.tsx
import * as React37 from "react";
import * as DialogPrimitive4 from "@radix-ui/react-dialog";
import { Xmark as Xmark4 } from "iconoir-react";
import { jsx as jsx75, jsxs as jsxs61 } from "react/jsx-runtime";
function LockedFeatureDialog({
  open,
  onClose,
  eyebrow,
  title,
  body,
  primary,
  learnMore,
  seam,
  onEvent,
  closeLabel = "Close",
  className
}) {
  const returnFocusRef = React37.useRef(null);
  const onEventRef = React37.useRef(onEvent);
  onEventRef.current = onEvent;
  const onCloseRef = React37.useRef(onClose);
  onCloseRef.current = onClose;
  const shownForOpenRef = React37.useRef(false);
  React37.useEffect(() => {
    if (open && !shownForOpenRef.current) {
      shownForOpenRef.current = true;
      emitLockedEvent(onEventRef.current, "shown", seam, "LockedFeatureDialog");
    }
    if (!open) shownForOpenRef.current = false;
  }, [open, seam]);
  const dismiss = React37.useCallback(() => {
    emitLockedEvent(onEventRef.current, "dismissed", seam, "LockedFeatureDialog");
    onCloseRef.current();
  }, [seam]);
  return /* @__PURE__ */ jsx75(
    DialogPrimitive4.Root,
    {
      open,
      onOpenChange: (next) => {
        if (!next) dismiss();
      },
      children: /* @__PURE__ */ jsxs61(DialogPrimitive4.Portal, { children: [
        /* @__PURE__ */ jsx75(
          DialogPrimitive4.Overlay,
          {
            "data-testid": "locked-feature-dialog-backdrop",
            className: "fixed inset-0",
            style: {
              zIndex: "var(--z-modal, 50)",
              backgroundColor: "color-mix(in srgb, var(--neutral-900, #2D3339) 50%, transparent)"
            }
          }
        ),
        /* @__PURE__ */ jsxs61(
          DialogPrimitive4.Content,
          {
            "aria-modal": "true",
            "data-seam": seam,
            onOpenAutoFocus: () => {
              const active = typeof document !== "undefined" ? document.activeElement : null;
              returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
            },
            onCloseAutoFocus: (event) => {
              event.preventDefault();
              const el = returnFocusRef.current;
              returnFocusRef.current = null;
              if (el && el.isConnected) el.focus();
            },
            className: cn(
              "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto overflow-x-hidden rounded-2xl shadow-lg outline-none",
              className
            ),
            style: {
              zIndex: "var(--z-modal, 50)",
              backgroundColor: "var(--card-background, #FFFFFF)",
              color: "var(--foreground, #2D3339)"
            },
            children: [
              /* @__PURE__ */ jsx75(
                "div",
                {
                  className: "flex items-center justify-end px-2 py-1",
                  style: { backgroundColor: "var(--brand-primary, #3B5998)", color: "var(--brand-primary-foreground, #FFFFFF)" },
                  children: /* @__PURE__ */ jsx75(
                    "button",
                    {
                      type: "button",
                      "aria-label": closeLabel,
                      onClick: dismiss,
                      className: "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary-foreground,#FFFFFF)]",
                      style: { color: "inherit", backgroundColor: "transparent" },
                      children: /* @__PURE__ */ jsx75(Xmark4, { "aria-hidden": "true", width: 22, height: 22 })
                    }
                  )
                }
              ),
              /* @__PURE__ */ jsxs61("div", { className: "space-y-3 p-5 sm:p-6", children: [
                eyebrow ? /* @__PURE__ */ jsx75("p", { className: "m-0 text-xs font-extrabold uppercase tracking-widest", style: { color: "var(--brand-accent, #C9785D)" }, children: eyebrow }) : null,
                /* @__PURE__ */ jsx75(DialogPrimitive4.Title, { className: "m-0 text-2xl font-bold leading-tight [overflow-wrap:anywhere]", children: title }),
                /* @__PURE__ */ jsx75(DialogPrimitive4.Description, { asChild: true, children: /* @__PURE__ */ jsx75("div", { className: "text-base [overflow-wrap:anywhere]", style: { color: "var(--neutral-700, #434B52)" }, children: body }) }),
                /* @__PURE__ */ jsx75(
                  LockedActions,
                  {
                    primary,
                    learnMore,
                    seam,
                    onEvent,
                    source: "LockedFeatureDialog",
                    className: "pt-2"
                  }
                )
              ] })
            ]
          }
        )
      ] })
    }
  );
}

// src/components/preview-frame/PreviewFrame.tsx
import * as React38 from "react";
import { jsx as jsx76, jsxs as jsxs62 } from "react/jsx-runtime";
var PREVIEW_BLOCKED_HINT_MS = 2600;
var TEXT_LIKE = /* @__PURE__ */ new Set(["", "text", "search", "email", "url", "tel", "password", "number"]);
var NOT_A_VALUE = /* @__PURE__ */ new Set(["button", "submit", "reset", "image", "hidden"]);
var FOCUSABLE = 'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable=""], [contenteditable="true"]';
var EDITABLE_HOST = '[contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]';
var isEditable = (el) => el.isContentEditable === true || el.closest(EDITABLE_HOST) !== null;
function valueControl(target) {
  if (!(target instanceof HTMLElement)) return null;
  if (target instanceof HTMLOptionElement || target instanceof HTMLOptGroupElement) return target.closest("select");
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return target;
  if (target instanceof HTMLInputElement) return NOT_A_VALUE.has(target.type) ? null : target;
  if (isEditable(target)) return target.closest(EDITABLE_HOST) ?? target;
  return null;
}
var isTextLike = (el) => el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement && TEXT_LIKE.has(el.type) || isEditable(el);
var NAV_KEYS = /* @__PURE__ */ new Set(["Tab", "Shift", "Escape", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", "Alt", "Control", "Meta", "CapsLock"]);
var MODIFIER_ONLY = /* @__PURE__ */ new Set(["Alt", "AltGraph", "Control", "Meta", "Shift", "CapsLock", "Fn", "OS", "Hyper", "Super"]);
var MODIFIED_EDIT_KEYS = /* @__PURE__ */ new Set(["Backspace", "Delete", "Enter", "x", "v", "z", "y", "b", "i", "u"]);
var MODIFIED_PICK_KEYS = /* @__PURE__ */ new Set(["a", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
function modifiedKeyAllowed(key, textLike) {
  if (MODIFIER_ONLY.has(key)) return true;
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (MODIFIED_EDIT_KEYS.has(k)) return false;
  return textLike || !MODIFIED_PICK_KEYS.has(k);
}
function markReadOnly(root) {
  root.querySelectorAll("input, textarea, select").forEach((el) => {
    if (el instanceof HTMLInputElement && NOT_A_VALUE.has(el.type)) return;
    if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && !el.readOnly) el.readOnly = true;
    el.setAttribute("aria-readonly", "true");
  });
}
function snapshotNodes(node) {
  if (node instanceof CharacterData) return { node, data: node.data };
  return { node, children: Array.from(node.childNodes, snapshotNodes) };
}
function restoreNodes(snap) {
  const { node } = snap;
  if (snap.data !== void 0) {
    if (node instanceof CharacterData && node.data !== snap.data) node.data = snap.data;
    return;
  }
  const kids = snap.children ?? [];
  const now = node.childNodes;
  if (now.length !== kids.length || kids.some((c, i) => now[i] !== c.node)) {
    node.replaceChildren(...kids.map((c) => c.node));
  }
  kids.forEach(restoreNodes);
}
function snapshotOf(el) {
  if (el instanceof HTMLSelectElement) {
    return { kind: "select", selectedIndex: el.selectedIndex, selected: Array.from(el.options, (o) => o.selected) };
  }
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    return { kind: "field", value: el.value, checked: el instanceof HTMLInputElement ? el.checked : false };
  }
  if (isEditable(el)) return { kind: "editable", nodes: snapshotNodes(el) };
  return null;
}
function restoreSnapshot(el, snap) {
  if (snap.kind === "select") {
    if (!(el instanceof HTMLSelectElement)) return;
    if (!el.multiple) {
      if (el.selectedIndex !== snap.selectedIndex) el.selectedIndex = snap.selectedIndex;
      return;
    }
    Array.from(el.options).forEach((o, i) => {
      const want = snap.selected[i] === true;
      if (o.selected !== want) o.selected = want;
    });
    return;
  }
  if (snap.kind === "editable") {
    restoreNodes(snap.nodes);
    return;
  }
  if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
    if (el.checked !== snap.checked) el.checked = snap.checked;
    return;
  }
  if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && el.value !== snap.value) el.value = snap.value;
}
function radioGroup(root, el) {
  if (!el.name) return [el];
  return Array.from(root.querySelectorAll('input[type="radio"]')).filter((r) => r.name === el.name && r.form === el.form);
}
var STARTS_ATTEMPT = /* @__PURE__ */ new Set(["mousedown", "keydown", "paste", "cut", "drop", "submit", "reset"]);
var PHASE_RANK = { click: 1, beforeinput: 2, input: 3, change: 4 };
function continuesAttempt(attempt, type, target, repeat) {
  if (!attempt || attempt.target !== target) return false;
  if (type === "keydown") return repeat && attempt.phases.has("keydown");
  if (STARTS_ATTEMPT.has(type)) return false;
  const rank = PHASE_RANK[type];
  if (rank === void 0) return false;
  if (type === "click") return attempt.phases.has("mousedown");
  if (type === "beforeinput") {
    return attempt.rank <= rank && Array.from(attempt.phases).some((p) => STARTS_ATTEMPT.has(p));
  }
  return rank > attempt.rank;
}
var PREV_TABINDEX = "data-preview-prev-tabindex";
function unfocusable(root) {
  root.querySelectorAll(FOCUSABLE).forEach((el) => {
    if (!el.hasAttribute(PREV_TABINDEX)) el.setAttribute(PREV_TABINDEX, el.getAttribute("tabindex") ?? "");
    el.setAttribute("tabindex", "-1");
  });
}
function restoreFocusable(root) {
  root.querySelectorAll(`[${PREV_TABINDEX}]`).forEach((el) => {
    const prev = el.getAttribute(PREV_TABINDEX);
    if (prev === null || prev === "") el.removeAttribute("tabindex");
    else el.setAttribute("tabindex", prev);
    el.removeAttribute(PREV_TABINDEX);
  });
}
function PreviewFrame({ children, mode = "sample", sampleLabel, blockedHint, onBlockedInteract, className }) {
  const labelId = React38.useId();
  const contentRef = React38.useRef(null);
  const [hintOn, setHintOn] = React38.useState(false);
  const hintTimer = React38.useRef(null);
  const onBlockedRef = React38.useRef(onBlockedInteract);
  onBlockedRef.current = onBlockedInteract;
  const snapshots = React38.useRef(/* @__PURE__ */ new WeakMap());
  const attempt = React38.useRef(null);
  const radioBefore = React38.useRef(null);
  const radioTimer = React38.useRef(null);
  const block = (event, target) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === "input" || event.type === "change") {
      const snap = snapshots.current.get(target);
      if (snap) restoreSnapshot(target, snap);
    }
    if (event.type === "click" && target instanceof HTMLInputElement && target.type === "radio") {
      const before = radioBefore.current;
      if (radioTimer.current) clearTimeout(radioTimer.current);
      radioTimer.current = setTimeout(() => {
        radioTimer.current = null;
        if (!before || !before.group.includes(target)) return;
        for (const r of before.group) {
          const want = r === before.checked;
          if (r.checked !== want) r.checked = want;
        }
      }, 0);
    }
    const repeat = "repeat" in event && event.repeat === true;
    const current = attempt.current;
    if (current && continuesAttempt(current, event.type, target, repeat)) {
      current.phases.add(event.type);
      current.rank = Math.max(current.rank, PHASE_RANK[event.type] ?? 0);
      return;
    }
    attempt.current = { target, phases: /* @__PURE__ */ new Set([event.type]), rank: PHASE_RANK[event.type] ?? 0 };
    if (blockedHint) {
      setHintOn(true);
      if (hintTimer.current) clearTimeout(hintTimer.current);
      hintTimer.current = setTimeout(() => {
        hintTimer.current = null;
        setHintOn(false);
      }, PREVIEW_BLOCKED_HINT_MS);
    }
    try {
      onBlockedRef.current?.(target);
    } catch (err) {
      console.error("[PreviewFrame] onBlockedInteract threw", err);
    }
  };
  const blockRef = React38.useRef(block);
  blockRef.current = block;
  React38.useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const greyed = mode === "greyed";
    const remember2 = () => root.querySelectorAll(`input, textarea, select, ${EDITABLE_HOST}`).forEach((el) => {
      if (snapshots.current.has(el)) return;
      const snap = snapshotOf(el);
      if (snap) snapshots.current.set(el, snap);
    });
    const apply = greyed ? () => unfocusable(root) : () => {
      markReadOnly(root);
      remember2();
    };
    const beforeInput = (event) => {
      const el = valueControl(event.target);
      if (el) blockRef.current(event, el);
    };
    if (greyed) root.setAttribute("inert", "");
    else root.addEventListener("beforeinput", beforeInput, true);
    apply();
    const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(apply);
    observer?.observe(root, { childList: true, subtree: true });
    return () => {
      observer?.disconnect();
      root.removeEventListener("beforeinput", beforeInput, true);
      if (greyed) {
        root.removeAttribute("inert");
        restoreFocusable(root);
      }
    };
  }, [mode]);
  React38.useEffect(
    () => () => {
      if (hintTimer.current) clearTimeout(hintTimer.current);
      if (radioTimer.current) clearTimeout(radioTimer.current);
    },
    []
  );
  if (mode === "greyed") {
    return /* @__PURE__ */ jsx76("div", { "data-mode": "greyed", className: cn("relative w-full min-w-0 overflow-hidden", className), children: /* @__PURE__ */ jsx76(
      "div",
      {
        ref: contentRef,
        "aria-hidden": "true",
        className: "pointer-events-none select-none",
        style: { opacity: 0.45, filter: "grayscale(1)" },
        children
      }
    ) });
  }
  const keyDown = (event) => {
    if (!event.repeat) attempt.current = null;
    const el = valueControl(event.target);
    if (!el) return;
    if (event.metaKey || event.ctrlKey) {
      if (!modifiedKeyAllowed(event.key, isTextLike(el))) block(event, el);
      return;
    }
    if (isTextLike(el) && NAV_KEYS.has(event.key)) return;
    if (!isTextLike(el) && (event.key === "Tab" || event.key === "Shift" || event.key === "Escape")) return;
    block(event, el);
  };
  const editAttempt = (event) => {
    const el = valueControl(event.target);
    if (el) block(event, el);
  };
  const pointerAttempt = (event) => {
    const el = valueControl(event.target);
    if (el && !isTextLike(el)) block(event, el);
  };
  const remember = (event) => {
    const el = valueControl(event.target);
    if (!el) return;
    const snap = snapshotOf(el);
    if (snap) snapshots.current.set(el, snap);
    const root = contentRef.current;
    if (root && el instanceof HTMLInputElement && el.type === "radio") {
      const group = radioGroup(root, el);
      radioBefore.current = { group, checked: group.find((r) => r.checked) ?? null };
    }
  };
  const pressAttempt = (event) => {
    attempt.current = null;
    remember(event);
    pointerAttempt(event);
  };
  return /* @__PURE__ */ jsxs62(
    "div",
    {
      role: "group",
      "data-mode": "sample",
      "aria-describedby": sampleLabel ? labelId : void 0,
      className: cn("relative w-full min-w-0", className),
      children: [
        sampleLabel ? /* @__PURE__ */ jsx76(
          "p",
          {
            id: labelId,
            className: "m-0 mb-2 text-[11px] font-bold uppercase tracking-widest",
            style: { color: "var(--neutral-500, #646F77)" },
            children: sampleLabel
          }
        ) : null,
        /* @__PURE__ */ jsx76(
          "div",
          {
            ref: contentRef,
            className: "min-w-0",
            onFocusCapture: remember,
            onPointerDownCapture: remember,
            onKeyDownCapture: keyDown,
            onBeforeInputCapture: editAttempt,
            onInputCapture: editAttempt,
            onChangeCapture: editAttempt,
            onPasteCapture: editAttempt,
            onCutCapture: editAttempt,
            onDropCapture: editAttempt,
            onMouseDownCapture: pressAttempt,
            onClickCapture: pointerAttempt,
            onSubmitCapture: (event) => block(event, event.target),
            onResetCapture: (event) => block(event, event.target),
            children
          }
        ),
        /* @__PURE__ */ jsx76(
          "p",
          {
            role: "status",
            "aria-live": "polite",
            className: cn("m-0 mt-2 text-sm", hintOn && blockedHint ? "" : "sr-only"),
            style: { color: "var(--neutral-700, #434B52)" },
            children: hintOn && blockedHint ? blockedHint : ""
          }
        )
      ]
    }
  );
}

// src/components/setup-progress-card/SetupProgressCard.tsx
import * as React39 from "react";
import { Check as Check6 } from "iconoir-react";
import { Fragment as Fragment11, jsx as jsx77, jsxs as jsxs63 } from "react/jsx-runtime";
var defaultProgressText = (done, total) => `${done} of ${total} done`;
function SetupProgressCard({
  title,
  steps,
  compact = false,
  hideWhenComplete = true,
  progressText = defaultProgressText,
  doneLabel = "done",
  notDoneLabel = "not done",
  className
}) {
  const titleId = React39.useId();
  const list = Array.isArray(steps) ? steps : [];
  const total = list.length;
  const done = list.filter((s) => s.done === true).length;
  if (hideWhenComplete && done === total) return null;
  const pct2 = total === 0 ? 0 : Math.round(done / total * 100);
  return /* @__PURE__ */ jsxs63(
    "section",
    {
      "aria-labelledby": titleId,
      "data-compact": compact ? "true" : void 0,
      className: cn("w-full min-w-0 rounded-2xl border", compact ? "p-4" : "p-5", className),
      style: {
        backgroundColor: "var(--card-background, #FFFFFF)",
        borderColor: "var(--card-border, #D1D5DB)",
        color: "var(--foreground, #2D3339)"
      },
      children: [
        /* @__PURE__ */ jsxs63("div", { className: "flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1", children: [
          /* @__PURE__ */ jsx77("h3", { id: titleId, className: cn("m-0 font-bold", compact ? "text-base" : "text-lg"), children: title }),
          /* @__PURE__ */ jsx77("p", { "aria-live": "polite", className: "m-0 text-sm font-semibold", style: { color: "var(--neutral-700, #434B52)" }, children: progressText(done, total) })
        ] }),
        /* @__PURE__ */ jsx77(
          "div",
          {
            role: "progressbar",
            "aria-labelledby": titleId,
            "aria-valuemin": 0,
            "aria-valuemax": total,
            "aria-valuenow": done,
            className: "mt-3 h-2 w-full overflow-hidden rounded-full",
            style: { backgroundColor: "var(--neutral-200, #BCC3CA)" },
            children: /* @__PURE__ */ jsx77("div", { className: "h-full rounded-full", style: { width: `${pct2}%`, backgroundColor: "var(--success, #6B9080)" } })
          }
        ),
        /* @__PURE__ */ jsx77("ul", { className: cn("m-0 mt-2 grid list-none grid-cols-1 p-0", compact ? "" : "md:grid-cols-2 md:gap-x-7"), children: list.map((step, i) => {
          const isDone = step.done === true;
          return /* @__PURE__ */ jsxs63(
            "li",
            {
              "data-done": isDone ? "true" : "false",
              className: "flex min-w-0 items-start gap-3 border-b py-3",
              style: { borderColor: "var(--neutral-100, #D1D5DB)" },
              children: [
                /* @__PURE__ */ jsx77(
                  "span",
                  {
                    role: "img",
                    "aria-label": isDone ? doneLabel : notDoneLabel,
                    "data-setup-mark": "",
                    className: "mt-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2",
                    style: isDone ? { backgroundColor: "var(--success, #6B9080)", borderColor: "var(--success, #6B9080)", color: "var(--brand-primary-foreground, #FFFFFF)" } : { backgroundColor: "var(--card-background, #FFFFFF)", borderColor: "var(--neutral-400, #98A1AA)" },
                    children: isDone ? /* @__PURE__ */ jsx77(Check6, { "aria-hidden": "true", width: 16, height: 16 }) : null
                  }
                ),
                /* @__PURE__ */ jsxs63("div", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsx77(
                    "a",
                    {
                      href: step.href,
                      className: cn(
                        "inline-flex min-h-[44px] max-w-full items-center font-semibold no-underline hover:underline [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3B5998)] rounded-sm",
                        isDone ? "line-through" : ""
                      ),
                      style: { color: isDone ? "var(--neutral-600, #525B62)" : "var(--brand-primary, #3B5998)" },
                      children: step.label
                    }
                  ),
                  compact ? null : /* @__PURE__ */ jsxs63(Fragment11, { children: [
                    /* @__PURE__ */ jsx77("p", { className: "m-0 text-sm [overflow-wrap:anywhere]", style: { color: "var(--neutral-600, #525B62)" }, children: step.where }),
                    /* @__PURE__ */ jsx77("p", { className: "m-0 mt-1 text-xs [overflow-wrap:anywhere]", style: { color: "var(--neutral-500, #646F77)" }, children: step.rule })
                  ] })
                ] })
              ]
            },
            step.id || `step-${i}`
          );
        }) })
      ]
    }
  );
}

// src/components/dropdown-menu/DropdownMenu.tsx
import * as React40 from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";

// src/lib/floating-surface.ts
var floatingSurfaceClasses = "relative z-50 rounded-md border shadow-md outline-none bg-[var(--card-background,#ffffff)] border-[var(--neutral-200,#bcc3ca)] text-[var(--foreground,#2d3339)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0";
var floatingTriggerClasses = "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3b5998)]/20 disabled:cursor-not-allowed disabled:opacity-50";

// src/components/dropdown-menu/DropdownMenu.tsx
import { Fragment as Fragment12, jsx as jsx78, jsxs as jsxs64 } from "react/jsx-runtime";
var DropdownMenu = DropdownMenuPrimitive.Root;
var DropdownMenuGroup = DropdownMenuPrimitive.Group;
var DropdownMenuPortal = DropdownMenuPrimitive.Portal;
var DropdownMenuTrigger = React40.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx78(DropdownMenuPrimitive.Trigger, { ref, className: cn(floatingTriggerClasses, className), ...props })
);
DropdownMenuTrigger.displayName = DropdownMenuPrimitive.Trigger.displayName;
var DropdownMenuContent = React40.forwardRef(
  ({ className, sideOffset = 4, collisionPadding = 16, ...props }, ref) => /* @__PURE__ */ jsx78(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx78(
    DropdownMenuPrimitive.Content,
    {
      ref,
      sideOffset,
      collisionPadding,
      className: cn(
        floatingSurfaceClasses,
        "min-w-[8rem] p-1 overflow-y-auto",
        "max-h-[var(--radix-dropdown-menu-content-available-height,24rem)]",
        "max-w-[var(--radix-dropdown-menu-content-available-width,calc(100vw-2rem))]",
        className
      ),
      ...props
    }
  ) })
);
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;
var DropdownMenuItem = React40.forwardRef(
  ({ className, children, disabled, disabledReason, onSelect, textValue, ...props }, ref) => {
    const reason = disabledReason?.trim() ? disabledReason.trim() : void 0;
    const locked = Boolean(disabled) || reason !== void 0;
    const baseId = React40.useId();
    const labelId = `${baseId}-label`;
    const reasonId = `${baseId}-reason`;
    const handleSelect = React40.useCallback(
      (event) => {
        if (locked) {
          event.preventDefault();
          return;
        }
        onSelect?.(event);
      },
      [locked, onSelect]
    );
    return /* @__PURE__ */ jsx78(
      DropdownMenuPrimitive.Item,
      {
        ref,
        ...props,
        disabled: false,
        onSelect: handleSelect,
        textValue: textValue ?? (typeof children === "string" ? children : void 0),
        "aria-disabled": locked ? true : void 0,
        "data-disabled": locked ? "" : void 0,
        "aria-labelledby": reason ? labelId : props["aria-labelledby"],
        "aria-describedby": reason ? reasonId : props["aria-describedby"],
        className: cn(
          "relative flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none",
          "text-[var(--foreground,#2d3339)]",
          "focus:bg-[var(--neutral-100,#d1d5db)] data-[highlighted]:bg-[var(--neutral-100,#d1d5db)]",
          "data-[disabled]:cursor-not-allowed",
          reason && "flex-col items-start justify-center gap-0.5",
          className
        ),
        children: reason ? /* @__PURE__ */ jsxs64(Fragment12, { children: [
          /* @__PURE__ */ jsx78("span", { id: labelId, className: "flex items-center gap-2 opacity-60", children }),
          /* @__PURE__ */ jsx78("span", { id: reasonId, className: "text-xs text-[var(--neutral-500,#646f77)]", children: reason })
        ] }) : /* @__PURE__ */ jsx78("span", { className: cn("flex items-center gap-2", locked && "opacity-60"), children })
      }
    );
  }
);
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;
var DropdownMenuLabel = React40.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx78(DropdownMenuPrimitive.Label, { ref, className: cn("px-2 py-1.5 text-xs text-[var(--neutral-500,#646f77)]", className), ...props })
);
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;
var DropdownMenuSeparator = React40.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx78(DropdownMenuPrimitive.Separator, { ref, className: cn("-mx-1 my-1 h-px bg-[var(--neutral-100,#d1d5db)]", className), ...props })
);
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

// src/components/popover/Popover.tsx
import * as React41 from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Xmark as Xmark5 } from "iconoir-react";
import { jsx as jsx79, jsxs as jsxs65 } from "react/jsx-runtime";
var Popover = PopoverPrimitive.Root;
var PopoverAnchor = PopoverPrimitive.Anchor;
var PopoverClose = PopoverPrimitive.Close;
var PopoverTrigger = React41.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx79(PopoverPrimitive.Trigger, { ref, className: cn(floatingTriggerClasses, className), ...props })
);
PopoverTrigger.displayName = PopoverPrimitive.Trigger.displayName;
var PopoverContent = React41.forwardRef(
  ({ className, children, align = "start", sideOffset = 4, collisionPadding = 16, showCloseButton = true, closeLabel = "Close", ...props }, ref) => /* @__PURE__ */ jsx79(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsxs65(
    PopoverPrimitive.Content,
    {
      ref,
      align,
      sideOffset,
      collisionPadding,
      className: cn(
        floatingSurfaceClasses,
        "w-72 p-4 overflow-y-auto",
        "max-w-[var(--radix-popover-content-available-width,calc(100vw-2rem))]",
        "max-h-[var(--radix-popover-content-available-height,24rem)]",
        showCloseButton && "pr-12",
        className
      ),
      ...props,
      children: [
        children,
        showCloseButton && /* @__PURE__ */ jsx79(
          PopoverPrimitive.Close,
          {
            "aria-label": closeLabel,
            className: cn(
              "absolute top-0 right-0 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md outline-none",
              "text-[var(--neutral-500,#646f77)] hover:text-[var(--foreground,#2d3339)]",
              "focus-visible:ring-2 focus-visible:ring-[var(--brand-primary,#3b5998)]/20"
            ),
            children: /* @__PURE__ */ jsx79(Xmark5, { className: "size-4", "aria-hidden": "true" })
          }
        )
      ]
    }
  ) })
);
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

// src/components/phone-input/PhoneInput.tsx
import * as React43 from "react";

// src/lib/formatted-input.ts
function digitsOnly(raw) {
  return raw.replace(/\D/g, "");
}
function usNationalDigits(raw) {
  let d = digitsOnly(raw);
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  return d.slice(0, 10);
}
function formatUsPhone(raw) {
  const d = usNationalDigits(raw);
  if (d.length === 0) return "";
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
function usPhoneToE164(raw) {
  const d = usNationalDigits(raw);
  return d.length === 10 ? `+1${d}` : null;
}
function formatDateDigits(raw) {
  const d = digitsOnly(raw).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}
function parseUsDate(raw) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return null;
  const month = Number(m[1]);
  const day = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || year < 1) return null;
  const leap = year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day > days) return null;
  return `${m[3]}-${m[1]}-${m[2]}`;
}
function isoDateToUs(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  return m ? `${m[2]}/${m[3]}/${m[1]}` : "";
}
function normalizeEmail(raw) {
  return raw.trim().toLowerCase();
}
function normalizeUrl(raw) {
  const t = raw.trim();
  if (t === "") return "";
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`;
}
function sanitizeDecimal(raw, maxDecimals) {
  const kept = raw.replace(/[^\d.]/g, "");
  const point = kept.indexOf(".");
  if (point === -1 || maxDecimals <= 0) return kept.replace(/\./g, "");
  const whole = kept.slice(0, point);
  const frac = kept.slice(point + 1).replace(/\./g, "").slice(0, maxDecimals);
  return `${whole}.${frac}`;
}
function formatCurrencyDisplay(sanitized) {
  if (sanitized === "") return "";
  const point = sanitized.indexOf(".");
  const whole = point === -1 ? sanitized : sanitized.slice(0, point);
  const rest = point === -1 ? "" : sanitized.slice(point);
  const trimmed = whole.replace(/^0+(?=\d)/, "");
  const grouped = (trimmed === "" ? "0" : trimmed).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${grouped}${rest}`;
}
function parseDecimal(sanitized) {
  if (!/\d/.test(sanitized)) return null;
  const n = Number(sanitized.endsWith(".") ? sanitized.slice(0, -1) : sanitized);
  return Number.isFinite(n) ? n : null;
}
function caretAfterFormat(rawBefore, caret, formatted, isSignificant = (c) => /\d/.test(c)) {
  let sig = 0;
  for (let i = 0; i < Math.min(caret, rawBefore.length); i += 1) if (isSignificant(rawBefore[i])) sig += 1;
  if (sig === 0) {
    const first = [...formatted].findIndex(isSignificant);
    return first === -1 ? formatted.length : first;
  }
  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (isSignificant(formatted[i])) {
      seen += 1;
      if (seen === sig) return i + 1;
    }
  }
  return formatted.length;
}

// src/components/formatted-input/useFormattedField.ts
import * as React42 from "react";
var DIGIT = (c) => /\d/.test(c);
function useFormattedField(opts, forwardedRef) {
  const { format, parse, toDisplay, value, defaultValue, onValueChange, onChange, onBlur, formatOnBlur } = opts;
  const isSignificant = opts.isSignificant ?? DIGIT;
  const [shown, setShown] = React42.useState(
    () => value !== void 0 ? toDisplay(value) : defaultValue !== void 0 ? toDisplay(defaultValue) : ""
  );
  const [blurred, setBlurred] = React42.useState(false);
  const innerRef = React42.useRef(null);
  const pendingCaret = React42.useRef(null);
  const lastEmitted = React42.useRef(value);
  const setRefs = React42.useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );
  React42.useEffect(() => {
    if (value === void 0) return;
    if (Object.is(value, lastEmitted.current)) return;
    lastEmitted.current = value;
    setShown(toDisplay(value));
  }, [value]);
  React42.useLayoutEffect(() => {
    const node = innerRef.current;
    if (node && pendingCaret.current !== null && document.activeElement === node && node.selectionStart !== null) {
      const at = Math.min(pendingCaret.current, node.value.length);
      node.setSelectionRange(at, at);
    }
    pendingCaret.current = null;
  }, [shown]);
  const emit = (next) => {
    const parsed = parse(next);
    lastEmitted.current = parsed;
    onValueChange?.(parsed);
  };
  const handleChange = (e) => {
    let raw = e.target.value;
    let caret = e.target.selectionStart ?? raw.length;
    const sigCount = (s) => [...s].filter(isSignificant).length;
    if (raw.length < shown.length && sigCount(raw) === sigCount(shown) && caret > 0) {
      let i = caret - 1;
      while (i >= 0 && !isSignificant(raw[i])) i -= 1;
      if (i >= 0) {
        raw = raw.slice(0, i) + raw.slice(i + 1);
        caret = i;
      }
    }
    const next = format(raw);
    pendingCaret.current = caretAfterFormat(raw, caret, next, isSignificant);
    setShown(next);
    setBlurred(false);
    emit(next);
    onChange?.(e);
  };
  const handleBlur = (e) => {
    setBlurred(true);
    if (formatOnBlur) {
      const next = formatOnBlur(shown);
      if (next !== shown) {
        setShown(next);
        emit(next);
      }
    }
    onBlur?.(e);
  };
  return { shown, blurred, ref: setRefs, onChange: handleChange, onBlur: handleBlur };
}
function useFieldId(id) {
  const generated = React42.useId();
  return id ?? `field-${generated.replace(/:/g, "")}`;
}
var FORMATTED_FIELD_CLASS = "h-11 min-h-[44px]";

// src/components/phone-input/PhoneInput.tsx
import { jsx as jsx80 } from "react/jsx-runtime";
var PhoneInput = React43.forwardRef(
  ({ value, defaultValue, onValueChange, onChange, onBlur, className, id, ...props }, ref) => {
    const field = useFormattedField(
      {
        format: formatUsPhone,
        parse: usPhoneToE164,
        toDisplay: (v) => formatUsPhone(v ?? ""),
        value,
        defaultValue,
        onValueChange,
        onChange,
        onBlur
      },
      ref
    );
    return /* @__PURE__ */ jsx80(
      Input,
      {
        ...props,
        id: useFieldId(id),
        ref: field.ref,
        type: "tel",
        inputMode: "tel",
        autoComplete: props.autoComplete ?? "tel-national",
        value: field.shown,
        onChange: field.onChange,
        onBlur: field.onBlur,
        className: cn(FORMATTED_FIELD_CLASS, className)
      }
    );
  }
);
PhoneInput.displayName = "PhoneInput";

// src/components/date-input/DateInput.tsx
import * as React44 from "react";
import { jsx as jsx81 } from "react/jsx-runtime";
var DateInput = React44.forwardRef(
  ({ value, defaultValue, onValueChange, onChange, onBlur, className, id, error, invalidMessage = "Enter a real date as MM/DD/YYYY", ...props }, ref) => {
    const field = useFormattedField(
      { format: formatDateDigits, parse: parseUsDate, toDisplay: isoDateToUs, value, defaultValue, onValueChange, onChange, onBlur },
      ref
    );
    const complete = field.shown.length === 10;
    const invalid = field.shown !== "" && parseUsDate(field.shown) === null && (complete || field.blurred);
    return /* @__PURE__ */ jsx81(
      Input,
      {
        ...props,
        id: useFieldId(id),
        ref: field.ref,
        type: "text",
        inputMode: "numeric",
        placeholder: props.placeholder ?? "MM/DD/YYYY",
        maxLength: 10,
        value: field.shown,
        onChange: field.onChange,
        onBlur: field.onBlur,
        error: error ?? (invalid ? invalidMessage : void 0),
        className: cn(FORMATTED_FIELD_CLASS, className)
      }
    );
  }
);
DateInput.displayName = "DateInput";

// src/components/email-input/EmailInput.tsx
import * as React45 from "react";
import { jsx as jsx82 } from "react/jsx-runtime";
var NOT_SPACE = (c) => !/\s/.test(c);
var EmailInput = React45.forwardRef(
  ({ value, defaultValue, onValueChange, onChange, onBlur, className, id, ...props }, ref) => {
    const field = useFormattedField(
      {
        format: (raw) => raw.replace(/\s/g, "").toLowerCase(),
        parse: (shown) => normalizeEmail(shown) || null,
        toDisplay: (v) => normalizeEmail(v ?? ""),
        isSignificant: NOT_SPACE,
        formatOnBlur: normalizeEmail,
        value,
        defaultValue,
        onValueChange,
        onChange,
        onBlur
      },
      ref
    );
    return /* @__PURE__ */ jsx82(
      Input,
      {
        ...props,
        id: useFieldId(id),
        ref: field.ref,
        type: "email",
        inputMode: "email",
        autoComplete: props.autoComplete ?? "email",
        autoCapitalize: "none",
        spellCheck: false,
        value: field.shown,
        onChange: field.onChange,
        onBlur: field.onBlur,
        className: cn(FORMATTED_FIELD_CLASS, className)
      }
    );
  }
);
EmailInput.displayName = "EmailInput";

// src/components/url-input/UrlInput.tsx
import * as React46 from "react";
import { jsx as jsx83 } from "react/jsx-runtime";
var NOT_SPACE2 = (c) => !/\s/.test(c);
var UrlInput = React46.forwardRef(
  ({ value, defaultValue, onValueChange, onChange, onBlur, className, id, ...props }, ref) => {
    const field = useFormattedField(
      {
        format: (raw) => raw.replace(/\s/g, ""),
        parse: (shown) => normalizeUrl(shown) || null,
        toDisplay: (v) => v ?? "",
        isSignificant: NOT_SPACE2,
        formatOnBlur: normalizeUrl,
        value,
        defaultValue,
        onValueChange,
        onChange,
        onBlur
      },
      ref
    );
    return /* @__PURE__ */ jsx83(
      Input,
      {
        ...props,
        id: useFieldId(id),
        ref: field.ref,
        type: "url",
        inputMode: "url",
        autoComplete: props.autoComplete ?? "url",
        autoCapitalize: "none",
        spellCheck: false,
        value: field.shown,
        onChange: field.onChange,
        onBlur: field.onBlur,
        className: cn(FORMATTED_FIELD_CLASS, className)
      }
    );
  }
);
UrlInput.displayName = "UrlInput";

// src/components/currency-input/CurrencyInput.tsx
import * as React47 from "react";
import { jsx as jsx84 } from "react/jsx-runtime";
var DIGIT_OR_POINT = (c) => /[\d.]/.test(c);
function dollarsToPlain(v, cents) {
  if (!Number.isFinite(v) || v < 0) return "";
  const fixed = v.toFixed(cents ? 2 : 0);
  return cents ? fixed.replace(/\.?0+$/, "") : fixed;
}
var CurrencyInput = React47.forwardRef(
  ({ value, defaultValue, onValueChange, onChange, onBlur, className, id, cents = true, ...props }, ref) => {
    const decimals = cents ? 2 : 0;
    const field = useFormattedField(
      {
        format: (raw) => formatCurrencyDisplay(sanitizeDecimal(raw, decimals)),
        parse: (shown) => parseDecimal(sanitizeDecimal(shown, decimals)),
        toDisplay: (v) => v === null ? "" : formatCurrencyDisplay(dollarsToPlain(v, cents)),
        isSignificant: DIGIT_OR_POINT,
        value,
        defaultValue,
        onValueChange,
        onChange,
        onBlur
      },
      ref
    );
    return /* @__PURE__ */ jsx84(
      Input,
      {
        ...props,
        id: useFieldId(id),
        ref: field.ref,
        type: "text",
        inputMode: "decimal",
        value: field.shown,
        onChange: field.onChange,
        onBlur: field.onBlur,
        className: cn(FORMATTED_FIELD_CLASS, className)
      }
    );
  }
);
CurrencyInput.displayName = "CurrencyInput";

// src/components/percent-input/PercentInput.tsx
import * as React48 from "react";
import { jsx as jsx85 } from "react/jsx-runtime";
var DIGIT_OR_POINT2 = (c) => /[\d.]/.test(c);
var PercentInput = React48.forwardRef(
  ({ value, defaultValue, onValueChange, onChange, onBlur, className, id, error, min = 0, max = 100, decimals = 3, rangeMessage, ...props }, ref) => {
    const inRange = (n) => n === null || n >= min && n <= max;
    const field = useFormattedField(
      {
        format: (raw) => sanitizeDecimal(raw, decimals),
        parse: (shown) => {
          const n = parseDecimal(shown);
          return n !== null && inRange(n) ? n : null;
        },
        toDisplay: (v) => v === null || !Number.isFinite(v) ? "" : String(v),
        isSignificant: DIGIT_OR_POINT2,
        value,
        defaultValue,
        onValueChange,
        onChange,
        onBlur
      },
      ref
    );
    const outOfRange = !inRange(parseDecimal(field.shown));
    return /* @__PURE__ */ jsx85(
      Input,
      {
        ...props,
        id: useFieldId(id),
        ref: field.ref,
        type: "text",
        inputMode: "decimal",
        value: field.shown,
        onChange: field.onChange,
        onBlur: field.onBlur,
        error: error ?? (outOfRange ? rangeMessage ?? `Enter a number from ${min} to ${max}` : void 0),
        rightIcon: /* @__PURE__ */ jsx85("span", { "data-percent-sign": true, "aria-hidden": "true", className: "text-sm text-[var(--neutral-500,#646F77)]", children: "%" }),
        className: cn(FORMATTED_FIELD_CLASS, className)
      }
    );
  }
);
PercentInput.displayName = "PercentInput";

// src/components/setup-guide/SetupGuide.tsx
import * as React50 from "react";
import { createPortal } from "react-dom";

// src/lib/corner-stack.ts
var occupants = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
var snapshot = null;
function recompute() {
  let top = null;
  for (const o of occupants.values()) {
    if (!top || o.fromBottom > top.fromBottom) top = o;
  }
  const same2 = top === snapshot || top !== null && snapshot !== null && top.fromBottom === snapshot.fromBottom && top.fromRight === snapshot.fromRight;
  if (same2) return;
  snapshot = top ? { ...top } : null;
  for (const l of Array.from(listeners)) {
    try {
      l();
    } catch (err) {
      console.error("[rello-ui.corner-stack] a listener threw", err);
    }
  }
}
function reportCornerOccupant(id, occupant) {
  const usable = occupant !== null && Number.isFinite(occupant.fromBottom) && Number.isFinite(occupant.fromRight) && occupant.fromBottom > 0 && occupant.fromRight > 0;
  if (usable) occupants.set(id, { fromBottom: occupant.fromBottom, fromRight: occupant.fromRight });
  else occupants.delete(id);
  recompute();
}
function subscribeCorner(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function cornerSnapshot() {
  return snapshot;
}
function serverCornerSnapshot() {
  return null;
}
function measureCornerOccupant(el) {
  if (!el || typeof window === "undefined") return null;
  try {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return null;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    return { fromBottom: vh - r.top, fromRight: vw - r.left };
  } catch (err) {
    console.error("[rello-ui.corner-stack] couldn't measure the corner widget", err);
    return null;
  }
}

// src/lib/setup-guide.ts
function setupMissingItems(step) {
  const raw = step.missing;
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const m of raw) {
    if (typeof m === "string") {
      if (m.trim() !== "") out.push({ label: m.trim() });
    } else if (m !== null && typeof m === "object" && typeof m.label === "string" && m.label.trim() !== "") {
      const field = m.field;
      out.push(typeof field === "string" && field.trim() !== "" ? { label: m.label.trim(), field } : { label: m.label.trim() });
    }
  }
  return out;
}
var SETUP_GUIDE_STATE_INITIAL = Object.freeze({
  version: 1,
  started: false,
  currentStepId: null,
  minimized: false,
  later: Object.freeze([])
});
var MAX_ID_LENGTH = 200;
var MAX_LATER = 200;
function freshInitial() {
  return { version: 1, started: false, currentStepId: null, minimized: false, later: [] };
}
function isId(v) {
  return typeof v === "string" && v.trim() !== "" && v.length <= MAX_ID_LENGTH;
}
function parseSetupGuideState(x) {
  try {
    if (x === null || typeof x !== "object" || Array.isArray(x)) return freshInitial();
    const o = x;
    if (o.version !== 1) return freshInitial();
    const later = [];
    if (Array.isArray(o.later)) {
      for (const id of o.later) {
        if (later.length >= MAX_LATER) break;
        if (isId(id) && !later.includes(id)) later.push(id);
      }
    }
    return {
      version: 1,
      started: typeof o.started === "boolean" ? o.started : false,
      currentStepId: isId(o.currentStepId) ? o.currentStepId : null,
      minimized: typeof o.minimized === "boolean" ? o.minimized : false,
      later,
      // S-32 (2703): kept only when exactly true; any other value is dropped (the key stays absent).
      ...o.closedEarly === true ? { closedEarly: true } : {}
    };
  } catch {
    return freshInitial();
  }
}
function validSetupSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps.filter((s) => s !== null && typeof s === "object" && isId(s.id));
}
function nextSetupStep(steps, state) {
  const list = validSetupSteps(steps);
  if (list.length === 0) return null;
  const st = parseSetupGuideState(state);
  const at = st.currentStepId === null ? -1 : list.findIndex((s) => s.id === st.currentStepId);
  const ordered = [];
  for (let n = 1; n <= list.length; n++) ordered.push(list[(at + n + list.length) % list.length]);
  const notDone = (s) => s.done !== true;
  const first = ordered.find((s) => notDone(s) && !st.later.includes(s.id));
  if (first) return first.id;
  const required = ordered.find((s) => s.required === true && notDone(s));
  return required ? required.id : null;
}

// src/components/way-there/way-there-parts.tsx
import * as React49 from "react";
import { jsx as jsx86 } from "react/jsx-runtime";
var NOTE_GAP = 12;
var RING_PAD = 6;
var WAY_THERE_OVERLAY_CSS = `.sg-fade{position:fixed;inset:0;z-index:calc(var(--z-overlay, 40) - 1);background:var(--background, #FAFBFC);opacity:.6;pointer-events:none}
.sg-ring{position:fixed;z-index:calc(var(--z-overlay, 40) + 1);border:3px solid var(--brand-primary, #3B5998);border-radius:12px;box-shadow:0 0 0 4px var(--brand-primary-light, rgba(59, 89, 152, 0.15));pointer-events:none}
.sg-note{position:fixed;z-index:calc(var(--z-overlay, 40) + 2);box-sizing:border-box;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.45;box-shadow:var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1));pointer-events:none;text-align:left}
.sg-note b{display:block}
.sg-note p{margin:2px 0 0}
.sg-note ol{margin:4px 0 0;padding-left:20px;list-style:decimal}
.sg-note::after{content:"";position:absolute;left:24px;border:7px solid transparent}
.sg-note[data-arrow="down"]::after{bottom:-7px;border-bottom:0;border-top-color:var(--brand-primary, #3B5998)}
.sg-note[data-arrow="up"]::after{top:-7px;border-top:0;border-bottom-color:var(--brand-primary, #3B5998)}`;
var WAY_THERE_CUE_CSS = `.sg-where{width:100%;min-height:44px;margin-top:8px;border:1px dashed var(--brand-primary, #3B5998);background:var(--brand-primary-light, rgba(59, 89, 152, 0.15));color:var(--brand-primary, #3B5998);font:inherit;font-size:14px;font-weight:700;border-radius:8px;cursor:pointer}`;
function isShown(el, tag) {
  const check = el.checkVisibility;
  if (typeof check === "function") {
    try {
      return check.call(el, { visibilityProperty: true, checkVisibilityCSS: true });
    } catch (err) {
      console.warn(`${tag} checkVisibility failed; reading computed styles instead`, { err });
    }
  }
  try {
    const visibility = window.getComputedStyle(el).visibility;
    if (visibility === "hidden" || visibility === "collapse") return false;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      if (window.getComputedStyle(n).display === "none") return false;
    }
  } catch (err) {
    console.warn(`${tag} could not read computed styles; treating the element as shown`, { err });
  }
  return true;
}
var warnedKeys = /* @__PURE__ */ new Map();
function findGuideEl(key, skipWithin, tag) {
  if (typeof key !== "string" || key.trim() === "") return null;
  let nodes;
  try {
    nodes = Array.from(document.querySelectorAll(`[data-guide="${key.replace(/["\\]/g, "\\$&")}"]`));
  } catch (err) {
    let seen = warnedKeys.get(tag);
    if (!seen) warnedKeys.set(tag, seen = /* @__PURE__ */ new Set());
    if (!seen.has(key)) {
      seen.add(key);
      console.error(`${tag} could not look up a data-guide key`, { key, err });
    }
    return null;
  }
  for (const el of nodes) {
    if (el.closest(skipWithin)) continue;
    if (isShown(el, tag)) return el;
  }
  return null;
}
function boxOf(el) {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}
function visibleBand(el, phoneCardTop) {
  let top = 0;
  let bottom = window.innerHeight || document.documentElement.clientHeight || 0;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    let overflowY = "";
    try {
      overflowY = window.getComputedStyle(p).overflowY;
    } catch {
      overflowY = "";
    }
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "hidden" || overflowY === "clip") {
      const r = p.getBoundingClientRect();
      if (r.height > 0) {
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
      }
    }
  }
  if (phoneCardTop !== null && phoneCardTop < bottom) bottom = Math.max(top, phoneCardTop);
  return { top, bottom };
}
function directionFor(el, band) {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return null;
  if (r.bottom <= band.top + 1) return "up";
  if (r.top >= band.bottom - 1) return "down";
  return null;
}
function placeNote(ring, noteH, bandTop, bandBottom) {
  const above = ring.top - NOTE_GAP - noteH;
  if (above >= bandTop + 8) return { top: above, arrow: "down" };
  const below = ring.top + ring.height + NOTE_GAP;
  if (below + noteH <= bandBottom - 8) return { top: below, arrow: "up" };
  if (ring.top >= bandTop && ring.top < bandBottom) {
    const top = bandTop + 8;
    return { top, arrow: top + noteH + NOTE_GAP <= ring.top ? "down" : "none" };
  }
  return { top: above, arrow: "down" };
}
function px(n) {
  return `${Math.round(n)}px`;
}
function fadeClipPath(vw, vh, holes) {
  const pts = ["0px 0px", `${px(vw)} 0px`, `${px(vw)} ${px(vh)}`, `0px ${px(vh)}`, "0px 0px"];
  for (const h of holes) {
    const x1 = px(h.left);
    const y1 = px(h.top);
    const x2 = px(h.left + h.width);
    const y2 = px(h.top + h.height);
    pts.push(`${x1} ${y1}`, `${x1} ${y2}`, `${x2} ${y2}`, `${x2} ${y1}`, `${x1} ${y1}`, "0px 0px");
  }
  return `polygon(evenodd, ${pts.join(", ")})`;
}
function ringAround(s) {
  return { top: s.top - RING_PAD, left: s.left - RING_PAD, width: s.width + RING_PAD * 2, height: s.height + RING_PAD * 2 };
}
function WayThereFade({ mark, vw, vh, holes }) {
  return /* @__PURE__ */ jsx86("div", { className: "sg-fade", "aria-hidden": "true", ...{ [`data-${mark}-fade`]: "" }, style: { clipPath: fadeClipPath(vw, vh, holes) } });
}
function WayThereRing({ mark, ring, pulse }) {
  return /* @__PURE__ */ jsx86(
    "div",
    {
      className: "sg-ring",
      "aria-hidden": "true",
      ...{ [`data-${mark}-ring`]: "" },
      "data-pulse": pulse ? "settle" : void 0,
      style: { top: ring.top, left: ring.left, width: ring.width, height: ring.height }
    }
  );
}
var WayThereNote = React49.forwardRef(function WayThereNote2({ label, arrow, top, left, width, className, children }, ref) {
  return /* @__PURE__ */ jsx86("div", { ref, className: cn("sg-note", className), role: "note", "aria-label": label, "data-arrow": arrow, style: { top, left, width }, children });
});
function WayThereCue({
  dir,
  onClick,
  className,
  copy = WAY_THERE_DEFAULT_COPY
}) {
  return /* @__PURE__ */ jsx86("button", { type: "button", className: cn("sg-where", className), "data-dir": className ? dir : void 0, onClick, children: dir === "up" ? copy.scrollUp : copy.scrollDown });
}

// src/components/setup-guide/SetupGuide.tsx
import { Fragment as Fragment14, jsx as jsx87, jsxs as jsxs66 } from "react/jsx-runtime";
var PHONE_QUERY = "(max-width: 640px)";
var REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
var STEP_PARAM = "setup-step";
var ACTIVE_ATTR = "data-setup-guide-active";
var OWN_ATTR = "data-setup-guide-own";
var NOTE_SPACE_VAR = "--setup-guide-note-space";
var DEFAULT_WAY_THERE_LABEL = "Take me there";
var EMPTY_VIEW = { phase: null, hopKey: null, dir: null, hop: null, section: null, dock: null, bandTop: 0, bandBottom: 0, vw: 0, vh: 0 };
var DockContext = React50.createContext(null);
var SetupGuideLayout = React50.forwardRef(function SetupGuideLayout2({ guide, children, className, style, ...rest }, ref) {
  const [dock, setDock] = React50.useState(null);
  const [wantsDock, setWantsDock] = React50.useState(false);
  const value = React50.useMemo(() => ({ dock, setWantsDock }), [dock]);
  return /* @__PURE__ */ jsxs66(DockContext.Provider, { value, children: [
    /* @__PURE__ */ jsxs66(
      "div",
      {
        ref,
        ...rest,
        "data-setup-guide-layout": "",
        "data-docked": wantsDock ? "true" : "false",
        className: cn(className),
        style: { display: "flex", alignItems: "flex-start", minWidth: 0, ...style },
        children: [
          /* @__PURE__ */ jsx87("div", { "data-setup-guide-content": "", style: { flex: "1 1 auto", minWidth: 0 }, children }),
          /* @__PURE__ */ jsx87(
            "div",
            {
              ref: setDock,
              "data-setup-guide-dock": "",
              style: {
                display: wantsDock ? "block" : "none",
                flex: "none",
                boxSizing: "border-box",
                width: "var(--setup-guide-dock-width, 340px)",
                position: "sticky",
                top: "var(--setup-guide-dock-top, 16px)",
                alignSelf: "flex-start",
                margin: "var(--setup-guide-dock-top, 16px) 16px var(--setup-guide-dock-top, 16px) 0",
                zIndex: "calc(var(--z-sticky, 20) + 1)"
              }
            }
          )
        ]
      }
    ),
    guide
  ] });
});
SetupGuideLayout.displayName = "SetupGuideLayout";
var useIsoLayoutEffect = typeof window !== "undefined" ? React50.useLayoutEffect : React50.useEffect;
function readMedia(query) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia(query).matches;
  } catch (err) {
    console.error("[SetupGuide] matchMedia failed", { query, err });
    return false;
  }
}
function useMedia(query) {
  const [matches, setMatches] = React50.useState(() => readMedia(query));
  React50.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return void 0;
    let mql;
    try {
      mql = window.matchMedia(query);
    } catch (err) {
      console.error("[SetupGuide] matchMedia failed", { query, err });
      return void 0;
    }
    const onChange = () => setMatches(mql.matches);
    onChange();
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener?.(onChange);
    return () => mql.removeListener?.(onChange);
  }, [query]);
  return matches;
}
function inHiddenDock(el) {
  const dock = el.closest("[data-setup-guide-dock]");
  return dock !== null && dock.style.display === "none";
}
var FOCUS_ATTEMPTS = 30;
var FOCUSABLE2 = 'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, a[href], [tabindex]:not([tabindex="-1"])';
function findGuideEl2(key) {
  return findGuideEl(key, `[${OWN_ATTR}]`, "[SetupGuide]");
}
var LABEL_W = 104;
function placeLabel(hop, vw) {
  const midTop = hop.top + hop.height / 2 - 13;
  if (hop.left - LABEL_W - 10 >= 4) return { top: midTop, right: vw - (hop.left - 10), text: "Click here \u2192" };
  if (hop.left + hop.width + 10 + LABEL_W <= vw - 4) return { top: midTop, left: hop.left + hop.width + 10, text: "\u2190 Click here" };
  if (hop.width >= LABEL_W * 2 + 24) return { top: midTop, right: vw - (hop.left + hop.width - 8), text: "Click here" };
  const left = Math.max(8, Math.min(hop.left, vw - LABEL_W - 8));
  if (hop.top >= 34) return { top: hop.top - 30, left, text: "Click here \u2193" };
  return { top: hop.top + hop.height + 6, left, text: "Click here \u2191" };
}
function round(n) {
  return Math.round(n * 2) / 2;
}
function sameBox(a, b) {
  if (a === null || b === null) return a === b;
  return round(a.top) === round(b.top) && round(a.left) === round(b.left) && round(a.width) === round(b.width) && round(a.height) === round(b.height);
}
function sameView(a, b) {
  return a.phase === b.phase && a.hopKey === b.hopKey && a.dir === b.dir && round(a.bandTop) === round(b.bandTop) && round(a.bandBottom) === round(b.bandBottom) && a.vw === b.vw && a.vh === b.vh && sameBox(a.hop, b.hop) && sameBox(a.section, b.section) && sameBox(a.dock, b.dock);
}
function isOwnRecord(r) {
  const node = r.target instanceof Element ? r.target : r.target.parentElement;
  return !!node && !!node.closest(`[${OWN_ATTR}]`);
}
var CSS = `
[${ACTIVE_ATTR}="find"]{outline:3px solid var(--brand-primary, #3B5998) !important;outline-offset:-3px !important;animation:setup-guide-pulse 1.6s ease-in-out infinite}
[${ACTIVE_ATTR}="fill"]{scroll-margin-top:var(${NOTE_SPACE_VAR}, 160px)}
@keyframes setup-guide-pulse{0%,100%{box-shadow:0 0 0 0 var(--brand-primary-light, rgba(59, 89, 152, 0.15))}50%{box-shadow:0 0 0 8px var(--brand-primary-light, rgba(59, 89, 152, 0.15))}}
.sg-card{box-sizing:border-box;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);border:1px solid var(--card-border, #D1D5DB);border-radius:14px;box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));font-size:14px;line-height:1.45;overflow:auto;text-align:left}
.sg-card *,.sg-card *::before,.sg-card *::after{box-sizing:border-box}
.sg-card[data-layout="docked"]{position:relative;width:100%;max-height:calc(100vh - 2 * var(--setup-guide-dock-top, 16px))}
.sg-card[data-layout="floating"]{position:fixed;z-index:calc(var(--z-modal, 50) - 1);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px);width:340px;max-width:calc(100vw - 32px);max-height:calc(100vh - 32px)}
.sg-card[data-layout="phone"]{position:fixed;z-index:calc(var(--z-modal, 50) - 1);left:max(12px, calc(env(safe-area-inset-left, 0px) + 12px));right:max(12px, calc(env(safe-area-inset-right, 0px) + 12px));bottom:calc(env(safe-area-inset-bottom, 0px) + 12px);max-height:70vh}
.sg-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px 8px 16px;border-bottom:1px solid var(--neutral-100, #D1D5DB)}
.sg-hd h2{margin:0;font-size:15px;font-weight:700;color:var(--foreground, #2D3339);outline:none}
.sg-hd-actions{display:flex;gap:6px;flex-wrap:wrap}
.sg-bd{display:flex;flex-direction:column;gap:12px;padding:12px 16px 16px}
.sg-card[data-layout="phone"] .sg-bd{gap:8px;padding:8px 12px 12px}
.sg-progress-line{margin:0 0 6px;font-size:12px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-bar{height:6px;border-radius:999px;background:var(--neutral-100, #D1D5DB);overflow:hidden}
.sg-bar > i{display:block;height:100%;background:var(--brand-primary, #3B5998);transition:width .35s}
.sg-now{background:var(--background, #FAFBFC);border:1px solid var(--card-border, #D1D5DB);border-radius:10px;padding:12px}
.sg-kicker{margin:0;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--brand-primary, #3B5998)}
.sg-now h3{margin:2px 0 6px;font-size:16px;font-weight:700;color:var(--foreground, #2D3339)}
.sg-now p{margin:0 0 10px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-row{display:flex;gap:8px;flex-wrap:wrap}
.sg-why{margin:8px 0 0 !important;font-size:13px}
.sg-need{display:inline-flex;align-items:center;min-height:44px;margin:0;padding:0;border:0;background:none;font:inherit;color:var(--brand-primary, #3B5998);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.sg-need:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px;border-radius:4px}
.sg-unknown{margin:8px 0 0 !important;font-size:13px;font-weight:600;color:var(--foreground, #2D3339) !important}
.sg-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;min-width:44px;padding:0 16px;border-radius:8px;border:1px solid var(--card-border, #D1D5DB);background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-align:center}
.sg-btn:hover{background:var(--neutral-50, #FAFBFC)}
.sg-btn--primary{background:var(--brand-primary, #3B5998);border-color:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.sg-btn--primary:hover{background:var(--brand-primary, #3B5998);opacity:.92}
.sg-btn:disabled{opacity:.5;cursor:not-allowed}
.sg-btn--small{padding:0 12px;font-size:13px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-btn:focus-visible,.sg-step:focus-visible,.sg-pill:focus-visible,.sg-where:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
${WAY_THERE_CUE_CSS}
.sg-steps{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.sg-step{display:flex;gap:10px;align-items:center;width:100%;min-height:44px;padding:4px 8px;border:0;background:none;border-radius:8px;text-align:left;font:inherit;font-size:13px;color:var(--secondary-text, var(--neutral-600, #525B62));cursor:pointer}
.sg-step:hover{background:var(--neutral-50, #FAFBFC)}
.sg-step[aria-current="step"]{background:var(--neutral-50, #FAFBFC);color:var(--foreground, #2D3339);font-weight:600}
.sg-dot{flex:none;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;border:2px solid var(--neutral-200, #BCC3CA);font-size:11px;font-weight:700}
.sg-step[data-status="done"] .sg-dot{background:var(--brand-primary, #3B5998);border-color:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.sg-step[data-status="later"] .sg-dot{border-style:dashed}
.sg-tag{margin-left:auto;flex:none;font-size:11px;font-weight:700}
.sg-tag--req{color:var(--warning-text, #92400E)}
.sg-tag--soft{font-weight:600;color:var(--tertiary-text, var(--neutral-500, #646F77))}
.sg-pill{position:fixed;z-index:calc(var(--z-modal, 50) - 1);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px);min-height:48px;max-width:calc(100vw - 32px);padding:0 18px;border:0;border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);font:inherit;font-size:14px;font-weight:700;cursor:pointer;box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1))}
${WAY_THERE_OVERLAY_CSS}
.sg-label{position:fixed;z-index:var(--z-tooltip, 70);padding:4px 10px;border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);font-size:12px;font-weight:700;white-space:nowrap;pointer-events:none;box-shadow:var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1))}
.sg-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
@media (prefers-reduced-motion: reduce){[${ACTIVE_ATTR}="find"]{animation:none}.sg-bar > i{transition:none}}
`;
var CSS_REOPENED = `
a.sg-step{text-decoration:none}
a.sg-step .sg-step-title{text-decoration:underline;text-underline-offset:2px}
.sg-tags{margin-left:auto;flex:none;display:inline-flex;gap:8px;align-items:center}
.sg-tags .sg-tag{margin-left:0}
`;
var DEFAULT_REOPEN_HINT = "You can get back to it any time at Menu > Setup guide.";
var CSS_CLOSE_EARLY = `
.sg-x{display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;min-width:44px;min-height:44px;margin:0;padding:0;border:1px solid transparent;border-radius:8px;background:none;color:var(--secondary-text, var(--neutral-600, #525B62));font:inherit;cursor:pointer}
.sg-x:hover{background:var(--neutral-50, #FAFBFC);color:var(--foreground, #2D3339)}
.sg-x:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.sg-x svg{display:block}
.sg-pillbar{position:fixed;z-index:calc(var(--z-modal, 50) - 1);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px);display:flex;align-items:center;max-width:calc(100vw - 32px);border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1))}
.sg-pillbar .sg-pill{position:static;min-width:0;max-width:none;padding:0 6px 0 18px;box-shadow:none;background:transparent;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sg-pillbar .sg-pill:focus-visible{outline:2px solid var(--brand-primary-foreground, #FFFFFF);outline-offset:-4px;border-radius:999px}
.sg-pillbar .sg-x{margin:2px 2px 2px 0;border-radius:999px;color:var(--brand-primary-foreground, #FFFFFF)}
.sg-pillbar .sg-x:hover{background:var(--setup-guide-pill-x-hover, rgba(255, 255, 255, 0.18));color:var(--brand-primary-foreground, #FFFFFF)}
.sg-pillbar .sg-x:focus-visible{outline:2px solid var(--brand-primary-foreground, #FFFFFF);outline-offset:-4px}
.sg-confirm-scrim{position:fixed;inset:0;z-index:var(--z-modal, 50);background:var(--setup-guide-scrim, rgba(17, 24, 39, 0.45))}
.sg-confirm{position:fixed;z-index:calc(var(--z-modal, 50) + 1);left:50%;top:50%;transform:translate(-50%, -50%);box-sizing:border-box;width:min(420px, calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;padding:20px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);border:1px solid var(--card-border, #D1D5DB);border-radius:14px;box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));font-size:14px;line-height:1.45;text-align:left}
.sg-confirm *,.sg-confirm *::before,.sg-confirm *::after{box-sizing:border-box}
.sg-confirm h2{margin:0 0 10px;font-size:16px;font-weight:700;color:var(--foreground, #2D3339)}
.sg-confirm ul{margin:0 0 12px;padding-left:20px;display:grid;gap:6px;color:var(--foreground, #2D3339)}
.sg-confirm p{margin:0 0 16px;color:var(--secondary-text, var(--neutral-600, #525B62))}
.sg-confirm .sg-row{justify-content:flex-end}
@media (max-width: 640px){.sg-confirm{top:auto;bottom:calc(env(safe-area-inset-bottom, 0px) + 12px);transform:translateX(-50%)}.sg-confirm .sg-btn{flex:1 1 auto}}
`;
function CloseIcon() {
  return /* @__PURE__ */ jsx87("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx87("path", { d: "M4 4l8 8M12 4l-8 8", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }) });
}
var CONFIRM_FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
var FOCUS_HISTORY = 5;
function SetupGuide({
  steps,
  state,
  onStateChange,
  onNavigate,
  onRefresh,
  planLabel,
  firstName,
  wayThere,
  wayThereLabel,
  onClose,
  open,
  onOpenChange,
  openerRef,
  reopenedExit,
  closeEarly
}) {
  const dockCtx = React50.useContext(DockContext);
  const [mounted, setMounted] = React50.useState(false);
  const isPhone = useMedia(PHONE_QUERY);
  const reduced = useMedia(REDUCED_QUERY);
  const [listOpen, setListOpen] = React50.useState(false);
  const [view, setView] = React50.useState(EMPTY_VIEW);
  const [closed, setClosed] = React50.useState(false);
  const [dismissed, setDismissed] = React50.useState(false);
  const [confirmFrom, setConfirmFrom] = React50.useState(null);
  const cardXRef = React50.useRef(null);
  const pillXRef = React50.useRef(null);
  const confirmRef = React50.useRef(null);
  const keepRef = React50.useRef(null);
  const returnToXRef = React50.useRef(null);
  const closingRef = React50.useRef(false);
  const cardRef = React50.useRef(null);
  const pillRef = React50.useRef(null);
  const headingRef = React50.useRef(null);
  const noteRef = React50.useRef(null);
  const markedRef = React50.useRef(null);
  const scrolledForRef = React50.useRef(null);
  const frameRef = React50.useRef(null);
  const focusNextRef = React50.useRef(null);
  const prevOpenRef = React50.useRef(false);
  const focusHistoryRef = React50.useRef([]);
  const openerCandidatesRef = React50.useRef([]);
  const stuckHrefRef = React50.useRef(null);
  const aliveRef = React50.useRef(false);
  const listId = React50.useId();
  const headingId = React50.useId();
  const whyId = `${headingId}-why`;
  const st = React50.useMemo(() => parseSetupGuideState(state), [state]);
  const list = React50.useMemo(() => validSetupSteps(steps), [steps]);
  const current = React50.useMemo(() => {
    if (!st.started) return null;
    const saved = st.currentStepId === null ? void 0 : list.find((s) => s.id === st.currentStepId);
    if (saved) return saved;
    const nextId = nextSetupStep(list, { ...st, currentStepId: null });
    return nextId === null ? null : list.find((s) => s.id === nextId) ?? null;
  }, [list, st]);
  const allDone = list.length > 0 && list.every((s) => s.done === true);
  const closeEarlyOn = closeEarly !== null && typeof closeEarly === "object";
  const reopened = open === true && !dismissed;
  const hidden = (closed || st.closedEarly === true) && !reopened;
  const minimized = st.minimized && !reopened;
  const docked = mounted && !isPhone && !minimized && !hidden && dockCtx !== null;
  const canCloseEarly = closeEarlyOn && list.length > 0 && !allDone && !hidden;
  const showX = list.length > 0 && !hidden && (allDone || closeEarlyOn);
  const confirmOpen = canCloseEarly && confirmFrom !== null;
  const showTargets = mounted && current !== null && !minimized && !hidden;
  const menuHops = wayThere === "menu";
  const emit = React50.useCallback(
    (next) => {
      try {
        onStateChange(next);
      } catch (err) {
        console.error("[SetupGuide] onStateChange threw", { stepId: next.currentStepId, err });
      }
    },
    [onStateChange]
  );
  const latestRef = React50.useRef({ list, st, current, showTargets, isPhone, reduced, docked, menuHops, emit });
  useIsoLayoutEffect(() => {
    latestRef.current = { list, st, current, showTargets, isPhone, reduced, docked, menuHops, emit };
  });
  const syncMark = React50.useCallback((el, kind) => {
    const prev = markedRef.current;
    if (prev && (prev.el !== el || prev.kind !== kind)) {
      prev.el.removeAttribute(ACTIVE_ATTR);
      prev.el.style.removeProperty(NOTE_SPACE_VAR);
      markedRef.current = null;
    }
    if (el) {
      if (el.getAttribute(ACTIVE_ATTR) !== kind) el.setAttribute(ACTIVE_ATTR, kind);
      markedRef.current = { el, kind };
    }
  }, []);
  const consumeStepParam = React50.useCallback((L) => {
    let href;
    try {
      href = window.location.href;
    } catch {
      return;
    }
    if (stuckHrefRef.current === href) return;
    let url;
    try {
      url = new URL(href);
    } catch (err) {
      stuckHrefRef.current = href;
      console.error("[SetupGuide] could not read the page URL", { err });
      return;
    }
    if (!url.searchParams.has(STEP_PARAM)) return;
    if (L.list.length === 0) return;
    const id = url.searchParams.get(STEP_PARAM) ?? "";
    url.searchParams.delete(STEP_PARAM);
    try {
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      stuckHrefRef.current = null;
    } catch (err) {
      stuckHrefRef.current = href;
      console.error("[SetupGuide] could not remove ?setup-step from the URL", { stepId: id, err });
    }
    const known = L.list.some((s2) => s2.id === id);
    const s = L.st;
    L.emit({
      ...s,
      started: true,
      minimized: false,
      currentStepId: known ? id : s.currentStepId ?? nextSetupStep(L.list, { ...s, currentStepId: null })
    });
  }, []);
  const scrollToTarget = React50.useCallback((el, block) => {
    if (typeof el.scrollIntoView !== "function") return;
    const behavior = latestRef.current.reduced ? "auto" : "smooth";
    try {
      el.scrollIntoView({ block, behavior });
    } catch (err) {
      console.error("[SetupGuide] scrollIntoView failed", { err });
    }
  }, []);
  const schedule = React50.useRef(() => void 0);
  const measure = React50.useCallback(() => {
    if (!aliveRef.current) return;
    const L = latestRef.current;
    consumeStepParam(L);
    const step = L.showTargets ? L.current : null;
    let section = null;
    let hop = null;
    let hopKey = null;
    if (step) {
      section = findGuideEl2(step.section);
      if (!section && L.menuHops) {
        const path = Array.isArray(step.findPath) ? step.findPath : [];
        for (let i = path.length - 1; i >= 0; i--) {
          const el = findGuideEl2(path[i]);
          if (el) {
            hop = el;
            hopKey = path[i];
            break;
          }
        }
      }
    }
    syncMark(section ?? hop, section ? "fill" : "find");
    const target = section ?? hop;
    const card2 = cardRef.current;
    const phoneCardTop = L.isPhone && card2 ? card2.getBoundingClientRect().top : null;
    const band = target ? visibleBand(target, phoneCardTop) : { top: 0, bottom: window.innerHeight || 0 };
    const next = {
      phase: step ? section ? "fill" : "find" : null,
      hopKey,
      dir: target ? directionFor(target, band) : null,
      hop: hop ? boxOf(hop) : null,
      section: section ? boxOf(section) : null,
      dock: L.docked && card2 ? boxOf(card2) : null,
      bandTop: band.top,
      bandBottom: band.bottom,
      vw: window.innerWidth || 0,
      vh: window.innerHeight || 0
    };
    setView((prev) => sameView(prev, next) ? prev : next);
    if (!step || !section) {
      scrolledForRef.current = null;
    } else if (scrolledForRef.current !== step.id) {
      scrolledForRef.current = step.id;
      const el = section;
      const run = () => {
        if (!aliveRef.current) return;
        const noteH = noteRef.current?.offsetHeight ?? 0;
        if (noteH > 0) el.style.setProperty(NOTE_SPACE_VAR, px(noteH + NOTE_GAP * 2));
        scrollToTarget(el, latestRef.current.isPhone ? "start" : "nearest");
        schedule.current();
      };
      if (typeof window.requestAnimationFrame === "function") window.requestAnimationFrame(run);
      else window.setTimeout(run, 16);
    }
  }, [consumeStepParam, scrollToTarget, syncMark]);
  schedule.current = () => {
    if (!aliveRef.current || frameRef.current) return;
    const run = () => {
      frameRef.current = null;
      measure();
    };
    if (typeof window.requestAnimationFrame === "function") frameRef.current = { id: window.requestAnimationFrame(run), raf: true };
    else frameRef.current = { id: window.setTimeout(run, 16), raf: false };
  };
  React50.useEffect(() => {
    setMounted(true);
  }, []);
  React50.useEffect(() => {
    if (!mounted) return void 0;
    aliveRef.current = true;
    const onChange = () => schedule.current();
    let observer = null;
    if (typeof MutationObserver === "function") {
      observer = new MutationObserver((records) => {
        if (records.every(isOwnRecord)) return;
        onChange();
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-guide", "hidden", "class", "style", "open", "aria-expanded", "aria-hidden"]
      });
    }
    window.addEventListener("scroll", onChange, { passive: true });
    document.addEventListener("scroll", onChange, { passive: true, capture: true });
    window.addEventListener("resize", onChange);
    window.addEventListener("popstate", onChange);
    onChange();
    return () => {
      aliveRef.current = false;
      observer?.disconnect();
      window.removeEventListener("scroll", onChange);
      document.removeEventListener("scroll", onChange, { capture: true });
      window.removeEventListener("resize", onChange);
      window.removeEventListener("popstate", onChange);
      const f = frameRef.current;
      if (f) {
        if (f.raf) window.cancelAnimationFrame(f.id);
        else window.clearTimeout(f.id);
        frameRef.current = null;
      }
      const marked = markedRef.current;
      if (marked) {
        marked.el.removeAttribute(ACTIVE_ATTR);
        marked.el.style.removeProperty(NOTE_SPACE_VAR);
        markedRef.current = null;
      }
    };
  }, [mounted]);
  useIsoLayoutEffect(() => {
    if (mounted) schedule.current();
  });
  useIsoLayoutEffect(() => {
    if (!dockCtx) return void 0;
    dockCtx.setWantsDock(docked);
    return void 0;
  }, [dockCtx, docked]);
  useIsoLayoutEffect(() => {
    if (!dockCtx) return void 0;
    return () => dockCtx.setWantsDock(false);
  }, [dockCtx]);
  React50.useEffect(() => {
    if (typeof document === "undefined") return void 0;
    const onFocusIn = (e) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || t === document.body || t.closest(`[${OWN_ATTR}]`)) return;
      const rest = focusHistoryRef.current.filter((x) => x !== t);
      rest.push(t);
      focusHistoryRef.current = rest.slice(-FOCUS_HISTORY);
    };
    document.addEventListener("focusin", onFocusIn, true);
    return () => document.removeEventListener("focusin", onFocusIn, true);
  }, []);
  useIsoLayoutEffect(() => {
    const isOpen = open === true;
    if (isOpen && !prevOpenRef.current) {
      setClosed(false);
      setDismissed(false);
      closingRef.current = false;
      const L = latestRef.current;
      if (L.st.closedEarly === true) {
        const { closedEarly: _ended, ...rest } = L.st;
        void _ended;
        L.emit(rest);
      }
      const active = typeof document !== "undefined" ? document.activeElement : null;
      const candidates = [];
      if (active instanceof HTMLElement && active !== document.body && !active.closest(`[${OWN_ATTR}]`)) candidates.push(active);
      for (const el of [...focusHistoryRef.current].reverse()) if (!candidates.includes(el)) candidates.push(el);
      openerCandidatesRef.current = candidates;
      focusNextRef.current = "reopen";
    }
    if (!isOpen) setDismissed((was) => was ? false : was);
    prevOpenRef.current = isOpen;
  }, [open]);
  React50.useEffect(() => {
    const target = focusNextRef.current;
    if (!target) return void 0;
    const waiting = target === "pill" ? !st.minimized : target === "card" ? st.minimized : target === "reopen" ? !reopened : reopened;
    if (waiting) return void 0;
    if (target === "reopen" && list.length === 0) return void 0;
    if (target === "opener" && !openerRef?.current && openerCandidatesRef.current.length === 0) {
      focusNextRef.current = null;
      return void 0;
    }
    const resolveOpener = () => {
      const passed = openerRef?.current ?? null;
      if (passed && passed.isConnected) return passed;
      return openerCandidatesRef.current.find((el) => el.isConnected) ?? null;
    };
    let frame = null;
    let attempts = 0;
    const attempt = () => {
      frame = null;
      const el = target === "pill" ? pillRef.current : target === "opener" ? resolveOpener() : headingRef.current;
      if (el && (target === "opener" || !inHiddenDock(el))) {
        el.focus();
        if (document.activeElement === el) {
          focusNextRef.current = null;
          return;
        }
      }
      attempts += 1;
      if (attempts >= FOCUS_ATTEMPTS) {
        focusNextRef.current = null;
        console.warn("[SetupGuide] could not move focus after minimize/restore/reopen", { target });
        return;
      }
      if (typeof window.requestAnimationFrame === "function") frame = { id: window.requestAnimationFrame(attempt), raf: true };
      else frame = { id: window.setTimeout(attempt, 16), raf: false };
    };
    attempt();
    return () => {
      if (!frame) return;
      if (frame.raf) window.cancelAnimationFrame(frame.id);
      else window.clearTimeout(frame.id);
    };
  });
  React50.useEffect(() => {
    if (!confirmOpen) return;
    const el = keepRef.current;
    if (el) el.focus();
  }, [confirmOpen]);
  React50.useEffect(() => {
    const from = returnToXRef.current;
    if (!from || confirmOpen) return;
    returnToXRef.current = null;
    const el = from === "pill" ? pillXRef.current : cardXRef.current;
    if (el && el.isConnected) el.focus();
  });
  const start = () => emit({ ...st, started: true, minimized: false, currentStepId: nextSetupStep(list, { ...st, currentStepId: null }) });
  const openStep = (id) => {
    setListOpen(false);
    if (current && id === current.id && st.started) {
      if (focusField(setupMissingItems(current)[0]?.field)) retry();
      else takeMeThere(current);
      return;
    }
    emit({ ...st, started: true, minimized: false, currentStepId: id });
  };
  const takeMeThere = (step) => {
    try {
      onNavigate(step.href);
    } catch (err) {
      console.error("[SetupGuide] onNavigate threw", { stepId: step.id, href: step.href, err });
    }
  };
  const markDone = (step) => {
    if (step.done !== true) return;
    const later = st.later.filter((x) => x !== step.id);
    emit({ ...st, later, currentStepId: nextSetupStep(list, { ...st, later, currentStepId: step.id }) });
  };
  const putOff = (step) => {
    if (step.required === true) return;
    const later = st.later.includes(step.id) ? st.later : [...st.later, step.id];
    emit({ ...st, later, currentStepId: nextSetupStep(list, { ...st, later, currentStepId: step.id }) });
  };
  const minimize = () => {
    focusNextRef.current = "pill";
    setListOpen(false);
    emit({ ...st, minimized: true });
  };
  const restore = () => {
    focusNextRef.current = "card";
    emit({ ...st, minimized: false });
  };
  const notifyOpenChange = (next) => {
    try {
      onOpenChange?.(next);
    } catch (err) {
      console.error("[SetupGuide] onOpenChange threw", { next, err });
    }
  };
  const closeGuide = () => {
    setListOpen(false);
    setClosed(true);
    if (reopened) {
      setDismissed(true);
      focusNextRef.current = "opener";
      notifyOpenChange(false);
    }
    try {
      onClose?.({ allDone });
    } catch (err) {
      console.error("[SetupGuide] onClose threw", { allDone, err });
    }
  };
  const minimizeReopened = () => {
    setListOpen(false);
    setDismissed(true);
    focusNextRef.current = "opener";
    notifyOpenChange(false);
    emit({ ...st, minimized: true });
  };
  const openConfirm = (from) => {
    if (!canCloseEarly) return;
    setListOpen(false);
    setConfirmFrom(from);
  };
  const pressX = (from) => {
    if (allDone) {
      if (closingRef.current) return;
      closingRef.current = true;
      setConfirmFrom(null);
      returnToXRef.current = null;
      closeGuide();
      return;
    }
    openConfirm(from);
  };
  const keepSettingUp = () => {
    returnToXRef.current = confirmFrom;
    setConfirmFrom(null);
  };
  const confirmCloseEarly = () => {
    if (closingRef.current || !canCloseEarly) return;
    closingRef.current = true;
    const unfinishedStepIds = list.filter((s) => s.done !== true).map((s) => s.id);
    setConfirmFrom(null);
    returnToXRef.current = null;
    closeGuide();
    emit({ ...st, closedEarly: true });
    try {
      if (typeof closeEarly?.onClosed === "function") closeEarly.onClosed({ unfinishedStepIds });
      else console.error("[SetupGuide] closeEarly.onClosed is not a function; the close was not recorded", { unfinishedStepIds });
    } catch (err) {
      console.error("[SetupGuide] closeEarly.onClosed threw", { unfinishedStepIds, err });
    }
  };
  const onConfirmKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      keepSettingUp();
      return;
    }
    if (e.key !== "Tab") return;
    const panel = confirmRef.current;
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll(CONFIRM_FOCUSABLE));
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !panel.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };
  const closesGuide = reopened && reopenedExit === "close" && !allDone;
  const exitGuide = () => {
    if (closesGuide) closeGuide();
    else if (reopened) minimizeReopened();
    else minimize();
  };
  const onStepLink = (e, step) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    takeMeThere(step);
  };
  const retry = () => {
    try {
      onRefresh?.();
    } catch (err) {
      console.error("[SetupGuide] onRefresh threw", { stepId: current?.id, err });
    }
  };
  const focusField = (field) => {
    if (view.phase !== "fill") return false;
    const section = markedRef.current?.el ?? null;
    if (!section) return false;
    scrollToTarget(section, isPhone ? "start" : "center");
    const named = field ? findGuideEl2(field) : null;
    const target = named ?? section.querySelector(FOCUSABLE2);
    if (target) {
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        console.error("[SetupGuide] could not focus the field", { stepId: current?.id, field, err });
      }
    }
    schedule.current();
    return true;
  };
  const seeIt = () => {
    const el = markedRef.current?.el;
    if (!el) return;
    scrollToTarget(el, isPhone ? "start" : "center");
    schedule.current();
  };
  const cornerId = React50.useId();
  const cornerShown = mounted && list.length > 0 && !hidden && (minimized || !docked);
  useIsoLayoutEffect(() => {
    if (!cornerShown || typeof window === "undefined") {
      reportCornerOccupant(cornerId, null);
      return void 0;
    }
    const pick = () => {
      if (!minimized) return cardRef.current;
      const pill = pillRef.current;
      return pill?.closest("[data-setup-guide-pillbar]") ?? pill;
    };
    const measure2 = () => reportCornerOccupant(cornerId, measureCornerOccupant(pick()));
    measure2();
    const el = pick();
    let observer = null;
    if (el && typeof ResizeObserver !== "undefined") {
      try {
        observer = new ResizeObserver(measure2);
        observer.observe(el);
      } catch (err) {
        console.error("[SetupGuide] could not watch the corner widget's size", { err });
      }
    }
    window.addEventListener("resize", measure2);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure2);
      reportCornerOccupant(cornerId, null);
    };
  }, [cornerShown, minimized, isPhone, docked, showX, cornerId]);
  if (!mounted || list.length === 0 || typeof document === "undefined") return null;
  const total = list.length;
  const doneN = list.filter((s) => s.done === true).length;
  const requiredLeft = list.filter((s) => s.required === true && s.done === false).length;
  const notChecked = list.filter((s) => s.done === "unknown").length;
  const progressText = `${doneN} of ${total} done` + (requiredLeft > 0 ? ` \xB7 ${requiredLeft} required left` : "") + (notChecked > 0 ? ` \xB7 ${notChecked} not checked` : "");
  const pillText = `Setup guide \xB7 ${doneN} of ${total}` + (requiredLeft > 0 ? ` \xB7 ${requiredLeft} required left` : "") + (notChecked > 0 ? ` \xB7 ${notChecked} not checked` : "");
  const atFill = current !== null && view.phase === "fill";
  const stepIndex = current ? list.findIndex((s) => s.id === current.id) : -1;
  const goLabel = typeof wayThereLabel === "string" && wayThereLabel.trim() !== "" ? wayThereLabel.trim() : DEFAULT_WAY_THERE_LABEL;
  let how = "";
  if (current) {
    const find = typeof current.coach?.find === "string" ? current.coach.find.trim() : "";
    if (atFill) how = "Fill in the highlighted part of this page.";
    else if (!menuHops) how = find !== "" ? find : `"${goLabel}" goes straight to it.`;
    else if (view.hopKey) how = `${current.coach?.find ?? ""} Click the highlighted item.`.trim();
    else how = `${current.coach?.find ?? ""} "${goLabel}" goes straight to it.`.trim();
  }
  const stepAnnouncement = !st.started ? "" : current ? `Step ${stepIndex + 1} of ${total}: ${current.title}. ${how}` : "Setup finished.";
  const announcement = hidden ? closed ? "Setup guide closed." : "" : reopened ? `Setup guide opened. ${progressText}. ${stepAnnouncement}`.trim() : stepAnnouncement;
  const layout = isPhone ? "phone" : docked ? "docked" : "floating";
  const showList = !isPhone || listOpen || reopened;
  let now;
  if (!st.started) {
    now = /* @__PURE__ */ jsxs66("div", { className: "sg-now", children: [
      /* @__PURE__ */ jsx87("p", { className: "sg-kicker", children: planLabel && planLabel.trim() !== "" ? planLabel : "Welcome" }),
      /* @__PURE__ */ jsx87("h3", { children: firstName && firstName.trim() !== "" ? `Welcome, ${firstName.trim()}` : "Welcome" }),
      /* @__PURE__ */ jsx87("p", { children: "I'll walk you to each page you need and show you what to fill in, so you'll know where everything is." }),
      /* @__PURE__ */ jsx87("div", { className: "sg-row", children: /* @__PURE__ */ jsx87("button", { type: "button", className: "sg-btn sg-btn--primary", onClick: start, children: "Get set up" }) })
    ] });
  } else if (!current) {
    const optionalLeft = list.filter((s) => s.done !== true).length;
    now = /* @__PURE__ */ jsxs66("div", { className: "sg-now", children: [
      /* @__PURE__ */ jsx87("p", { className: "sg-kicker", children: "Setup finished" }),
      /* @__PURE__ */ jsx87("h3", { children: optionalLeft > 0 ? "The required steps are done" : "You're all set" }),
      /* @__PURE__ */ jsx87("p", { children: optionalLeft > 0 ? `${optionalLeft} optional step${optionalLeft === 1 ? " is" : "s are"} left. Pick one below whenever you're ready.` : "Everything is saved where it lives, so you can change it there any time." })
    ] });
  } else {
    const isDone = current.done === true;
    const showDone = atFill || isDone;
    const missing = setupMissingItems(current);
    const why = atFill && current.done === false;
    now = /* @__PURE__ */ jsxs66("div", { className: "sg-now", children: [
      /* @__PURE__ */ jsxs66("p", { className: "sg-kicker", children: [
        "Step ",
        stepIndex + 1,
        " of ",
        total,
        " \xB7 ",
        current.required ? "Required" : "Optional"
      ] }),
      /* @__PURE__ */ jsx87("h3", { children: current.title }),
      /* @__PURE__ */ jsx87("p", { children: how }),
      /* @__PURE__ */ jsxs66("div", { className: "sg-row", children: [
        showDone ? /* @__PURE__ */ jsx87(
          "button",
          {
            type: "button",
            className: "sg-btn sg-btn--primary",
            disabled: !isDone,
            "aria-describedby": !isDone && why ? whyId : void 0,
            onClick: () => markDone(current),
            children: "Done, next step"
          }
        ) : null,
        !atFill ? /* @__PURE__ */ jsx87(
          "button",
          {
            type: "button",
            className: cn("sg-btn", showDone ? "" : "sg-btn--primary"),
            onClick: () => takeMeThere(current),
            children: goLabel
          }
        ) : null,
        current.required ? null : /* @__PURE__ */ jsx87("button", { type: "button", className: "sg-btn", onClick: () => putOff(current), children: "Do this later" })
      ] }),
      current.done === "unknown" ? /* @__PURE__ */ jsxs66("div", { children: [
        /* @__PURE__ */ jsx87("p", { className: "sg-unknown", role: "status", children: "We couldn't check this step just now." }),
        onRefresh ? /* @__PURE__ */ jsx87("div", { className: "sg-row", style: { marginTop: 8 }, children: /* @__PURE__ */ jsx87("button", { type: "button", className: "sg-btn", onClick: retry, children: "Retry" }) }) : null
      ] }) : null,
      why ? /* @__PURE__ */ jsx87("p", { className: "sg-why", id: whyId, children: missing.length > 0 ? /* @__PURE__ */ jsxs66(Fragment14, { children: [
        "Still needed:",
        " ",
        missing.map((m, i) => /* @__PURE__ */ jsxs66(React50.Fragment, { children: [
          i === 0 ? null : i === missing.length - 1 ? " and " : ", ",
          /* @__PURE__ */ jsx87("button", { type: "button", className: "sg-need", onClick: () => focusField(m.field), children: m.label })
        ] }, `${i}-${m.label}`)),
        "."
      ] }) : "Fill in and save this part to continue." }) : null,
      view.dir ? /* @__PURE__ */ jsx87(WayThereCue, { dir: view.dir, onClick: seeIt, copy: WAY_THERE_DEFAULT_COPY }) : null
    ] });
  }
  const card = minimized || hidden ? null : /* @__PURE__ */ jsxs66(
    "aside",
    {
      ref: cardRef,
      "aria-label": "Setup guide",
      className: "sg-card",
      "data-layout": layout,
      ...{ [OWN_ATTR]: "" },
      onKeyDown: (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          exitGuide();
        }
      },
      children: [
        /* @__PURE__ */ jsxs66("div", { className: "sg-hd", children: [
          /* @__PURE__ */ jsx87("h2", { ref: headingRef, id: headingId, tabIndex: -1, children: "Setup guide" }),
          /* @__PURE__ */ jsxs66("div", { className: "sg-hd-actions", children: [
            isPhone && !reopened ? /* @__PURE__ */ jsx87(
              "button",
              {
                type: "button",
                className: "sg-btn sg-btn--small",
                "aria-expanded": listOpen,
                "aria-controls": listId,
                onClick: () => setListOpen((v) => !v),
                children: listOpen ? "Hide steps" : "Steps"
              }
            ) : null,
            /* @__PURE__ */ jsx87("button", { type: "button", className: "sg-btn sg-btn--small", onClick: exitGuide, children: closesGuide ? "Close guide" : "Minimize" }),
            showX ? /* @__PURE__ */ jsx87(
              "button",
              {
                ref: cardXRef,
                type: "button",
                className: "sg-x",
                "aria-label": "Close the setup guide",
                "aria-haspopup": canCloseEarly ? "dialog" : void 0,
                "aria-expanded": canCloseEarly ? confirmFrom === "card" : void 0,
                onClick: () => pressX("card"),
                children: /* @__PURE__ */ jsx87(CloseIcon, {})
              }
            ) : null
          ] })
        ] }),
        /* @__PURE__ */ jsxs66("div", { className: "sg-bd", children: [
          /* @__PURE__ */ jsxs66("div", { children: [
            /* @__PURE__ */ jsx87("p", { className: "sg-progress-line", children: progressText }),
            /* @__PURE__ */ jsx87(
              "div",
              {
                className: "sg-bar",
                role: "progressbar",
                "aria-label": "Setup progress",
                "aria-valuemin": 0,
                "aria-valuemax": total,
                "aria-valuenow": doneN,
                "aria-valuetext": progressText,
                children: /* @__PURE__ */ jsx87("i", { style: { width: `${total === 0 ? 0 : Math.round(doneN / total * 100)}%` } })
              }
            )
          ] }),
          now,
          /* @__PURE__ */ jsx87("ol", { id: listId, className: "sg-steps", hidden: !showList, "aria-label": "Setup steps", children: list.map((s, n) => {
            const status = s.done === true ? "done" : st.later.includes(s.id) ? "later" : s.done === "unknown" ? "unknown" : "todo";
            if (reopened && typeof s.href === "string" && s.href.trim() !== "") {
              return /* @__PURE__ */ jsx87("li", { children: /* @__PURE__ */ jsxs66(
                "a",
                {
                  className: "sg-step",
                  href: s.href,
                  "data-status": status,
                  "aria-current": current?.id === s.id ? "step" : void 0,
                  onClick: (e) => onStepLink(e, s),
                  children: [
                    /* @__PURE__ */ jsx87("span", { className: "sg-dot", "aria-hidden": "true", children: status === "done" ? "\u2713" : n + 1 }),
                    /* @__PURE__ */ jsx87("span", { className: "sg-step-title", children: s.title }),
                    /* @__PURE__ */ jsxs66("span", { className: "sg-tags", children: [
                      /* @__PURE__ */ jsx87("span", { className: "sg-tag sg-tag--soft", children: status === "done" ? "Done" : status === "unknown" ? "Not checked" : status === "later" ? "Later" : "Not done" }),
                      status === "todo" && s.required ? /* @__PURE__ */ jsx87("span", { className: "sg-tag sg-tag--req", children: "Required" }) : null
                    ] })
                  ]
                }
              ) }, s.id);
            }
            return /* @__PURE__ */ jsx87("li", { children: /* @__PURE__ */ jsxs66(
              "button",
              {
                type: "button",
                className: "sg-step",
                "data-status": status,
                "aria-current": current?.id === s.id ? "step" : void 0,
                onClick: () => openStep(s.id),
                children: [
                  /* @__PURE__ */ jsx87("span", { className: "sg-dot", "aria-hidden": "true", children: status === "done" ? "\u2713" : n + 1 }),
                  /* @__PURE__ */ jsx87("span", { children: s.title }),
                  status === "done" ? /* @__PURE__ */ jsx87("span", { className: "sg-tag sg-tag--soft", children: "Done" }) : status === "unknown" ? /* @__PURE__ */ jsx87("span", { className: "sg-tag sg-tag--soft", children: "Not checked" }) : status === "later" ? /* @__PURE__ */ jsx87("span", { className: "sg-tag sg-tag--soft", children: "Later" }) : s.required ? /* @__PURE__ */ jsx87("span", { className: "sg-tag sg-tag--req", children: "Required" }) : null
                ]
              }
            ) }, s.id);
          }) })
        ] })
      ]
    }
  );
  const overlays = [];
  if (current && !minimized && !hidden) {
    if (view.phase === "find" && view.hop && !view.dir) {
      const place = placeLabel(view.hop, view.vw);
      overlays.push(
        /* @__PURE__ */ jsx87("div", { className: "sg-label", "aria-hidden": "true", "data-setup-guide-label": "", style: { top: place.top, left: place.left, right: place.right }, children: place.text }, "label")
      );
    }
    if (view.phase === "fill" && view.section) {
      const s = view.section;
      const ring = ringAround(s);
      const holes = view.dock ? [ring, view.dock] : [ring];
      overlays.push(
        /* @__PURE__ */ jsx87(WayThereFade, { mark: "setup-guide", vw: view.vw, vh: view.vh, holes }, "fade"),
        /* @__PURE__ */ jsx87(WayThereRing, { mark: "setup-guide", ring }, "ring")
      );
      const noteH = noteRef.current?.offsetHeight || 140;
      const place = placeNote(ring, noteH, view.bandTop, view.bandBottom);
      const width = isPhone ? Math.max(0, view.vw - 24) : Math.max(220, Math.min(440, s.width, view.vw - 16));
      const left = isPhone ? 12 : Math.max(8, Math.min(s.left, view.vw - width - 8));
      const todo = Array.isArray(current.coach?.todo) ? current.coach.todo : [];
      overlays.push(
        /* @__PURE__ */ jsxs66(WayThereNote, { ref: noteRef, label: `Setup guide: ${current.title}`, arrow: place.arrow, top: place.top, left, width, children: [
          /* @__PURE__ */ jsx87("b", { children: current.title }),
          current.coach?.tip ? /* @__PURE__ */ jsx87("p", { children: current.coach.tip }) : null,
          todo.length > 0 ? /* @__PURE__ */ jsx87("ol", { children: todo.map((t, i) => /* @__PURE__ */ jsx87("li", { children: t }, i)) }) : null
        ] }, "note")
      );
    }
  }
  let confirmPanel = null;
  if (confirmOpen && closeEarly) {
    const lines = closeEarly.lines !== null && typeof closeEarly.lines === "object" ? closeEarly.lines : {};
    const items = [];
    for (const s of list) {
      if (s.done === true) continue;
      const raw = Object.prototype.hasOwnProperty.call(lines, s.id) ? lines[s.id] : void 0;
      if (typeof raw === "string" && raw.trim() !== "") items.push({ id: s.id, line: raw.trim() });
    }
    const hint = typeof closeEarly.reopenHint === "string" && closeEarly.reopenHint.trim() !== "" ? closeEarly.reopenHint.trim() : DEFAULT_REOPEN_HINT;
    confirmPanel = /* @__PURE__ */ jsxs66(Fragment14, { children: [
      /* @__PURE__ */ jsx87("div", { className: "sg-confirm-scrim", "aria-hidden": "true", "data-setup-guide-confirm-scrim": "", onClick: keepSettingUp }),
      /* @__PURE__ */ jsxs66(
        "div",
        {
          ref: confirmRef,
          className: "sg-confirm",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Close the setup guide?",
          "data-setup-guide-confirm": "",
          onKeyDown: onConfirmKey,
          children: [
            /* @__PURE__ */ jsx87("h2", { children: "Close the setup guide?" }),
            items.length > 0 ? /* @__PURE__ */ jsx87("ul", { "data-setup-guide-confirm-lines": "", children: items.map((it) => /* @__PURE__ */ jsx87("li", { "data-step-id": it.id, children: it.line }, it.id)) }) : null,
            /* @__PURE__ */ jsx87("p", { children: hint }),
            /* @__PURE__ */ jsxs66("div", { className: "sg-row", children: [
              /* @__PURE__ */ jsx87("button", { type: "button", className: "sg-btn", onClick: confirmCloseEarly, children: "Close the guide" }),
              /* @__PURE__ */ jsx87("button", { ref: keepRef, type: "button", className: "sg-btn sg-btn--primary", onClick: keepSettingUp, children: "Keep setting up" })
            ] })
          ]
        }
      )
    ] });
  }
  const bodyLayer = /* @__PURE__ */ jsxs66("div", { "data-setup-guide-root": "", ...{ [OWN_ATTR]: "" }, children: [
    /* @__PURE__ */ jsx87("style", { children: CSS }),
    reopened ? /* @__PURE__ */ jsx87("style", { children: CSS_REOPENED }) : null,
    showX ? /* @__PURE__ */ jsx87("style", { children: CSS_CLOSE_EARLY }) : null,
    /* @__PURE__ */ jsx87("div", { className: "sg-sr", role: "status", "aria-live": "polite", children: announcement }),
    overlays,
    layout !== "docked" ? card : null,
    minimized && !hidden ? showX ? /* @__PURE__ */ jsxs66("div", { className: "sg-pillbar", "data-setup-guide-pillbar": "", children: [
      /* @__PURE__ */ jsx87("button", { ref: pillRef, type: "button", className: "sg-pill", onClick: restore, children: pillText }),
      /* @__PURE__ */ jsx87(
        "button",
        {
          ref: pillXRef,
          type: "button",
          className: "sg-x",
          "aria-label": "Close the setup guide",
          "aria-haspopup": canCloseEarly ? "dialog" : void 0,
          "aria-expanded": canCloseEarly ? confirmFrom === "pill" : void 0,
          onClick: () => pressX("pill"),
          children: /* @__PURE__ */ jsx87(CloseIcon, {})
        }
      )
    ] }) : /* @__PURE__ */ jsx87("button", { ref: pillRef, type: "button", className: "sg-pill", onClick: restore, children: pillText }) : null,
    confirmPanel
  ] });
  return /* @__PURE__ */ jsxs66(Fragment14, { children: [
    createPortal(bodyLayer, document.body),
    layout === "docked" && card && dockCtx?.dock ? createPortal(card, dockCtx.dock) : null
  ] });
}
SetupGuide.displayName = "SetupGuide";

// src/components/image-crop-upload/ImageCropUpload.tsx
import * as React51 from "react";

// src/components/image-crop-upload/crop.ts
var ZOOM_MIN = 1;
var ZOOM_MAX = 3;
var VIEW_HEIGHT = 300;
var OUTPUT_MAX_SIDE = 4096;
var clamp2 = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
function outputSize(o) {
  const side = (v) => Math.round(clamp2(v, 1, OUTPUT_MAX_SIDE));
  return { width: side(o.width), height: side(o.height) };
}
function outputAspect(o) {
  const s = outputSize(o);
  return s.width / s.height;
}
function fitWholeFor(aspect2, facts) {
  const { width, height } = facts;
  const ok = (v) => Number.isFinite(v) && v > 0;
  if (!ok(width) || !ok(height) || !ok(aspect2)) return ZOOM_MIN;
  const r = width / height;
  return Math.min(ZOOM_MIN, aspect2 / r, r / aspect2);
}
function fitWholeZoom(output, facts) {
  return fitWholeFor(outputAspect(output), facts);
}
function choiceAspect(choice) {
  if (choice.fitWhole === true && Number.isFinite(choice.aspect) && choice.aspect > 0) return choice.aspect;
  return clamp2(choice.aspect, 0.25, 8);
}
function choiceZoom(facts, choice, aspect2) {
  if (!Number.isFinite(choice.zoom)) return ZOOM_MIN;
  return clamp2(choice.zoom, choice.fitWhole === true ? fitWholeFor(aspect2, facts) : ZOOM_MIN, ZOOM_MAX);
}
function cropRect(facts, choice) {
  const aspect2 = choiceAspect(choice);
  const zoom = choiceZoom(facts, choice, aspect2);
  let sw;
  let sh;
  if (facts.width / facts.height > aspect2) {
    sh = facts.height;
    sw = facts.height * aspect2;
  } else {
    sw = facts.width;
    sh = facts.width / aspect2;
  }
  sw /= zoom;
  sh /= zoom;
  if (zoom < ZOOM_MIN) {
    const along2 = (centre, size, span) => clamp2((Number.isFinite(centre) ? centre : 0.5) * size - span / 2, Math.min(0, size - span), Math.max(0, size - span));
    return { sx: along2(choice.centerX, facts.width, sw), sy: along2(choice.centerY, facts.height, sh), sw, sh };
  }
  const cx = clamp2(choice.centerX, 0, 1) * facts.width;
  const cy = clamp2(choice.centerY, 0, 1) * facts.height;
  const sx = clamp2(cx - sw / 2, 0, facts.width - sw);
  const sy = clamp2(cy - sh / 2, 0, facts.height - sh);
  return { sx, sy, sw, sh };
}
function destRect(output, src) {
  const { width, height } = outputSize(output);
  const scale = Math.min(width / src.sw, height / src.sh);
  const dw = src.sw * scale;
  const dh = src.sh * scale;
  const dx = (output.type ?? "image/png") === "image/png" ? 0 : (width - dw) / 2;
  return { dx, dy: (height - dh) / 2, dw, dh, width, height };
}
function placeCrop(facts, choice, output) {
  const win = cropRect(facts, choice);
  if (choiceZoom(facts, choice, choiceAspect(choice)) >= ZOOM_MIN) return { s: win, d: destRect(output, win) };
  const { width, height } = outputSize(output);
  const k = Math.min(width / win.sw, height / win.sh);
  const ox = (width - win.sw * k) / 2;
  const oy = (height - win.sh * k) / 2;
  const x0 = Math.max(0, win.sx);
  const y0 = Math.max(0, win.sy);
  const x1 = Math.min(facts.width, win.sx + win.sw);
  const y1 = Math.min(facts.height, win.sy + win.sh);
  const s = { sx: x0, sy: y0, sw: Math.max(0, x1 - x0), sh: Math.max(0, y1 - y0) };
  return { s, d: { dx: ox + (x0 - win.sx) * k, dy: oy + (y0 - win.sy) * k, dw: s.sw * k, dh: s.sh * k, width, height } };
}
function cropGeometry(output, facts, viewWidth) {
  const aspect2 = outputAspect(output);
  const room = Math.max(120, (Number.isFinite(viewWidth) && viewWidth > 0 ? viewWidth : 400) - 48);
  let ww = Math.min(room, aspect2 <= 1 ? 220 : 320);
  let wh = ww / aspect2;
  if (wh > VIEW_HEIGHT - 40) {
    wh = VIEW_HEIGHT - 40;
    ww = wh * aspect2;
  }
  const base = Math.max(ww / facts.width, wh / facts.height);
  return { ww, wh, base };
}
function clampOffset(g, facts, zoom, x, y, fitWhole = false) {
  const room = (shown, win) => fitWhole && zoom < ZOOM_MIN ? Math.abs(shown - win) / 2 : Math.max(0, (shown - win) / 2);
  const mx = room(facts.width * g.base * zoom, g.ww);
  const my = room(facts.height * g.base * zoom, g.wh);
  const c = (v, m) => Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0;
  return { x: c(x, mx), y: c(y, my) };
}
function choiceFrom(output, facts, g, zoom, x, y, fitWhole = false) {
  const s = g.base * zoom;
  const choice = {
    aspect: outputAspect(output),
    zoom,
    centerX: (facts.width / 2 - x / s) / facts.width,
    centerY: (facts.height / 2 - y / s) / facts.height
  };
  if (fitWhole) choice.fitWhole = true;
  return choice;
}

// src/components/image-crop-upload/image-facts.ts
function sniffImageCropType(b) {
  if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255) return "image/jpeg";
  if (b.length >= 8 && b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71 && b[4] === 13 && b[5] === 10 && b[6] === 26 && b[7] === 10) {
    return "image/png";
  }
  return null;
}
var u32 = (b, i) => (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0;
var u16 = (b, i) => b[i] << 8 | b[i + 1];
function readImageCropFacts(bytes) {
  const type = sniffImageCropType(bytes);
  if (type === "image/png") {
    if (bytes.length < 33 || String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]) !== "IHDR") return null;
    const width = u32(bytes, 16);
    const height = u32(bytes, 20);
    const colourType = bytes[25];
    let hasAlpha = colourType === 4 || colourType === 6;
    if (!hasAlpha) {
      let i = 8;
      while (i + 8 <= bytes.length) {
        const len = u32(bytes, i);
        const name = String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]);
        if (name === "tRNS") {
          hasAlpha = true;
          break;
        }
        if (name === "IDAT" || name === "IEND") break;
        i += 12 + len;
      }
    }
    if (width === 0 || height === 0) return null;
    return { type, width, height, hasAlpha };
  }
  if (type === "image/jpeg") {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 255) return null;
      const marker = bytes[i + 1];
      if (marker === 255) {
        i += 1;
        continue;
      }
      if (marker === 216 || marker >= 208 && marker <= 215 || marker === 1) {
        i += 2;
        continue;
      }
      const len = u16(bytes, i + 2);
      if (len < 2) return null;
      if (marker >= 192 && marker <= 207 && marker !== 196 && marker !== 200 && marker !== 204) {
        const height = u16(bytes, i + 5);
        const width = u16(bytes, i + 7);
        if (width === 0 || height === 0) return null;
        return { type, width, height, hasAlpha: false };
      }
      i += 2 + len;
    }
    return null;
  }
  return null;
}

// src/components/image-crop-upload/normalise.ts
var abortError = () => new DOMException("The image preparation was cancelled.", "AbortError");
var canvasNormalise = (src, facts, choice, output, signal) => new Promise((resolve, reject) => {
  if (signal?.aborted) {
    reject(abortError());
    return;
  }
  const jpeg = output.type === "image/jpeg";
  const img = new Image();
  const onAbort = () => {
    img.onload = null;
    img.onerror = null;
    img.removeAttribute("src");
    reject(abortError());
  };
  signal?.addEventListener("abort", onAbort, { once: true });
  const done = () => signal?.removeEventListener("abort", onAbort);
  img.onload = () => {
    done();
    try {
      const { s, d } = placeCrop(facts, choice, output);
      const canvas = document.createElement("canvas");
      canvas.width = d.width;
      canvas.height = d.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("This browser can't prepare the image. Try another browser."));
        return;
      }
      if (jpeg) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, d.width, d.height);
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, s.sx, s.sy, s.sw, s.sh, d.dx, d.dy, d.dw, d.dh);
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("The image couldn't be prepared. Try another file.")),
        jpeg ? "image/jpeg" : "image/png",
        jpeg ? 0.9 : void 0
      );
    } catch (e) {
      reject(e instanceof Error ? e : new Error(String(e)));
    }
  };
  img.onerror = () => {
    done();
    reject(new Error("This image couldn't be read. Save it again as a JPEG or PNG and upload that."));
  };
  img.src = src;
});

// src/components/image-crop-upload/ImageCropUpload.tsx
import { jsx as jsx88, jsxs as jsxs67 } from "react/jsx-runtime";
var MB = 1024 * 1024;
var ZOOM_STEP = 0.05;
var NUDGE = 4;
var HEAD_BYTES = 256 * 1024;
var TYPE_WORD = { "image/jpeg": "JPEG", "image/png": "PNG" };
var DEFAULT_LABELS = {
  trigger: "Choose an image",
  dialog: "Move and zoom your image",
  save: "Save",
  saving: "Preparing\u2026",
  cancel: "Cancel",
  zoom: "Zoom",
  replace: "Upload a different file",
  position: "Image position. Drag to move it, or use the arrow keys.",
  shapeAdvice: "This image is a different shape from the space. Zooming out keeps all of it."
};
function shapeDiffers(facts, out) {
  const p = facts.width * out.height;
  const q = facts.height * out.width;
  if (!(Number.isFinite(p) && Number.isFinite(q) && p > 0 && q > 0)) return false;
  return Math.max(p, q) * 4 > Math.min(p, q) * 5;
}
function formatImageBytes(n) {
  if (!Number.isFinite(n) || n < 0) return "0 bytes";
  if (n >= MB) return `${Math.round(n / MB * 10) / 10} MB`;
  if (n >= 1024) return `${Math.round(n / 1024 * 10) / 10} KB`;
  return `${Math.round(n)} bytes`;
}
function typeList(accept) {
  const words = accept.map((t) => TYPE_WORD[t]);
  return words.length <= 1 ? words[0] ?? "JPEG" : `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`;
}
function defaultMessages(accept, maxBytes) {
  const list = typeList(accept);
  return {
    tooLarge: `The image must be ${formatImageBytes(maxBytes)} or smaller.`,
    empty: "The file is empty.",
    wrongType: `Use a ${list} image. Other image types (like SVG, GIF or WebP) can't be used.`,
    typeMismatch: `The file's type doesn't match its contents. Save it again as a ${list} and upload that.`,
    unreadable: `This image couldn't be read. Save it again as a ${list} and upload that.`,
    prepareFailed: "The image couldn't be prepared. Try again."
  };
}
function declared(type) {
  const t = type.trim().toLowerCase();
  return t === "image/jpg" || t === "image/pjpeg" ? "image/jpeg" : t;
}
async function readHead(file) {
  const part2 = file.slice(0, HEAD_BYTES);
  if (typeof part2.arrayBuffer === "function") return new Uint8Array(await part2.arrayBuffer());
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(new Uint8Array(r.result));
    r.onerror = () => reject(r.error ?? new Error("The file couldn't be read."));
    r.readAsArrayBuffer(part2);
  });
}
var isAbort = (e) => e?.name === "AbortError";
var ImageCropUpload = React51.forwardRef(function ImageCropUpload2({
  output,
  onConfirm,
  onCancel,
  accept = ["image/jpeg", "image/png"],
  maxBytes = MB,
  guidance,
  labels: labelsProp,
  messages: messagesProp,
  advise,
  allowFitWhole = false,
  fileName = "image",
  disabled = false,
  className,
  normalise = canvasNormalise
}, ref) {
  const id = React51.useId();
  const statusId = `${id}-status`;
  const guidanceId = `${id}-guidance`;
  const labels = { ...DEFAULT_LABELS, ...labelsProp, shapeAdvice: labelsProp?.shapeAdvice ?? DEFAULT_LABELS.shapeAdvice };
  const limit = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : MB;
  const accepted = accept.length > 0 ? accept : ["image/jpeg", "image/png"];
  const messages = { ...defaultMessages(accepted, limit), ...messagesProp };
  const inputRef = React51.useRef(null);
  const triggerRef = React51.useRef(null);
  const urlRef = React51.useRef(null);
  const abortRef = React51.useRef(null);
  const preparingRef = React51.useRef(false);
  const refocusRef = React51.useRef(false);
  const lifeRef = React51.useRef({ alive: true });
  const genRef = React51.useRef(0);
  const [picked, setPicked] = React51.useState(null);
  const [error, setError] = React51.useState(null);
  const [preparing, setPreparing] = React51.useState(false);
  const [dragOver, setDragOver] = React51.useState(false);
  const setTriggerRef = React51.useCallback(
    (el) => {
      triggerRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    },
    [ref]
  );
  const releaseUrl = React51.useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);
  React51.useEffect(() => {
    const life = { alive: true };
    lifeRef.current = life;
    return () => {
      life.alive = false;
      genRef.current++;
      abortRef.current?.abort();
      abortRef.current = null;
      releaseUrl();
    };
  }, [releaseUrl]);
  React51.useEffect(() => {
    if (!picked && refocusRef.current) {
      refocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [picked]);
  const choose = () => {
    if (disabled || preparingRef.current) return;
    inputRef.current?.click();
  };
  const onFile = async (file) => {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    const life = lifeRef.current;
    const gen = ++genRef.current;
    const current = () => life.alive && gen === genRef.current;
    setError(null);
    if (file.size === 0) {
      setError(messages.empty);
      return;
    }
    if (file.size > limit) {
      setError(messages.tooLarge);
      return;
    }
    let head;
    try {
      head = await readHead(file);
    } catch (e) {
      if (!current()) return;
      console.error("[ImageCropUpload] reading the picked file failed:", e instanceof Error ? e.message : String(e));
      setError(messages.unreadable);
      return;
    }
    if (!current()) return;
    const sniffed = sniffImageCropType(head);
    if (!sniffed || !accepted.includes(sniffed)) {
      setError(messages.wrongType);
      return;
    }
    const said = declared(file.type ?? "");
    if (said && said !== sniffed) {
      setError(messages.typeMismatch);
      return;
    }
    const facts = readImageCropFacts(head);
    if (!facts) {
      setError(messages.unreadable);
      return;
    }
    let advice = null;
    try {
      advice = advise ? advise(facts) : null;
    } catch (e) {
      console.error("[ImageCropUpload] the caller's advise() threw:", e instanceof Error ? e.message : String(e));
    }
    releaseUrl();
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    setPicked({ url, facts, advice });
  };
  const close = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    preparingRef.current = false;
    setPreparing(false);
    releaseUrl();
    refocusRef.current = true;
    setPicked(null);
  };
  const cancel = () => {
    if (!urlRef.current && !picked) return;
    close();
    onCancel?.();
  };
  const confirm = async (choice) => {
    if (!picked || preparingRef.current) return;
    const life = lifeRef.current;
    if (!life.alive) return;
    preparingRef.current = true;
    setPreparing(true);
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const live = () => life.alive && !ctrl.signal.aborted;
    const { url, facts } = picked;
    const out = { ...output, ...outputSize(output) };
    const type = output.type ?? "image/png";
    let blob;
    try {
      blob = await normalise(url, facts, choice, out, ctrl.signal);
    } catch (e) {
      if (!live() || isAbort(e)) return;
      console.error("[ImageCropUpload] preparing the crop failed:", e instanceof Error ? e.message : String(e));
      close();
      setError(e instanceof Error && e.message ? e.message : messages.prepareFailed);
      return;
    }
    if (!live()) return;
    abortRef.current = null;
    close();
    const file = new File([blob], `${fileName || "image"}.${type === "image/jpeg" ? "jpg" : "png"}`, { type });
    try {
      const done = onConfirm({ file, width: out.width, height: out.height, type });
      if (done && typeof done.then === "function") {
        done.catch((e) => console.error("[ImageCropUpload] onConfirm rejected:", e instanceof Error ? e.message : String(e)));
      }
    } catch (e) {
      console.error("[ImageCropUpload] onConfirm threw:", e instanceof Error ? e.message : String(e));
    }
  };
  const replace = () => {
    cancel();
    choose();
  };
  const busy = disabled || preparing;
  return /* @__PURE__ */ jsxs67("div", { className: ["icu", className].filter(Boolean).join(" "), "data-testid": "image-crop-upload", children: [
    /* @__PURE__ */ jsx88("style", { children: CSS2 }),
    /* @__PURE__ */ jsxs67(
      "button",
      {
        ref: setTriggerRef,
        type: "button",
        className: "icu-trigger",
        "data-drag": dragOver ? "" : void 0,
        onClick: choose,
        disabled: busy,
        "aria-describedby": guidance ? `${guidanceId} ${statusId}` : statusId,
        onDragOver: (e) => {
          if (busy) return;
          e.preventDefault();
          setDragOver(true);
        },
        onDragLeave: () => setDragOver(false),
        onDrop: (e) => {
          e.preventDefault();
          setDragOver(false);
          if (busy) return;
          void onFile(e.dataTransfer?.files?.[0]);
        },
        children: [
          /* @__PURE__ */ jsx88("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true", children: /* @__PURE__ */ jsx88("path", { d: "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3", strokeLinecap: "round", strokeLinejoin: "round" }) }),
          /* @__PURE__ */ jsx88("span", { children: dragOver ? "Drop to choose this file" : labels.trigger })
        ]
      }
    ),
    guidance ? /* @__PURE__ */ jsx88("div", { id: guidanceId, className: "icu-guidance", children: guidance }) : null,
    /* @__PURE__ */ jsx88(
      "input",
      {
        ref: inputRef,
        type: "file",
        accept: accepted.join(","),
        tabIndex: -1,
        "aria-hidden": "true",
        className: "icu-file",
        onChange: (ev) => void onFile(ev.target.files?.[0])
      }
    ),
    /* @__PURE__ */ jsx88("div", { id: statusId, "aria-live": "polite", className: "icu-status", children: error ? /* @__PURE__ */ jsxs67("p", { role: "alert", className: "icu-error", children: [
      /* @__PURE__ */ jsxs67("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsx88("circle", { cx: "8", cy: "8", r: "7", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }),
        /* @__PURE__ */ jsx88("path", { d: "M8 4.5v4.2M8 11.2v.3", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" })
      ] }),
      /* @__PURE__ */ jsx88("span", { children: error })
    ] }) : null }),
    picked ? /* @__PURE__ */ jsx88(
      CropWindow,
      {
        output,
        allowFitWhole: allowFitWhole === true,
        picked,
        preparing,
        labels,
        onCancel: cancel,
        onConfirm: (choice) => void confirm(choice),
        onReplace: replace
      }
    ) : null
  ] });
});
ImageCropUpload.displayName = "ImageCropUpload";
var FOCUSABLE3 = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function CropWindow({ output, allowFitWhole, picked, preparing, labels, onCancel, onConfirm, onReplace }) {
  const zoomLabelId = `${React51.useId()}-zoom`;
  const dialogRef = React51.useRef(null);
  const viewRef = React51.useRef(null);
  const trackRef = React51.useRef(null);
  const dragRef = React51.useRef(null);
  const zDragRef = React51.useRef(false);
  const { facts } = picked;
  const zoomMin = allowFitWhole ? fitWholeZoom(output, facts) : ZOOM_MIN;
  const [viewWidth, setViewWidth] = React51.useState(400);
  const [zoom, setZoom] = React51.useState(zoomMin);
  const [pos, setPos] = React51.useState({ x: 0, y: 0 });
  const g = cropGeometry(output, facts, viewWidth);
  const out = outputSize(output);
  const jpeg = output.type === "image/jpeg";
  const shapeOff = allowFitWhole && shapeDiffers(facts, out);
  const [shapeSaid, setShapeSaid] = React51.useState(false);
  React51.useEffect(() => {
    if (shapeOff) setShapeSaid(true);
  }, [shapeOff]);
  React51.useEffect(() => {
    const w = viewRef.current?.getBoundingClientRect().width ?? 0;
    if (w > 0) setViewWidth(w);
    viewRef.current?.focus();
  }, []);
  const cancelRef = React51.useRef(onCancel);
  cancelRef.current = onCancel;
  React51.useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancelRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const trap = (e) => {
    if (e.key !== "Tab") return;
    const root = dialogRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll(FOCUSABLE3));
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !root.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !root.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  };
  const zoomRef = React51.useRef(zoomMin);
  const setZoomTo = (z) => {
    const c = Math.max(zoomMin, Math.min(ZOOM_MAX, Number.isFinite(z) ? z : zoomMin));
    const nz = c <= zoomMin ? zoomMin : Math.max(zoomMin, Math.round(c * 100) / 100);
    zoomRef.current = nz;
    setZoom(nz);
    setPos((p) => clampOffset(g, facts, nz, p.x, p.y, allowFitWhole));
  };
  const zoomFromX = (clientX) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r || r.width <= 0) return;
    const f = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    setZoomTo(zoomMin + f * (ZOOM_MAX - zoomMin));
  };
  const capture = (e) => {
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch (err) {
      console.warn("[ImageCropUpload] pointer capture failed:", err instanceof Error ? err.message : String(err));
    }
  };
  const dispW = facts.width * g.base * zoom;
  const dispH = facts.height * g.base * zoom;
  const zPct = (zoom - zoomMin) / (ZOOM_MAX - zoomMin) * 100;
  return /* @__PURE__ */ jsx88("div", { className: "icu-backdrop", onMouseDown: (e) => e.target === e.currentTarget && onCancel(), children: /* @__PURE__ */ jsxs67("div", { ref: dialogRef, role: "dialog", "aria-modal": "true", "aria-label": labels.dialog, className: "icu-dialog", onKeyDown: trap, children: [
    /* @__PURE__ */ jsxs67(
      "div",
      {
        ref: viewRef,
        tabIndex: 0,
        role: "group",
        "aria-label": labels.position,
        className: "icu-view",
        style: { height: VIEW_HEIGHT },
        onPointerDown: (e) => {
          capture(e);
          dragRef.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
        },
        onPointerMove: (e) => {
          const d = dragRef.current;
          if (d) setPos(clampOffset(g, facts, zoom, d.ox + e.clientX - d.sx, d.oy + e.clientY - d.sy, allowFitWhole));
        },
        onPointerUp: () => {
          dragRef.current = null;
        },
        onPointerCancel: () => {
          dragRef.current = null;
        },
        onKeyDown: (e) => {
          const m = { ArrowLeft: [-NUDGE, 0], ArrowRight: [NUDGE, 0], ArrowUp: [0, -NUDGE], ArrowDown: [0, NUDGE] }[e.key];
          if (!m) return;
          e.preventDefault();
          setPos((p) => clampOffset(g, facts, zoom, p.x + m[0], p.y + m[1], allowFitWhole));
        },
        children: [
          allowFitWhole ? (
            // 2686: behind the image, inside the window, the empty area as the file will have it (white for a JPEG; a
            // checkerboard for a PNG's transparency). Only visible where the zoomed-out image doesn't cover the window.
            /* @__PURE__ */ jsx88(
              "div",
              {
                "aria-hidden": "true",
                className: "icu-fill",
                "data-fill": jpeg ? "white" : "transparent",
                style: { width: g.ww, height: g.wh, marginLeft: -g.ww / 2, marginTop: -g.wh / 2, borderRadius: output.round ? "50%" : 8 }
              }
            )
          ) : null,
          /* @__PURE__ */ jsx88(
            "img",
            {
              src: picked.url,
              alt: "",
              draggable: false,
              className: "icu-img",
              style: { width: dispW, height: dispH, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }
            }
          ),
          /* @__PURE__ */ jsx88(
            "div",
            {
              "aria-hidden": "true",
              className: "icu-window",
              style: { width: g.ww, height: g.wh, marginLeft: -g.ww / 2, marginTop: -g.wh / 2, borderRadius: output.round ? "50%" : 8 }
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs67("div", { className: "icu-zoom", children: [
      /* @__PURE__ */ jsx88("span", { id: zoomLabelId, className: "icu-zoom-label", children: labels.zoom }),
      /* @__PURE__ */ jsxs67(
        "div",
        {
          ref: trackRef,
          role: "slider",
          tabIndex: 0,
          "aria-labelledby": zoomLabelId,
          "aria-valuemin": zoomMin,
          "aria-valuemax": ZOOM_MAX,
          "aria-valuenow": zoom,
          "aria-valuetext": `${zoom.toFixed(2)} times`,
          className: "icu-track",
          onPointerDown: (e) => {
            capture(e);
            zDragRef.current = true;
            zoomFromX(e.clientX);
          },
          onPointerMove: (e) => {
            if (zDragRef.current) zoomFromX(e.clientX);
          },
          onPointerUp: () => {
            zDragRef.current = false;
          },
          onPointerCancel: () => {
            zDragRef.current = false;
          },
          onKeyDown: (e) => {
            if (e.key === "Home" || e.key === "End") {
              e.preventDefault();
              setZoomTo(e.key === "Home" ? zoomMin : ZOOM_MAX);
              return;
            }
            const step = { ArrowLeft: -ZOOM_STEP, ArrowDown: -ZOOM_STEP, ArrowRight: ZOOM_STEP, ArrowUp: ZOOM_STEP, PageDown: -0.25, PageUp: 0.25 }[e.key];
            if (step === void 0) return;
            e.preventDefault();
            setZoomTo(zoomRef.current + step);
          },
          children: [
            /* @__PURE__ */ jsx88("span", { "aria-hidden": "true", className: "icu-rail" }),
            /* @__PURE__ */ jsx88("span", { "aria-hidden": "true", className: "icu-thumb", style: { left: `${zPct}%` } })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs67("p", { className: "icu-output", children: [
      "Output: ",
      out.width,
      "\xD7",
      out.height,
      "px (",
      output.shape,
      ")"
    ] }),
    allowFitWhole ? /* @__PURE__ */ jsx88("p", { "aria-live": "polite", className: "icu-shape", children: shapeOff && shapeSaid ? labels.shapeAdvice : null }) : null,
    picked.advice ? /* @__PURE__ */ jsxs67("div", { className: "icu-advice", children: [
      /* @__PURE__ */ jsx88("p", { role: "note", children: picked.advice }),
      /* @__PURE__ */ jsx88("button", { type: "button", className: "icu-link", onClick: onReplace, children: labels.replace })
    ] }) : null,
    /* @__PURE__ */ jsxs67("div", { className: "icu-actions", children: [
      /* @__PURE__ */ jsx88("button", { type: "button", className: "icu-btn", onClick: onCancel, children: labels.cancel }),
      /* @__PURE__ */ jsxs67(
        "button",
        {
          type: "button",
          className: "icu-btn icu-btn--primary",
          onClick: () => onConfirm(choiceFrom(output, facts, g, zoom, pos.x, pos.y, allowFitWhole)),
          disabled: preparing,
          children: [
            /* @__PURE__ */ jsx88("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ jsx88("path", { d: "M3 8.5l3.2 3L13 4.5", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }) }),
            preparing ? labels.saving : labels.save
          ]
        }
      )
    ] })
  ] }) });
}
var CSS2 = `
.icu{display:flex;flex-direction:column;gap:6px;font-family:var(--font-ui, inherit)}
.icu-trigger{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;min-width:44px;width:fit-content;padding:0 16px;border-radius:8px;border:1px dashed var(--card-border, #D1D5DB);background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.icu-trigger:hover{background:var(--neutral-50, #FAFBFC)}
.icu-trigger[data-drag]{border-style:solid;border-color:var(--brand-primary, #3B5998);background:var(--brand-primary-light, rgba(59, 89, 152, 0.15))}
.icu-trigger:disabled{opacity:.6;cursor:not-allowed}
.icu-trigger:focus-visible,.icu-btn:focus-visible,.icu-link:focus-visible,.icu-track:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.icu-guidance{font-size:13px;line-height:1.45;color:var(--muted-foreground, var(--neutral-600, #525B62))}
.icu-file{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.icu-status:empty{display:none}
.icu-error{display:flex;align-items:flex-start;gap:6px;margin:0;font-size:13px;line-height:1.45;color:var(--error, #B91C1C)}
.icu-error svg{flex:none;margin-top:2px}
.icu-backdrop{position:fixed;inset:0;z-index:var(--z-modal, 50);display:flex;align-items:center;justify-content:center;padding:16px;background:var(--image-crop-backdrop, rgba(0, 0, 0, 0.6))}
.icu-dialog{box-sizing:border-box;width:100%;max-width:448px;max-height:92vh;overflow:hidden auto;border-radius:20px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);box-shadow:var(--shadow-xl, 0 24px 60px rgba(0, 0, 0, 0.3))}
.icu-view{position:relative;overflow:hidden;user-select:none;touch-action:none;cursor:grab;background:var(--neutral-200, #E5E7EB)}
.icu-view:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:-2px}
.icu-img{position:absolute;left:50%;top:50%;max-width:none;pointer-events:none}
.icu-window{position:absolute;left:50%;top:50%;box-sizing:border-box;pointer-events:none;border:1px solid var(--card-background, #FFFFFF);box-shadow:0 0 0 9999px var(--image-crop-scrim, rgba(0, 0, 0, 0.55))}
.icu-zoom{display:flex;align-items:center;gap:16px;padding:10px 24px 4px}
.icu-zoom-label{font-size:14px;color:var(--muted-foreground, var(--neutral-600, #525B62))}
.icu-track{position:relative;flex:1;height:44px;border-radius:6px;cursor:pointer;touch-action:none}
.icu-rail{position:absolute;left:0;right:0;top:19px;height:6px;border-radius:3px;background:var(--neutral-300, #CBD5E1)}
.icu-thumb{position:absolute;top:11px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:var(--brand-primary, #3B5998);box-shadow:var(--shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.3))}
.icu-output{margin:0;padding:0 24px 10px;text-align:center;font-size:12px;color:var(--muted-foreground, var(--neutral-600, #525B62))}
.icu-fill{position:absolute;left:50%;top:50%;box-sizing:border-box;pointer-events:none}
.icu-fill[data-fill="white"]{background:var(--image-crop-jpeg-fill, #FFFFFF)}
.icu-fill[data-fill="transparent"]{background-color:var(--image-crop-checker-light, var(--neutral-50, #FAFBFC));background-image:conic-gradient(var(--image-crop-checker-dark, var(--neutral-100, #D1D5DB)) 25%, transparent 0 50%, var(--image-crop-checker-dark, var(--neutral-100, #D1D5DB)) 0 75%, transparent 0);background-size:16px 16px}
.icu-shape{margin:0;padding:0 24px 10px;text-align:center;font-size:13px;line-height:1.45;color:var(--foreground, #2D3339)}
.icu-shape:empty{display:none}
.icu-advice{display:flex;flex-direction:column;gap:8px;padding:0 24px 12px}
.icu-advice p{margin:0;font-size:13px;line-height:1.45;color:var(--foreground, #2D3339)}
.icu-link{align-self:flex-start;min-height:44px;padding:0;border:0;background:none;font:inherit;font-size:14px;color:var(--brand-primary, #3B5998);text-decoration:underline;cursor:pointer}
.icu-actions{display:flex;gap:14px;padding:0 24px 22px}
.icu-btn{display:inline-flex;flex:1;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 16px;border-radius:12px;border:1px solid var(--card-border, #D1D5DB);background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-size:16px;font-weight:500;cursor:pointer}
.icu-btn:hover{background:var(--neutral-50, #FAFBFC)}
.icu-btn--primary{border-color:var(--brand-primary, #3B5998);background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);font-weight:600}
.icu-btn--primary:hover{background:var(--brand-primary, #3B5998);opacity:.92}
.icu-btn:disabled{opacity:.6;cursor:not-allowed}
`;

// src/components/split-handle/SplitHandle.tsx
import * as React52 from "react";

// src/lib/split-handle.ts
var SPLIT_HANDLE_DEFAULTS = Object.freeze({ min: 35, max: 75, step: 2, defaultValue: 58 });
var finite = (v) => typeof v === "number" && Number.isFinite(v);
var pct = (v) => Math.min(100, Math.max(0, v));
function resolveSplitBounds(input = {}) {
  let min = pct(finite(input.min) ? input.min : SPLIT_HANDLE_DEFAULTS.min);
  let max = pct(finite(input.max) ? input.max : SPLIT_HANDLE_DEFAULTS.max);
  if (min > max) [min, max] = [max, min];
  const step = finite(input.step) && input.step > 0 ? input.step : SPLIT_HANDLE_DEFAULTS.step;
  const wanted = finite(input.defaultValue) ? input.defaultValue : SPLIT_HANDLE_DEFAULTS.defaultValue;
  return { min, max, step, defaultValue: Math.min(max, Math.max(min, wanted)) };
}

// src/components/split-handle/SplitHandle.tsx
import { Fragment as Fragment15, jsx as jsx89, jsxs as jsxs68 } from "react/jsx-runtime";
var DEFAULT_STACK_BELOW = 860;
var DEFAULT_GRIP_TOP = 220;
var CSS3 = `
.rui-split-handle{position:relative;z-index:1;display:flex;justify-content:center;align-items:flex-start;box-sizing:border-box;flex:0 0 44px;width:44px;min-width:44px;margin:0 -10px;border-radius:10px;cursor:col-resize;touch-action:none;user-select:none;-webkit-user-select:none;outline:none}
.rui-split-handle[hidden]{display:none}
.rui-split-handle:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.rui-split-handle__grip{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:6px;height:56px;border-radius:3px;background:var(--neutral-300, #B0B7BF);transition:background-color .15s}
.rui-split-handle:hover .rui-split-handle__grip,.rui-split-handle:focus-visible .rui-split-handle__grip,.rui-split-handle[data-dragging="true"] .rui-split-handle__grip{background:var(--brand-primary, #3B5998)}
.rui-split-handle__dot{display:block;width:2px;height:2px;border-radius:50%;background:var(--card-background, #FFFFFF)}
@media (prefers-reduced-motion: reduce){.rui-split-handle__grip{transition:none}}
`;
function stackQuery(stackBelow) {
  return stackBelow > 0 ? `(max-width: ${stackBelow - 0.02}px)` : null;
}
function useMatches(query) {
  const [matches, setMatches] = React52.useState(false);
  React52.useEffect(() => {
    if (query === null || typeof window === "undefined" || typeof window.matchMedia !== "function") {
      setMatches(false);
      return void 0;
    }
    let mql;
    try {
      mql = window.matchMedia(query);
    } catch (err) {
      console.error("[SplitHandle] matchMedia failed", { query, err });
      setMatches(false);
      return void 0;
    }
    const onChange = () => setMatches(mql.matches);
    onChange();
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    mql.addListener?.(onChange);
    return () => mql.removeListener?.(onChange);
  }, [query]);
  return matches;
}
var SplitHandle = React52.forwardRef(function SplitHandle2({
  value,
  onChange,
  rowRef,
  "aria-label": ariaLabel,
  min,
  max,
  step,
  defaultValue,
  controls,
  stackBelow = DEFAULT_STACK_BELOW,
  gripTop = DEFAULT_GRIP_TOP,
  className,
  style,
  onKeyDown,
  onPointerDown,
  onDoubleClick,
  ...rest
}, ref) {
  const bounds = resolveSplitBounds({ min, max, step, defaultValue });
  const below = typeof stackBelow === "number" && Number.isFinite(stackBelow) && stackBelow > 0 ? stackBelow : 0;
  const stacked = useMatches(stackQuery(below));
  const rawId = React52.useId();
  const scope = `rui-split-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [dragging, setDragging] = React52.useState(false);
  const dragRef = React52.useRef(null);
  const shown = Number.isFinite(value) ? Math.min(bounds.max, Math.max(bounds.min, value)) : bounds.defaultValue;
  const latest = React52.useRef({ bounds, onChange, rowRef, value: shown });
  latest.current = { bounds, onChange, rowRef, value: shown };
  const emit = React52.useCallback((next) => {
    const L = latest.current;
    const v = Math.min(L.bounds.max, Math.max(L.bounds.min, next));
    if (!Number.isFinite(v) || v === L.value) return;
    try {
      L.onChange(v);
    } catch (err) {
      console.error("[SplitHandle] onChange threw", { value: v, err });
    }
  }, []);
  React52.useEffect(
    () => () => {
      dragRef.current?.stop();
    },
    []
  );
  const startDrag = (e) => {
    onPointerDown?.(e);
    if (e.defaultPrevented) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    dragRef.current?.stop();
    const el = e.currentTarget;
    const pointerId = e.pointerId;
    try {
      el.setPointerCapture?.(pointerId);
    } catch (err) {
      console.warn("[SplitHandle] pointer capture failed; the drag follows window events", { err });
    }
    const move = (ev) => {
      if (ev.pointerId !== pointerId) return;
      const r = latest.current.rowRef.current?.getBoundingClientRect();
      if (!r || !(r.width > 0)) return;
      emit((ev.clientX - r.left) / r.width * 100);
    };
    const end = (ev) => {
      if (ev.pointerId === pointerId) drag.stop();
    };
    const drag = {
      stop: () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        try {
          if (el.hasPointerCapture?.(pointerId)) el.releasePointerCapture(pointerId);
        } catch (err) {
          console.warn("[SplitHandle] releasing the pointer capture failed", { err });
        }
        if (dragRef.current === drag) {
          dragRef.current = null;
          setDragging(false);
        }
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    dragRef.current = drag;
    setDragging(true);
  };
  const onKey = (e) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const b = latest.current.bounds;
    const v = latest.current.value;
    const next = e.key === "ArrowLeft" ? v - b.step : e.key === "ArrowRight" ? v + b.step : e.key === "Home" ? b.min : e.key === "End" ? b.max : null;
    if (next === null) return;
    e.preventDefault();
    emit(next);
  };
  const reset = (e) => {
    onDoubleClick?.(e);
    if (e.defaultPrevented) return;
    emit(latest.current.bounds.defaultValue);
  };
  const query = stackQuery(below);
  const center = gripTop === "center";
  const top = !center && typeof gripTop === "number" && Number.isFinite(gripTop) && gripTop >= 0 ? gripTop : DEFAULT_GRIP_TOP;
  return /* @__PURE__ */ jsxs68(Fragment15, { children: [
    /* @__PURE__ */ jsx89("style", { children: CSS3 + (query ? `@media ${query}{.${scope}{display:none}}` : "") }),
    /* @__PURE__ */ jsx89(
      "div",
      {
        ref,
        ...rest,
        role: "separator",
        "aria-orientation": "vertical",
        "aria-label": ariaLabel,
        "aria-valuemin": bounds.min,
        "aria-valuemax": bounds.max,
        "aria-valuenow": Math.round(shown),
        "aria-controls": controls,
        tabIndex: 0,
        hidden: stacked || void 0,
        "data-dragging": dragging ? "true" : "false",
        className: cn("rui-split-handle", scope, className),
        style: { alignItems: center ? "center" : "flex-start", paddingTop: center ? 0 : top, ...style },
        onPointerDown: startDrag,
        onKeyDown: onKey,
        onDoubleClick: reset,
        children: /* @__PURE__ */ jsxs68("span", { className: "rui-split-handle__grip", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx89("span", { className: "rui-split-handle__dot" }),
          /* @__PURE__ */ jsx89("span", { className: "rui-split-handle__dot" }),
          /* @__PURE__ */ jsx89("span", { className: "rui-split-handle__dot" })
        ] })
      }
    )
  ] });
});
SplitHandle.displayName = "SplitHandle";

// src/components/builder-top-card/BuilderTopCard.tsx
import * as React53 from "react";
import { Fragment as Fragment16, jsx as jsx90, jsxs as jsxs69 } from "react/jsx-runtime";
var CSS4 = `
.rui-btc{display:flex;flex-wrap:wrap;align-items:flex-end;gap:16px;box-sizing:border-box;padding:18px 20px;background:var(--card-background, #FFFFFF);border:1px solid var(--card-border, #E5E7EB);border-radius:20px;color:var(--primary-text, var(--foreground, #111827))}
.rui-btc *,.rui-btc *::before,.rui-btc *::after{box-sizing:border-box}
.rui-btc-field{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0}
.rui-btc-label{font-size:15px;font-weight:500;color:var(--neutral-700, #374151)}
.rui-btc-select{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:48px;margin:0;padding:11px 16px;border:1px solid var(--neutral-300, #B0B7BF);border-radius:14px;background:var(--card-background, #FFFFFF);color:var(--primary-text, var(--foreground, #111827));font:inherit;font-size:15px;line-height:1.4;text-align:left;cursor:pointer}
.rui-btc-select:disabled{cursor:not-allowed;opacity:.6}
.rui-btc-select:focus-visible,.rui-btc-btn:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.rui-btc-select > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rui-btc-chev{flex:none;transition:transform .15s}
.rui-btc-chev[data-open="true"]{transform:rotate(180deg)}
.rui-btc-list{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:30;max-height:280px;margin:0;padding:6px;overflow:auto;list-style:none;background:var(--card-background, #FFFFFF);border:1px solid var(--card-border, #E5E7EB);border-radius:14px;box-shadow:var(--shadow-lg, 0 14px 36px rgba(17, 24, 39, 0.14));outline:none}
.rui-btc-opt{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 12px;border-radius:10px;font-size:15px;color:var(--primary-text, var(--foreground, #111827));cursor:pointer}
.rui-btc-opt > span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rui-btc-opt[data-active="true"]{background:var(--row-background, #F4F6F8);outline:2px solid var(--brand-primary, #3B5998);outline-offset:-2px}
.rui-btc-opt[aria-selected="true"]{font-weight:600}
.rui-btc-opt--dup{justify-content:flex-start;margin-top:6px;position:relative;color:var(--brand-primary, #3B5998);font-weight:600}
.rui-btc-opt--dup::before{content:"";position:absolute;left:4px;right:4px;top:-4px;border-top:1px solid var(--card-border, #E5E7EB)}
.rui-btc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 18px;border:1px solid var(--neutral-300, #B0B7BF);border-radius:14px;background:var(--card-background, #FFFFFF);color:var(--primary-text, var(--foreground, #111827));font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.rui-btc-btn:hover{background:var(--row-background, #F4F6F8)}
.rui-btc-btn:disabled{cursor:wait;opacity:.6}
.rui-btc-btn--small{min-height:44px;font-size:14px}
.rui-btc-status{display:flex;flex-wrap:wrap;align-items:center;gap:12px;min-height:48px}
.rui-btc-state{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--secondary-text, #6B7280)}
.rui-btc-state[data-kind="saved"]{color:var(--status-success-text, var(--success, #166534))}
.rui-btc-state[data-kind="error"]{color:var(--status-error-text, var(--error, #DC2626))}
.rui-btc-err{font-size:12px;color:var(--status-error-text, var(--error, #DC2626))}
@media (prefers-reduced-motion: reduce){.rui-btc-chev{transition:none}}
`;
var NAME_MAX = 120;
function word(v, fallback) {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : fallback;
}
function capFirst(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function defaultLabels(thing, things) {
  return {
    load: `Load ${things}`,
    placeholder: `Choose a ${thing}`,
    empty: `No ${things} yet`,
    duplicate: (current) => `Duplicate ${current}`,
    name: `${capFirst(thing)} name`,
    new: `New ${thing}`,
    creating: "Creating\u2026",
    saved: "All changes saved",
    saving: "Saving\u2026",
    error: "Changes not saved."
  };
}
function resolveLabels(thing, things, over) {
  const d = defaultLabels(thing, things);
  const o = over ?? {};
  return {
    load: word(o.load, d.load),
    placeholder: word(o.placeholder, d.placeholder),
    empty: word(o.empty, d.empty),
    duplicate: typeof o.duplicate === "function" ? o.duplicate : d.duplicate,
    name: word(o.name, d.name),
    new: word(o.new, d.new),
    creating: word(o.creating, d.creating),
    saved: word(o.saved, d.saved),
    saving: word(o.saving, d.saving),
    error: word(o.error, d.error)
  };
}
function call(what, fn) {
  if (typeof fn !== "function") return;
  try {
    fn();
  } catch (err) {
    console.error(`[BuilderTopCard] ${what} threw`, { err });
  }
}
function Check7() {
  return /* @__PURE__ */ jsx90("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx90("path", { d: "M3 8.5l3.2 3L13 4.5", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }) });
}
var BuilderTopCard = React53.forwardRef(function BuilderTopCard2({
  thing,
  things,
  items,
  selectedId,
  onSelect,
  onDuplicate,
  name,
  onNameChange,
  onNameBlur,
  nameMaxLength = NAME_MAX,
  nameError,
  onNew,
  creating = false,
  status,
  labels,
  className,
  ...rest
}, ref) {
  const one = word(thing, "item");
  const many = word(things, `${one}s`);
  const L = resolveLabels(one, many, labels);
  const list = Array.isArray(items) ? items.filter((it) => it !== null && typeof it === "object" && typeof it.id === "string" && it.id !== "") : [];
  const id = React53.useId();
  const labelId = `${id}-load`;
  const buttonId = `${id}-button`;
  const listId = `${id}-list`;
  const nameId = `${id}-name`;
  const nameErrId = `${id}-name-err`;
  const wrapRef = React53.useRef(null);
  const buttonRef = React53.useRef(null);
  const listRef = React53.useRef(null);
  const [open, setOpen] = React53.useState(false);
  const [active, setActive] = React53.useState(0);
  const current = list.find((it) => it.id === selectedId) ?? null;
  const currentName = typeof name === "string" && name.trim() !== "" ? name.trim() : current?.label ?? "";
  const dupShown = typeof onDuplicate === "function" && current !== null && currentName !== "";
  const total = list.length + (dupShown ? 1 : 0);
  const dupIndex = dupShown ? list.length : -1;
  const selectedIndex = Math.max(0, list.findIndex((it) => it.id === selectedId));
  const openAt = (i) => {
    if (list.length === 0) return;
    setActive(Math.min(Math.max(0, i), total - 1));
    setOpen(true);
  };
  const close = (refocus) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };
  const choose = (i) => {
    close(true);
    if (i === dupIndex) {
      call("onDuplicate", onDuplicate);
      return;
    }
    const it = list[i];
    if (it && it.id !== selectedId) call("onSelect", () => onSelect(it.id));
  };
  React53.useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);
  React53.useEffect(() => {
    if (!open) return void 0;
    const onDown = (e) => {
      if (wrapRef.current && e.target instanceof Node && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  React53.useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector(`[data-index="${active}"]`);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);
  const listOpen = open && list.length > 0;
  const onButtonKey = (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openAt(e.key === "ArrowUp" ? selectedIndex - 1 : selectedIndex);
    }
  };
  const onListKey = (e) => {
    const last = total - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
      default:
        break;
    }
  };
  const kind = status?.kind === "saving" ? "saving" : status?.kind === "error" ? "error" : "saved";
  const errorText = status?.kind === "error" ? word(status.message, L.error) : "";
  const action = status?.kind === "error" && status.action && word(status.action.label, "") !== "" && typeof status.action.onClick === "function" ? status.action : null;
  const nameErr = typeof nameError === "string" && nameError.trim() !== "" ? nameError.trim() : "";
  return /* @__PURE__ */ jsxs69("div", { ref, ...rest, className: cn("rui-btc", className), "data-builder-top-card": "", children: [
    /* @__PURE__ */ jsx90("style", { children: CSS4 }),
    /* @__PURE__ */ jsxs69("div", { ref: wrapRef, className: "rui-btc-field", style: { flex: "1 1 240px" }, children: [
      /* @__PURE__ */ jsx90("span", { id: labelId, className: "rui-btc-label", children: L.load }),
      /* @__PURE__ */ jsxs69(
        "button",
        {
          ref: buttonRef,
          id: buttonId,
          type: "button",
          className: "rui-btc-select",
          "aria-haspopup": "listbox",
          "aria-expanded": listOpen,
          "aria-controls": listOpen ? listId : void 0,
          "aria-labelledby": `${labelId} ${buttonId}`,
          disabled: list.length === 0,
          onClick: () => listOpen ? close(false) : openAt(selectedIndex),
          onKeyDown: onButtonKey,
          children: [
            /* @__PURE__ */ jsx90("span", { children: current?.label ?? (list.length === 0 ? L.empty : L.placeholder) }),
            /* @__PURE__ */ jsx90("svg", { className: "rui-btc-chev", "data-open": listOpen ? "true" : "false", width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx90("path", { d: "M4 6l4 4 4-4", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }) })
          ]
        }
      ),
      listOpen ? /* @__PURE__ */ jsxs69(
        "ul",
        {
          ref: listRef,
          id: listId,
          role: "listbox",
          tabIndex: -1,
          "aria-labelledby": labelId,
          "aria-activedescendant": `${id}-opt-${active}`,
          onKeyDown: onListKey,
          className: "rui-btc-list",
          children: [
            list.map((it, i) => {
              const sel = it.id === selectedId;
              return /* @__PURE__ */ jsxs69(
                "li",
                {
                  id: `${id}-opt-${i}`,
                  "data-index": i,
                  role: "option",
                  "aria-selected": sel,
                  "data-active": i === active ? "true" : "false",
                  className: "rui-btc-opt",
                  onMouseEnter: () => setActive(i),
                  onClick: () => choose(i),
                  children: [
                    /* @__PURE__ */ jsx90("span", { children: it.label }),
                    sel ? /* @__PURE__ */ jsx90("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", style: { flex: "none", color: "var(--brand-primary, #3B5998)" }, children: /* @__PURE__ */ jsx90("path", { d: "M3 8.5l3.2 3L13 4.5", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" }) }) : null
                  ]
                },
                it.id
              );
            }),
            dupShown ? /* @__PURE__ */ jsxs69(
              "li",
              {
                id: `${id}-opt-${dupIndex}`,
                "data-index": dupIndex,
                role: "option",
                "aria-selected": false,
                "data-active": active === dupIndex ? "true" : "false",
                "data-builder-duplicate": "",
                className: "rui-btc-opt rui-btc-opt--dup",
                onMouseEnter: () => setActive(dupIndex),
                onClick: () => choose(dupIndex),
                children: [
                  /* @__PURE__ */ jsxs69("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", style: { flex: "none" }, children: [
                    /* @__PURE__ */ jsx90("rect", { x: "5", y: "5", width: "8.5", height: "8.5", rx: "1.6", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }),
                    /* @__PURE__ */ jsx90("path", { d: "M10.5 3.2V3a.8.8 0 00-.8-.8H3a.8.8 0 00-.8.8v6.7a.8.8 0 00.8.8h.2", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" })
                  ] }),
                  /* @__PURE__ */ jsx90("span", { children: L.duplicate(currentName) })
                ]
              },
              "__duplicate"
            ) : null
          ]
        }
      ) : null
    ] }),
    /* @__PURE__ */ jsxs69("div", { className: "rui-btc-field", style: { flex: "2 1 280px" }, children: [
      /* @__PURE__ */ jsx90("label", { htmlFor: nameId, className: "rui-btc-label", children: L.name }),
      /* @__PURE__ */ jsx90(
        Input,
        {
          id: nameId,
          type: "text",
          value: typeof name === "string" ? name : "",
          maxLength: typeof nameMaxLength === "number" && nameMaxLength > 0 ? nameMaxLength : NAME_MAX,
          autoComplete: "off",
          "aria-invalid": nameErr !== "" ? true : void 0,
          "aria-describedby": nameErrId,
          onChange: (e) => {
            const v = e.target.value;
            call("onNameChange", () => onNameChange(v));
          },
          onBlur: onNameBlur ? (e) => {
            const v = e.target.value.trim();
            call("onNameBlur", () => onNameBlur(v));
          } : void 0,
          style: {
            height: "auto",
            minHeight: 48,
            padding: "11px 16px",
            borderRadius: 14,
            borderColor: "var(--neutral-300, #B0B7BF)",
            background: "var(--card-background, #FFFFFF)",
            color: "var(--primary-text, var(--foreground, #111827))",
            fontSize: 15,
            lineHeight: 1.4,
            boxShadow: "none"
          }
        }
      ),
      /* @__PURE__ */ jsx90("span", { id: nameErrId, className: "rui-btc-err", "aria-live": "polite", style: nameErr === "" ? { position: "absolute", top: "100%" } : void 0, children: nameErr })
    ] }),
    /* @__PURE__ */ jsxs69("button", { type: "button", className: "rui-btc-btn", disabled: creating === true, onClick: () => call("onNew", onNew), children: [
      /* @__PURE__ */ jsx90("svg", { width: "14", height: "14", viewBox: "0 0 14 14", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ jsx90("path", { d: "M7 2v10M2 7h10", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }) }),
      creating === true ? L.creating : L.new
    ] }),
    /* @__PURE__ */ jsxs69("div", { className: "rui-btc-status", children: [
      /* @__PURE__ */ jsx90("span", { role: "status", "aria-live": "polite", className: "rui-btc-state", "data-kind": kind, "data-builder-save-status": "", children: kind === "saving" ? L.saving : kind === "error" ? /* @__PURE__ */ jsxs69(Fragment16, { children: [
        /* @__PURE__ */ jsxs69("svg", { width: "14", height: "14", viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: [
          /* @__PURE__ */ jsx90("circle", { cx: "8", cy: "8", r: "6.6", fill: "none", stroke: "currentColor", strokeWidth: "1.6" }),
          /* @__PURE__ */ jsx90("path", { d: "M8 4.6v4.2", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }),
          /* @__PURE__ */ jsx90("circle", { cx: "8", cy: "11.3", r: "1", fill: "currentColor" })
        ] }),
        errorText
      ] }) : /* @__PURE__ */ jsxs69(Fragment16, { children: [
        /* @__PURE__ */ jsx90(Check7, {}),
        L.saved
      ] }) }),
      kind === "error" && action ? /* @__PURE__ */ jsx90("button", { type: "button", className: "rui-btc-btn rui-btc-btn--small", onClick: () => call("status action", action.onClick), children: action.label.trim() }) : null
    ] })
  ] });
});
BuilderTopCard.displayName = "BuilderTopCard";

// src/components/help-bubble/HelpBubble.tsx
import * as React54 from "react";
import { createPortal as createPortal2 } from "react-dom";
import { ChatBubble, SendDiagonal as SendDiagonal2, Xmark as Xmark6 } from "iconoir-react";

// src/lib/help-bubble.ts
var HELP_BUBBLE_CODES = {
  /** The hub refused the message itself (400/413/422): change it and try again. */
  REFUSED: "REFUSED",
  /** The app can't reach support right now (a key problem, or the hub refusing the app's key): the words stay, try later. */
  UNAVAILABLE: "UNAVAILABLE",
  /** The outcome isn't known (5xx, 429, network or timeout): the safe retry, a replay that is never a second message. */
  UNCONFIRMED: "UNCONFIRMED",
  /** The server refused this id for these words: the next try is a new message. */
  REQUEST_ID_REUSED: "REQUEST_ID_REUSED",
  /** The screenshot was refused: sending without it is the way through. */
  SCREENSHOT_REFUSED: "SCREENSHOT_REFUSED"
};
var HELP_BUBBLE_SEND_TIMEOUT_MS = 6e4;
var HELP_BUBBLE_COMPOSER_TAB_ID = "message";
var SCREENSHOT_TYPES = ["image/png", "image/jpeg", "image/webp"];
var HELP_BUBBLE_SCREENSHOT_ACCEPT = SCREENSHOT_TYPES.join(",");
var HELP_BUBBLE_SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024;
var SUPPORT = `${PLATFORM_BRAND.name} Support`;
var filled = (v) => typeof v === "string" && v.trim() !== "";
var HELP_BUBBLE_DEFAULT_COPY = Object.freeze({
  launcherLabel: "Open help and support",
  launcherLabelUnread: (count) => `Open help and support, ${count} unread`,
  title: "Help",
  intro: `Send us a message. ${SUPPORT} will answer you by email.`,
  closeLabel: "Close help",
  tabsLabel: "Help sections",
  composerTab: "Messages",
  messageLabel: "Your message",
  youLabel: "You",
  categoryLabel: "Ticket category",
  placeholder: "What's on your mind?",
  send: "Send",
  sending: "Sending\u2026",
  sendingStatus: "Sending your message\u2026",
  sent: ({ ticket, email }) => [
    "We got your message.",
    filled(ticket) ? `Your ticket number is #${ticket.trim()}.` : null,
    filled(email) ? `${SUPPORT} will answer you at ${email.trim()}.` : `${SUPPORT} will answer you by email.`
  ].filter(Boolean).join(" "),
  empty: "Type a message first.",
  retry: "Try again",
  unconfirmed: "We couldn't confirm your message was sent. Check your connection, then try again. It won't be sent twice.",
  refused: "This message couldn't be sent. Shorten or change it, then try again.",
  unavailable: "Support can't be reached right now. Your message is saved here; try again in a minute.",
  screenshotAdd: "Add a screenshot (optional)",
  screenshotRemove: "Remove screenshot",
  screenshotAlt: "Screenshot to attach",
  screenshotFileLabel: "Screenshot file",
  screenshotUploading: "Uploading the screenshot\u2026",
  screenshotFailed: "The screenshot didn't upload. Try again, or send your message without it.",
  sendWithoutScreenshot: "Send without the screenshot",
  screenshotWrongType: "The screenshot must be a PNG, JPEG or WebP image.",
  screenshotEmpty: "The screenshot file is empty.",
  screenshotTooLarge: "The screenshot must be 5 MB or smaller."
});
function resolveHelpBubbleCopy(overrides) {
  if (!overrides || typeof overrides !== "object") return HELP_BUBBLE_DEFAULT_COPY;
  const out = { ...HELP_BUBBLE_DEFAULT_COPY };
  for (const key of Object.keys(HELP_BUBBLE_DEFAULT_COPY)) {
    const value = overrides[key];
    const fallback = HELP_BUBBLE_DEFAULT_COPY[key];
    if (typeof fallback === "function" ? typeof value === "function" : filled(value)) out[key] = value;
  }
  return out;
}
function helpBubbleScreenshotProblem(contentType, sizeBytes, copy = HELP_BUBBLE_DEFAULT_COPY) {
  if (typeof contentType !== "string" || !SCREENSHOT_TYPES.includes(contentType)) return copy.screenshotWrongType;
  if (typeof sizeBytes !== "number" || !Number.isInteger(sizeBytes) || sizeBytes <= 0) return copy.screenshotEmpty;
  if (sizeBytes > HELP_BUBBLE_SCREENSHOT_MAX_BYTES) return copy.screenshotTooLarge;
  return null;
}
function helpBubbleFailure(result, copy) {
  const unconfirmed = { message: copy.unconfirmed, clearIntent: false, screenshotFailed: false };
  if (!result || typeof result !== "object" || result.ok !== false) return unconfirmed;
  const { error, code } = result;
  const byCode = code === HELP_BUBBLE_CODES.REFUSED ? copy.refused : code === HELP_BUBBLE_CODES.UNAVAILABLE ? copy.unavailable : copy.unconfirmed;
  return {
    message: filled(error) ? error.trim() : byCode,
    clearIntent: code === HELP_BUBBLE_CODES.REQUEST_ID_REUSED,
    screenshotFailed: code === HELP_BUBBLE_CODES.SCREENSHOT_REFUSED
  };
}
var HELP_BUBBLE_CORNER_MARGIN = 16;
var HELP_BUBBLE_CORNER_GAP = 12;
var HELP_BUBBLE_LAUNCHER_SIZE = 56;
var finitePositive = (n) => typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;
function helpBubbleCornerPlacement(input) {
  const M = HELP_BUBBLE_CORNER_MARGIN;
  const G = HELP_BUBBLE_CORNER_GAP;
  const S = HELP_BUBBLE_LAUNCHER_SIZE;
  const lift = M + finitePositive(input.bottomOffset);
  const rest = {
    bottom: `calc(env(safe-area-inset-bottom, 0px) + ${lift}px)`,
    right: `max(${M}px, calc(env(safe-area-inset-right, 0px) + ${M}px))`
  };
  const o = input.occupant;
  const fromBottom = finitePositive(o?.fromBottom);
  const fromRight = finitePositive(o?.fromRight);
  if (!o || fromBottom === 0) return { ...rest, stack: "rest" };
  const vh = finitePositive(input.viewportHeight);
  const vw = finitePositive(input.viewportWidth);
  const above = fromBottom + G;
  if (lift >= above) return { ...rest, stack: "rest" };
  if (vh === 0 || above + S + M <= vh) return { bottom: `${above}px`, right: rest.right, stack: "above" };
  const beside = fromRight + G;
  if (fromRight > 0 && beside + S + M <= vw) return { bottom: rest.bottom, right: `${beside}px`, stack: "beside" };
  return { bottom: `${Math.max(lift, vh - S - M)}px`, right: rest.right, stack: "overlap" };
}

// src/components/help-bubble/send-intent.ts
var PREFIX = "rello-ui.help-bubble.send.";
var memory = /* @__PURE__ */ new Map();
var part = (v) => typeof v === "string" && v.trim() !== "" ? encodeURIComponent(v.trim()) : null;
function sendIntentKey(appSlug, userId) {
  return `${PREFIX}${part(appSlug) ?? "app"}.${part(userId) ?? "anon"}.new`;
}
var persists = (userId) => part(userId) !== null;
function read(key, userId) {
  const held = memory.get(key);
  if (held) return held;
  if (!persists(userId)) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return parseStored(JSON.parse(raw));
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the saved draft couldn't be read", { key, err });
    return null;
  }
}
var isDraft = (v) => typeof v === "object" && v !== null && typeof v.text === "string";
function parseStored(value) {
  if (typeof value !== "object" || value === null) return null;
  const v = value;
  if (!isDraft(v.draft)) return null;
  if (typeof v.id === "string") return { draft: v.draft, intent: { id: v.id, draft: v.draft } };
  const i = v.intent;
  const intent = i && typeof i.id === "string" && isDraft(i.draft) ? { id: i.id, draft: i.draft } : null;
  return { draft: v.draft, intent };
}
function remove(key, userId) {
  memory.delete(key);
  if (!persists(userId)) return;
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the saved draft couldn't be cleared", { key, err });
  }
}
function write(key, userId, value) {
  if (value.draft.text.trim() === "" && value.intent === null) {
    remove(key, userId);
    return;
  }
  memory.set(key, value);
  if (!persists(userId)) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("[rello-ui.help-bubble.send-intent] the draft couldn't be saved in this browser", { key, err });
  }
}
var wordsOnly = (d) => d.category === void 0 ? { text: d.text } : { text: d.text, category: d.category };
var sameMessage = (a, b) => a.text === b.text && a.category === b.category && (b.screenshot === void 0 || b.screenshot === a.screenshot);
function newId() {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  if (c && typeof c.getRandomValues === "function") c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = b[6] & 15 | 64;
  b[8] = b[8] & 63 | 128;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
function sendIntentId(appSlug, userId, draft) {
  const key = sendIntentKey(appSlug, userId);
  const held = read(key, userId);
  if (held?.intent && sameMessage(held.intent.draft, draft)) {
    write(key, userId, { draft: wordsOnly(draft), intent: held.intent });
    return held.intent.id;
  }
  const id = newId();
  write(key, userId, { draft: wordsOnly(draft), intent: { id, draft } });
  return id;
}
function saveSendDraft(appSlug, userId, draft) {
  const key = sendIntentKey(appSlug, userId);
  write(key, userId, { draft: wordsOnly(draft), intent: read(key, userId)?.intent ?? null });
}
function readSendDraft(appSlug, userId) {
  return read(sendIntentKey(appSlug, userId), userId)?.draft ?? null;
}
function settleSendIntent(appSlug, userId, sent, current) {
  const key = sendIntentKey(appSlug, userId);
  if (current.text.trim() === sent.text.trim() && current.category === sent.category) {
    remove(key, userId);
    return true;
  }
  write(key, userId, { draft: wordsOnly(current), intent: null });
  return false;
}
function dropSendIntent(appSlug, userId) {
  const key = sendIntentKey(appSlug, userId);
  const held = read(key, userId);
  if (held) write(key, userId, { draft: held.draft, intent: null });
}
var confirmed = /* @__PURE__ */ new Set();
var CONFIRMED_MAX = 200;
function firstConfirmation(appSlug, userId, clientRequestId) {
  const k = `${sendIntentKey(appSlug, userId)}\0${clientRequestId}`;
  if (confirmed.has(k)) return false;
  confirmed.add(k);
  if (confirmed.size > CONFIRMED_MAX) {
    const oldest = confirmed.values().next().value;
    if (oldest !== void 0) confirmed.delete(oldest);
  }
  return true;
}
function seedSendIntent(appSlug, userId, seed) {
  if (!seed || typeof seed !== "object" || typeof seed.text !== "string" || seed.text.trim() === "") return false;
  const key = sendIntentKey(appSlug, userId);
  if (read(key, userId)) return false;
  const filledText = (v) => typeof v === "string" && v.trim() !== "";
  const draft = {
    text: seed.text,
    ...filledText(seed.category) ? { category: seed.category } : {},
    ...filledText(seed.screenshot) ? { screenshot: seed.screenshot } : {}
  };
  const id = filledText(seed.clientRequestId) ? seed.clientRequestId.trim() : null;
  write(key, userId, { draft: wordsOnly(draft), intent: id ? { id, draft } : null });
  return true;
}

// src/components/help-bubble/send.ts
async function runHelpBubbleSend(send, draft, timeoutMs, parent) {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (parent.aborted) controller.abort();
  else parent.addEventListener("abort", onParentAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const answer = await Promise.race([
      Promise.resolve().then(() => send(draft, { signal: controller.signal })),
      new Promise((_, reject) => {
        if (controller.signal.aborted) reject(new Error("help bubble send aborted"));
        controller.signal.addEventListener("abort", () => reject(new Error("help bubble send aborted")), { once: true });
      })
    ]);
    if (answer && typeof answer === "object" && answer.ok === true) {
      const n = answer.ticketNumber;
      return { ok: true, ticketNumber: typeof n === "string" && n.trim() !== "" ? n.trim() : null };
    }
    if (!answer || typeof answer !== "object" || answer.ok !== false) {
      console.error("[rello-ui.help-bubble.send] the app's send answered something unreadable", { clientRequestId: draft.clientRequestId });
    }
    return { ok: false, failure: answer };
  } catch (err) {
    console.error("[rello-ui.help-bubble.send] no answer", { clientRequestId: draft.clientRequestId, err });
    return { ok: false, failure: err };
  } finally {
    clearTimeout(timer);
    parent.removeEventListener("abort", onParentAbort);
  }
}

// src/components/help-bubble/use-screenshot.ts
import { useCallback as useCallback15, useEffect as useEffect22, useRef as useRef22, useState as useState23 } from "react";
function useScreenshot(uploadFn, copy, timeoutMs) {
  const [file, setFile] = useState23(null);
  const [previewUrl, setPreviewUrl] = useState23(null);
  const [problem, setProblem] = useState23(null);
  const urlRef = useRef22(null);
  const uploadedRef = useRef22(null);
  const abortRef = useRef22(null);
  const uploadFnRef = useRef22(uploadFn);
  uploadFnRef.current = uploadFn;
  const release = useCallback15(() => {
    if (urlRef.current) {
      try {
        URL.revokeObjectURL(urlRef.current);
      } catch (err) {
        console.error("[rello-ui.help-bubble.screenshot] couldn't release the preview", err);
      }
      urlRef.current = null;
    }
  }, []);
  useEffect22(
    () => () => {
      abortRef.current?.abort();
      release();
    },
    [release]
  );
  const choose = useCallback15(
    (next) => {
      release();
      uploadedRef.current = null;
      const refusal = helpBubbleScreenshotProblem(next.type, next.size, copy);
      setProblem(refusal);
      if (refusal) {
        setFile(null);
        setPreviewUrl(null);
        return;
      }
      try {
        urlRef.current = URL.createObjectURL(next);
      } catch (err) {
        console.error("[rello-ui.help-bubble.screenshot] couldn't preview the file", err);
        urlRef.current = null;
      }
      setFile(next);
      setPreviewUrl(urlRef.current);
    },
    [release, copy]
  );
  const clear = useCallback15(() => {
    abortRef.current?.abort();
    release();
    uploadedRef.current = null;
    setFile(null);
    setPreviewUrl(null);
    setProblem(null);
  }, [release]);
  const upload = useCallback15(async () => {
    const fn = uploadFnRef.current;
    if (!file || !fn) return { ok: true, key: null };
    if (uploadedRef.current?.file === file) return { ok: true, key: uploadedRef.current.key };
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const result = await Promise.race([
        Promise.resolve().then(() => fn(file, { signal: controller.signal })),
        new Promise((_, reject) => {
          controller.signal.addEventListener("abort", () => reject(new Error("screenshot upload aborted")), { once: true });
        })
      ]);
      if (result && typeof result === "object" && result.ok === true && typeof result.key === "string" && result.key !== "") {
        uploadedRef.current = { file, key: result.key };
        return { ok: true, key: result.key };
      }
      const error = result && typeof result === "object" && result.ok === false ? result.error : null;
      return { ok: false, error: typeof error === "string" && error.trim() !== "" ? error.trim() : copy.screenshotFailed };
    } catch (err) {
      console.error("[rello-ui.help-bubble.screenshot] the upload failed", { name: file.name, err });
      return { ok: false, error: copy.screenshotFailed };
    } finally {
      clearTimeout(timer);
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [file, copy, timeoutMs]);
  const signature = file ? `${file.name}:${file.size}:${file.lastModified}` : void 0;
  return { file, previewUrl, problem, signature, choose, clear, upload };
}

// src/components/help-bubble/HelpBubble.tsx
import { Fragment as Fragment17, jsx as jsx91, jsxs as jsxs70 } from "react/jsx-runtime";
var COMPOSER_TAB = HELP_BUBBLE_COMPOSER_TAB_ID;
var DRAFT_SAVE_DELAY_MS = 300;
var PHONE_MAX = "639.98px";
var FOCUSABLE4 = "button, [href], input, select, textarea, [tabindex]";
function focusableIn(node) {
  return Array.from(node.querySelectorAll(FOCUSABLE4)).filter(
    (el) => el.tabIndex >= 0 && !el.disabled && !el.closest("[hidden]")
  );
}
function readViewport() {
  if (typeof window === "undefined") return { w: 0, h: 0 };
  return { w: window.innerWidth || 0, h: window.innerHeight || 0 };
}
function collectContext() {
  const out = {};
  try {
    const path = window.location.pathname;
    if (typeof path === "string" && path !== "") out.pagePath = path;
  } catch (err) {
    console.warn("[rello-ui.help-bubble] the page path couldn't be read", err);
  }
  const { w, h } = readViewport();
  if (w > 0 && h > 0) out.viewport = `${w}x${h}`;
  try {
    if (typeof navigator !== "undefined" && navigator.userAgent) out.userAgent = navigator.userAgent;
  } catch (err) {
    console.warn("[rello-ui.help-bubble] the user agent couldn't be read", err);
  }
  return out;
}
function wordsOf(fn, fallback, arg, name) {
  try {
    const out = fn(arg);
    if (typeof out === "string" && out.trim() !== "") return out;
  } catch (err) {
    console.error("[rello-ui.help-bubble] a copy function threw", { name, err });
  }
  return fallback(arg);
}
function validTabs(tabs) {
  if (!Array.isArray(tabs)) return [];
  const seen = /* @__PURE__ */ new Set([COMPOSER_TAB]);
  const out = [];
  for (const t of tabs) {
    if (!t || typeof t.id !== "string" || t.id.trim() === "" || typeof t.label !== "string" || t.label.trim() === "") continue;
    if (typeof t.render !== "function" || seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}
function validCategories(categories) {
  if (!Array.isArray(categories)) return [];
  return categories.filter(
    (c) => c && typeof c.value === "string" && c.value !== "" && typeof c.label === "string" && c.label.trim() !== ""
  );
}
var SHADOW_LG = "var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1))";
var SHADOW_XL = "var(--shadow-xl, 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1))";
var RING2 = "outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px";
var CSS5 = `
.rhb-root,.rhb-root *,.rhb-root *::before,.rhb-root *::after{box-sizing:border-box}
.rhb-launcher{position:fixed;z-index:calc(var(--z-modal, 50) - 1);bottom:var(--rhb-bottom, calc(env(safe-area-inset-bottom, 0px) + 16px));right:var(--rhb-right, max(16px, calc(env(safe-area-inset-right, 0px) + 16px)));display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;padding:0;border:0;border-radius:999px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF);box-shadow:${SHADOW_LG};cursor:pointer;transition:transform 200ms ease-out, box-shadow 200ms ease-out}
.rhb-launcher:hover{transform:scale(1.05);box-shadow:${SHADOW_XL}}
.rhb-launcher:focus-visible{${RING2}}
.rhb-launcher[data-corner="overlap"]{z-index:var(--z-modal, 50)}
.rhb-badge{position:absolute;top:-2px;right:-2px;display:flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 4px;border-radius:999px;background:var(--error, #C9605D);color:var(--brand-primary-foreground, #FFFFFF);font-size:10px;font-weight:700;line-height:1}
.rhb-panel{position:fixed;z-index:var(--z-modal, 50);right:max(16px, calc(env(safe-area-inset-right, 0px) + 16px));bottom:calc(env(safe-area-inset-bottom, 0px) + 16px);display:flex;flex-direction:column;width:380px;max-width:calc(100vw - 32px);height:min(70vh, 560px);max-height:calc(100vh - 32px);overflow-x:hidden;overflow-y:hidden;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);border:1px solid var(--card-border, #D1D5DB);border-radius:14px;box-shadow:${SHADOW_XL};font-size:14px;line-height:1.45;text-align:left}
.rhb-hd{display:flex;flex:0 0 auto;align-items:center;justify-content:space-between;gap:8px;padding:6px 6px 6px 16px;border-bottom:1px solid var(--neutral-100, #D1D5DB)}
.rhb-title{margin:0;font-size:15px;font-weight:600;color:var(--foreground, #2D3339)}
.rhb-close{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--neutral-500, #646F77);cursor:pointer}
.rhb-close:hover{background:var(--neutral-50, #FAFBFC);color:var(--neutral-700, #434B52)}
.rhb-tabs{display:flex;flex:0 0 auto;border-bottom:1px solid var(--neutral-100, #D1D5DB)}
.rhb-tab{flex:1 1 0;min-width:0;min-height:44px;padding:8px 12px;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--neutral-600, #525B62);font:inherit;font-size:13px;font-weight:500;cursor:pointer}
.rhb-tab[aria-selected="true"]{color:var(--brand-primary, #3B5998);border-bottom-color:var(--brand-primary, #3B5998);font-weight:600}
.rhb-body{flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto}
.rhb-intro{margin:0;padding:14px 16px 0;color:var(--neutral-600, #525B62)}
.rhb-form{display:flex;flex-direction:column;gap:10px;padding:12px 16px 16px}
.rhb-select{width:100%;min-height:44px;padding:6px 10px;border:1px solid var(--neutral-200, #BCC3CA);border-radius:8px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit}
.rhb-text{display:block;width:100%;min-height:112px;padding:10px 12px;border:1px solid var(--neutral-200, #BCC3CA);border-radius:8px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;resize:vertical}
.rhb-text::placeholder{color:var(--neutral-500, #646F77)}
.rhb-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 14px;border:1px solid var(--neutral-200, #BCC3CA);border-radius:8px;background:var(--card-background, #FFFFFF);color:var(--foreground, #2D3339);font:inherit;font-weight:600;cursor:pointer}
.rhb-btn:disabled{opacity:.5;cursor:not-allowed}
.rhb-btn[data-primary]{width:100%;border-color:var(--brand-primary, #3B5998);background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.rhb-text:focus-visible,.rhb-select:focus-visible,.rhb-btn:focus-visible,.rhb-tab:focus-visible,.rhb-close:focus-visible{${RING2}}
.rhb-row{display:flex;flex-wrap:wrap;gap:8px}
.rhb-status{margin:0;font-size:13px;color:var(--neutral-700, #434B52)}
.rhb-convo{display:flex;flex-direction:column;gap:10px;min-width:0;padding:0 16px}
.rhb-convo:not(:empty){padding-top:12px}
.rhb-pair{display:flex;flex-direction:column;gap:6px;min-width:0}
.rhb-you{position:relative;align-self:flex-end;max-width:85%;min-width:0;padding:8px 12px;border-radius:12px 12px 4px 12px;background:var(--brand-primary, #3B5998);color:var(--brand-primary-foreground, #FFFFFF)}
.rhb-you-text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.rhb-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
.rhb-status[data-sent]{padding:10px 12px;border:1px solid var(--card-border, #D1D5DB);border-left:3px solid var(--brand-primary, #3B5998);border-radius:8px;background:var(--neutral-50, #FAFBFC);color:var(--foreground, #2D3339)}
.rhb-alert{margin:0;padding:8px 10px;border-left:3px solid var(--error, #C9605D);border-radius:6px;background:var(--error-light, rgba(201, 96, 93, 0.15));color:var(--foreground, #2D3339);font-size:13px}
.rhb-shot{display:flex;align-items:center;gap:8px;min-width:0}
.rhb-shot img{flex:0 0 auto;width:64px;height:64px;object-fit:cover;border:1px solid var(--neutral-200, #BCC3CA);border-radius:6px}
.rhb-shot span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--neutral-600, #525B62)}
@media (max-width: ${PHONE_MAX}){.rhb-panel{inset:0;width:auto;max-width:none;height:auto;max-height:none;border:0;border-radius:0;box-shadow:none;padding:env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)}}
@media (prefers-reduced-motion: reduce){.rhb-launcher{transition:none}.rhb-launcher:hover{transform:none}}
`;
function HelpBubble(props) {
  const key = `${typeof props.appSlug === "string" ? props.appSlug : ""}\0${props.userId ?? ""}`;
  return /* @__PURE__ */ jsx91(HelpBubbleSession, { ...props }, key);
}
HelpBubble.displayName = "HelpBubble";
function HelpBubbleSession({
  appSlug,
  userId,
  userEmail,
  send,
  formatTicketNumber,
  tabs,
  unreadCount,
  copy: copyOverrides,
  uploadScreenshot,
  categories,
  bottomOffset,
  open: openProp,
  onOpenChange,
  initialTab,
  activeTab: activeTabProp,
  onActiveTabChange,
  composerTabPosition,
  onSent,
  initialDraft
}) {
  const copy = React54.useMemo(() => resolveHelpBubbleCopy(copyOverrides), [copyOverrides]);
  const extraTabs = React54.useMemo(() => validTabs(tabs), [tabs]);
  const cats = React54.useMemo(() => validCategories(categories), [categories]);
  const [mounted, setMounted] = React54.useState(false);
  React54.useEffect(() => setMounted(true), []);
  const [openSelf, setOpenSelf] = React54.useState(false);
  const isOpen = typeof openProp === "boolean" ? openProp : openSelf;
  const onOpenChangeRef = React54.useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const controlled = typeof openProp === "boolean";
  const setOpen = React54.useCallback(
    (next) => {
      if (!controlled) setOpenSelf(next);
      try {
        onOpenChangeRef.current?.(next);
      } catch (err) {
        console.error("[rello-ui.help-bubble] onOpenChange threw", { open: next, err });
      }
    },
    [controlled]
  );
  const close = React54.useCallback(() => setOpen(false), [setOpen]);
  const [activeTabSelf, setActiveTabSelf] = React54.useState(
    () => typeof initialTab === "string" && initialTab.trim() !== "" ? initialTab : COMPOSER_TAB
  );
  const tabControlled = typeof activeTabProp === "string";
  const requestedTab = tabControlled ? activeTabProp : activeTabSelf;
  const requestedKnown = requestedTab === COMPOSER_TAB || extraTabs.some((t) => t.id === requestedTab);
  const shownTab = requestedKnown ? requestedTab : COMPOSER_TAB;
  const warnedTabIds = React54.useRef(/* @__PURE__ */ new Set());
  React54.useEffect(() => {
    if (tabControlled && !requestedKnown && !warnedTabIds.current.has(activeTabProp)) {
      warnedTabIds.current.add(activeTabProp);
      console.warn("[rello-ui.help-bubble] activeTab: no tab has this id; showing the composer's tab", { id: activeTabProp });
    }
  }, [tabControlled, requestedKnown, activeTabProp]);
  const onActiveTabChangeRef = React54.useRef(onActiveTabChange);
  onActiveTabChangeRef.current = onActiveTabChange;
  const changeTab = React54.useCallback((id) => {
    setActiveTabSelf(id);
    try {
      onActiveTabChangeRef.current?.(id);
    } catch (err) {
      console.error("[rello-ui.help-bubble] onActiveTabChange threw", { id, err });
    }
  }, []);
  const [saved] = React54.useState(() => {
    try {
      seedSendIntent(appSlug, userId, initialDraft);
    } catch (err) {
      console.error("[rello-ui.help-bubble] the app's initial draft couldn't be used", { appSlug, err });
    }
    return readSendDraft(appSlug, userId);
  });
  const [body, setBody] = React54.useState(saved?.text ?? "");
  const defaultCategory = cats[0]?.value;
  const [category, setCategory] = React54.useState(
    () => cats.find((c) => c.value === saved?.category)?.value ?? defaultCategory
  );
  const [submitting, setSubmitting] = React54.useState(false);
  const [error, setError] = React54.useState(null);
  const [screenshotFailed, setScreenshotFailed] = React54.useState(false);
  const [progress, setProgress] = React54.useState("");
  const [pairs, setPairs] = React54.useState([]);
  const pairSeqRef = React54.useRef(0);
  const submitGuardRef = React54.useRef(false);
  const textareaRef = React54.useRef(null);
  const screenshot = useScreenshot(uploadScreenshot, copy, HELP_BUBBLE_SEND_TIMEOUT_MS);
  const sendRef = React54.useRef(send);
  sendRef.current = send;
  const onSentRef = React54.useRef(onSent);
  onSentRef.current = onSent;
  const tabApiRef = React54.useRef(null);
  const hasCategories = cats.length > 0;
  const wordsRef = React54.useRef({ text: body });
  wordsRef.current = hasCategories && category !== void 0 ? { text: body, category } : { text: body };
  const signature = (d) => `${d.text}\0${d.category ?? ""}`;
  const lastSavedRef = React54.useRef(signature(wordsRef.current));
  const markStored = React54.useCallback(() => {
    lastSavedRef.current = signature(readSendDraft(appSlug, userId) ?? { text: "" });
  }, [appSlug, userId]);
  const saveTimerRef = React54.useRef(null);
  const flushDraft = React54.useCallback(() => {
    if (saveTimerRef.current !== null) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const words = wordsRef.current;
    const sig = signature(words);
    if (sig === lastSavedRef.current) return;
    lastSavedRef.current = sig;
    try {
      saveSendDraft(appSlug, userId, words);
    } catch (err) {
      console.error("[rello-ui.help-bubble] the draft couldn't be saved", { appSlug, err });
    }
  }, [appSlug, userId]);
  React54.useEffect(() => {
    if (saveTimerRef.current !== null) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
      flushDraft();
    }, DRAFT_SAVE_DELAY_MS);
    return () => {
      if (saveTimerRef.current !== null) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [body, category, flushDraft]);
  React54.useEffect(() => {
    window.addEventListener("pagehide", flushDraft);
    return () => {
      window.removeEventListener("pagehide", flushDraft);
      flushDraft();
    };
  }, [flushDraft]);
  const wasOpenRef = React54.useRef(isOpen);
  React54.useEffect(() => {
    if (wasOpenRef.current && !isOpen) flushDraft();
    wasOpenRef.current = isOpen;
  }, [isOpen, flushDraft]);
  const formatRef = React54.useRef(formatTicketNumber);
  formatRef.current = formatTicketNumber;
  const lifetimeRef = React54.useRef(null);
  React54.useEffect(() => {
    const controller = new AbortController();
    lifetimeRef.current = controller;
    return () => {
      controller.abort();
      lifetimeRef.current = null;
    };
  }, []);
  const displayTicket = (raw) => {
    if (raw === null) return null;
    const fmt = formatRef.current;
    if (!fmt) return raw;
    try {
      const out = fmt(raw);
      return typeof out === "string" && out.trim() !== "" ? out.trim() : null;
    } catch (err) {
      console.error("[rello-ui.help-bubble] formatTicketNumber threw", { ticketNumber: raw, err });
      return null;
    }
  };
  const doSend = async (withScreenshot) => {
    if (submitGuardRef.current) return;
    const description = body.trim();
    if (!description) {
      setError(copy.empty);
      return;
    }
    const lifetime = lifetimeRef.current;
    if (!lifetime) return;
    submitGuardRef.current = true;
    setSubmitting(true);
    setError(null);
    setScreenshotFailed(false);
    const alive = () => !lifetime.signal.aborted;
    try {
      const attach = withScreenshot && typeof uploadScreenshot === "function" && screenshot.file !== null;
      const chosen = cats.length > 0 ? category : void 0;
      const clientRequestId = sendIntentId(appSlug, userId, {
        text: description,
        category: chosen,
        screenshot: attach ? screenshot.signature : void 0
      });
      markStored();
      let screenshotKey = null;
      if (attach) {
        setProgress(copy.screenshotUploading);
        const uploaded = await screenshot.upload();
        if (!alive()) return;
        if (!uploaded.ok) {
          setError(uploaded.error);
          setScreenshotFailed(true);
          return;
        }
        screenshotKey = uploaded.key;
      }
      setProgress(copy.sendingStatus);
      const draft = {
        clientRequestId,
        description,
        ...chosen ? { category: chosen } : {},
        ...screenshotKey ? { screenshotKey } : {},
        context: collectContext()
      };
      const result = await runHelpBubbleSend(sendRef.current, draft, HELP_BUBBLE_SEND_TIMEOUT_MS, lifetime.signal);
      if (result.ok) {
        const sent = chosen !== void 0 ? { text: description, category: chosen } : { text: description };
        const current = wordsRef.current;
        const cleared = settleSendIntent(appSlug, userId, sent, current);
        markStored();
        if (!alive()) return;
        if (cleared) {
          setBody("");
          setCategory(defaultCategory);
        }
        screenshot.clear();
        const words = { ticket: displayTicket(result.ticketNumber), email: typeof userEmail === "string" ? userEmail : null };
        const sentNote = wordsOf(copy.sent, HELP_BUBBLE_DEFAULT_COPY.sent, words, "sent");
        pairSeqRef.current += 1;
        const pair = { key: pairSeqRef.current, words: description, note: sentNote };
        setPairs((prev) => [...prev, pair]);
        const notify = onSentRef.current;
        const api = tabApiRef.current;
        if (typeof notify === "function" && api && firstConfirmation(appSlug, userId, clientRequestId)) {
          try {
            notify({ ticketNumber: result.ticketNumber, clientRequestId }, api);
          } catch (err) {
            console.error("[rello-ui.help-bubble] onSent threw", { clientRequestId, err });
          }
        }
        return;
      }
      const failure = helpBubbleFailure(result.failure, copy);
      if (failure.clearIntent) {
        dropSendIntent(appSlug, userId);
        markStored();
      }
      if (!alive()) return;
      setError(failure.message);
      setScreenshotFailed(failure.screenshotFailed);
    } catch (err) {
      console.error("[rello-ui.help-bubble] the send couldn't run", { appSlug, err });
      if (alive()) setError(copy.unconfirmed);
    } finally {
      submitGuardRef.current = false;
      if (alive()) {
        setProgress("");
        setSubmitting(false);
      }
    }
  };
  React54.useEffect(() => {
    if (pairs.length === 0) return;
    const el = textareaRef.current;
    try {
      if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "nearest" });
    } catch (err) {
      console.warn("[rello-ui.help-bubble] couldn't keep the composer in view", err);
    }
  }, [pairs.length]);
  const openComposer = React54.useCallback((prefill) => {
    changeTab(COMPOSER_TAB);
    if (typeof prefill === "string" && prefill.trim() !== "") {
      setBody((current) => current.trim() === "" ? prefill : current);
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }, [changeTab]);
  const occupant = React54.useSyncExternalStore(subscribeCorner, cornerSnapshot, serverCornerSnapshot);
  const [viewport, setViewport] = React54.useState(readViewport);
  React54.useEffect(() => {
    const onResize = () => setViewport(readViewport());
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const placement = helpBubbleCornerPlacement({ occupant, viewportWidth: viewport.w, viewportHeight: viewport.h, bottomOffset });
  const titleId = React54.useId();
  const tabBase = React54.useId();
  const tabDomId = React54.useCallback((id) => `${tabBase}-tab-${id}`, [tabBase]);
  const panelDomId = (id) => `${tabBase}-panel-${id}`;
  const panelRef = React54.useRef(null);
  const launcherRef = React54.useRef(null);
  const previouslyFocusedRef = React54.useRef(null);
  const extraTabsRef = React54.useRef(extraTabs);
  extraTabsRef.current = extraTabs;
  const selectTab = React54.useCallback(
    (id) => {
      const known = id === COMPOSER_TAB || extraTabsRef.current.some((t) => t.id === id);
      if (typeof id !== "string" || !known) {
        console.warn("[rello-ui.help-bubble] selectTab: no tab has this id", { id });
        return;
      }
      changeTab(id);
      document.getElementById(tabDomId(id))?.focus();
    },
    [tabDomId, changeTab]
  );
  const tabApi = React54.useMemo(() => ({ close, openComposer, selectTab }), [close, openComposer, selectTab]);
  tabApiRef.current = tabApi;
  React54.useEffect(() => {
    if (!isOpen || !mounted) return void 0;
    previouslyFocusedRef.current = document.activeElement ?? null;
    const node = panelRef.current;
    if (node) focusableIn(node)[0]?.focus();
    return () => {
      const before = previouslyFocusedRef.current;
      const target = before && before.isConnected && before !== document.body ? before : launcherRef.current;
      try {
        target?.focus?.();
      } catch (err) {
        console.error("[rello-ui.help-bubble] couldn't give focus back", err);
      }
    };
  }, [isOpen, mounted]);
  const trapTab = React54.useCallback((e) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = focusableIn(panelRef.current);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const at = document.activeElement;
    const outside = !panelRef.current.contains(at);
    if (e.shiftKey && (at === first || outside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (at === last || outside)) {
      e.preventDefault();
      first.focus();
    }
  }, []);
  React54.useEffect(() => {
    if (!isOpen) return void 0;
    const handler = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close]);
  const appTabIds = extraTabs.map((t) => t.id);
  const allTabIds = composerTabPosition === "last" ? [...appTabIds, COMPOSER_TAB] : [COMPOSER_TAB, ...appTabIds];
  const handleTabKey = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const idx = Math.max(0, allTabIds.indexOf(shownTab));
    const next = e.key === "ArrowRight" ? (idx + 1) % allTabIds.length : (idx - 1 + allTabIds.length) % allTabIds.length;
    const id = allTabIds[next];
    changeTab(id);
    document.getElementById(tabDomId(id))?.focus();
  };
  if (!mounted || typeof document === "undefined") return null;
  const count = typeof unreadCount === "number" && Number.isFinite(unreadCount) && unreadCount >= 1 ? Math.floor(unreadCount) : 0;
  const composer = /* @__PURE__ */ jsxs70(Fragment17, { children: [
    /* @__PURE__ */ jsx91("p", { className: "rhb-intro", children: copy.intro }),
    /* @__PURE__ */ jsxs70("div", { className: "rhb-convo", role: "status", "aria-live": "polite", "aria-atomic": "false", "data-help-bubble-conversation": "", children: [
      pairs.map((p) => /* @__PURE__ */ jsxs70("div", { className: "rhb-pair", children: [
        /* @__PURE__ */ jsxs70("div", { className: "rhb-you", "data-help-bubble-you": "", children: [
          /* @__PURE__ */ jsx91("span", { className: "rhb-sr", children: copy.youLabel }),
          /* @__PURE__ */ jsx91("p", { className: "rhb-you-text", children: p.words })
        ] }),
        /* @__PURE__ */ jsx91("p", { className: "rhb-status", "data-sent": "", children: p.note })
      ] }, p.key)),
      progress ? /* @__PURE__ */ jsx91("p", { className: "rhb-status", children: progress }) : null
    ] }),
    /* @__PURE__ */ jsxs70(
      "form",
      {
        className: "rhb-form",
        onSubmit: (e) => {
          e.preventDefault();
          void doSend(true);
        },
        children: [
          cats.length > 0 ? /* @__PURE__ */ jsx91(
            "select",
            {
              className: "rhb-select",
              "aria-label": copy.categoryLabel,
              value: category ?? "",
              onChange: (e) => setCategory(e.target.value),
              disabled: submitting,
              children: cats.map((c) => /* @__PURE__ */ jsx91("option", { value: c.value, children: c.label }, c.value))
            }
          ) : null,
          /* @__PURE__ */ jsx91(
            "textarea",
            {
              ref: textareaRef,
              className: "rhb-text",
              value: body,
              onChange: (e) => setBody(e.target.value),
              rows: 4,
              maxLength: 1e4,
              placeholder: copy.placeholder,
              "aria-label": copy.messageLabel,
              required: true
            }
          ),
          typeof uploadScreenshot === "function" ? /* @__PURE__ */ jsx91(ScreenshotField, { screenshot, copy, disabled: submitting }) : null,
          error ? /* @__PURE__ */ jsxs70(Fragment17, { children: [
            /* @__PURE__ */ jsx91("p", { className: "rhb-alert", role: "alert", children: error }),
            /* @__PURE__ */ jsxs70("div", { className: "rhb-row", children: [
              body.trim() ? /* @__PURE__ */ jsx91("button", { type: "button", className: "rhb-btn", disabled: submitting, onClick: () => void doSend(true), children: copy.retry }) : null,
              screenshotFailed ? /* @__PURE__ */ jsx91(
                "button",
                {
                  type: "button",
                  className: "rhb-btn",
                  disabled: submitting,
                  onClick: () => {
                    screenshot.clear();
                    void doSend(false);
                  },
                  children: copy.sendWithoutScreenshot
                }
              ) : null
            ] })
          ] }) : null,
          /* @__PURE__ */ jsxs70("button", { type: "submit", className: "rhb-btn", "data-primary": "", disabled: submitting || !body.trim(), children: [
            /* @__PURE__ */ jsx91(SendDiagonal2, { width: 16, height: 16, strokeWidth: 1.5, "aria-hidden": true }),
            submitting ? copy.sending : copy.send
          ] })
        ]
      }
    )
  ] });
  const extra = extraTabs.find((t) => t.id === shownTab) ?? null;
  let extraContent = null;
  if (extra) {
    try {
      extraContent = extra.render(tabApi);
    } catch (err) {
      console.error("[rello-ui.help-bubble] a tab's render threw", { tab: extra.id, err });
      extraContent = null;
    }
  }
  const panel = isOpen ? /* @__PURE__ */ jsxs70("div", { ref: panelRef, className: "rhb-panel", role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, onKeyDown: trapTab, "data-help-bubble-panel": "", children: [
    /* @__PURE__ */ jsxs70("header", { className: "rhb-hd", children: [
      /* @__PURE__ */ jsx91("h2", { id: titleId, className: "rhb-title", children: copy.title }),
      /* @__PURE__ */ jsx91("button", { type: "button", className: "rhb-close", onClick: close, "aria-label": copy.closeLabel, children: /* @__PURE__ */ jsx91(Xmark6, { width: 18, height: 18, strokeWidth: 1.5, "aria-hidden": true }) })
    ] }),
    extraTabs.length > 0 ? /* @__PURE__ */ jsxs70(Fragment17, { children: [
      /* @__PURE__ */ jsx91("div", { className: "rhb-tabs", role: "tablist", "aria-label": copy.tabsLabel, children: allTabIds.map((id) => {
        const selected = id === shownTab;
        const label = id === COMPOSER_TAB ? copy.composerTab : extraTabs.find((t) => t.id === id)?.label ?? id;
        return /* @__PURE__ */ jsx91(
          "button",
          {
            type: "button",
            role: "tab",
            className: "rhb-tab",
            id: tabDomId(id),
            "aria-controls": panelDomId(id),
            "aria-selected": selected,
            tabIndex: selected ? 0 : -1,
            onKeyDown: handleTabKey,
            onClick: () => changeTab(id),
            children: label
          },
          id
        );
      }) }),
      /* @__PURE__ */ jsx91("div", { className: "rhb-body", role: "tabpanel", id: panelDomId(shownTab), "aria-labelledby": tabDomId(shownTab), children: shownTab === COMPOSER_TAB ? composer : extraContent })
    ] }) : /* @__PURE__ */ jsx91("div", { className: "rhb-body", children: composer })
  ] }) : null;
  return createPortal2(
    /* @__PURE__ */ jsxs70("div", { className: "rhb-root", "data-help-bubble-root": "", children: [
      /* @__PURE__ */ jsx91("style", { "data-help-bubble-css": "", children: CSS5 }),
      !isOpen ? /* @__PURE__ */ jsxs70(
        "button",
        {
          ref: launcherRef,
          type: "button",
          className: "rhb-launcher",
          onClick: () => setOpen(true),
          "aria-label": count > 0 ? wordsOf(copy.launcherLabelUnread, HELP_BUBBLE_DEFAULT_COPY.launcherLabelUnread, count, "launcherLabelUnread") : copy.launcherLabel,
          "aria-expanded": false,
          "aria-haspopup": "dialog",
          "data-help-bubble-launcher": "",
          "data-corner": placement.stack,
          style: { "--rhb-bottom": placement.bottom, "--rhb-right": placement.right },
          children: [
            /* @__PURE__ */ jsx91(ChatBubble, { width: 24, height: 24, strokeWidth: 1.5, "aria-hidden": true }),
            count > 0 ? /* @__PURE__ */ jsx91("span", { className: "rhb-badge", "aria-hidden": true, children: count > 99 ? "99+" : count }) : null
          ]
        }
      ) : null,
      panel
    ] }),
    document.body
  );
}
function ScreenshotField({ screenshot, copy, disabled }) {
  const inputRef = React54.useRef(null);
  const problemId = React54.useId();
  const { file, previewUrl, problem, choose, clear } = screenshot;
  return /* @__PURE__ */ jsxs70("div", { className: "rhb-row", style: { flexDirection: "column", gap: 6 }, children: [
    /* @__PURE__ */ jsx91(
      "input",
      {
        ref: inputRef,
        type: "file",
        accept: HELP_BUBBLE_SCREENSHOT_ACCEPT,
        hidden: true,
        "aria-label": copy.screenshotFileLabel,
        onChange: (e) => {
          const next = e.target.files?.[0];
          if (next) choose(next);
          e.target.value = "";
        }
      }
    ),
    file ? /* @__PURE__ */ jsxs70("div", { className: "rhb-shot", children: [
      previewUrl ? /* @__PURE__ */ jsx91("img", { src: previewUrl, alt: copy.screenshotAlt }) : null,
      /* @__PURE__ */ jsx91("span", { children: file.name }),
      /* @__PURE__ */ jsx91("button", { type: "button", className: "rhb-btn", disabled, onClick: clear, children: copy.screenshotRemove })
    ] }) : /* @__PURE__ */ jsx91(
      "button",
      {
        type: "button",
        className: "rhb-btn",
        style: { alignSelf: "flex-start" },
        disabled,
        "aria-describedby": problem ? problemId : void 0,
        onClick: () => inputRef.current?.click(),
        children: copy.screenshotAdd
      }
    ),
    problem ? /* @__PURE__ */ jsx91("p", { id: problemId, className: "rhb-alert", role: "alert", children: problem }) : null
  ] });
}

// src/components/quick-answer/QuickAnswer.tsx
import * as React57 from "react";

// src/components/help-article/help-icons.tsx
import { jsx as jsx92, jsxs as jsxs71 } from "react/jsx-runtime";
var P = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, className: "rha-ic" };
var ChevronRight = () => /* @__PURE__ */ jsx92("svg", { ...P, children: /* @__PURE__ */ jsx92("path", { d: "M9 6l6 6-6 6" }) });
var ChevronLeft = () => /* @__PURE__ */ jsx92("svg", { ...P, children: /* @__PURE__ */ jsx92("path", { d: "M15 6l-6 6 6 6" }) });
var ExternalIcon = () => /* @__PURE__ */ jsx92("svg", { ...P, children: /* @__PURE__ */ jsx92("path", { d: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" }) });
var ZoomIcon = () => /* @__PURE__ */ jsx92("svg", { ...P, children: /* @__PURE__ */ jsx92("path", { d: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" }) });
var CloseIcon2 = () => /* @__PURE__ */ jsx92("svg", { ...P, children: /* @__PURE__ */ jsx92("path", { d: "M6 6l12 12M18 6L6 18" }) });
var PlayIcon = () => /* @__PURE__ */ jsxs71("svg", { ...P, children: [
  /* @__PURE__ */ jsx92("circle", { cx: "12", cy: "12", r: "9" }),
  /* @__PURE__ */ jsx92("path", { d: "M10 8.5v7l6-3.5z" })
] });
var LinkIcon = () => /* @__PURE__ */ jsx92("svg", { ...P, children: /* @__PURE__ */ jsx92("path", { d: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" }) });
var TagIcon = () => /* @__PURE__ */ jsxs71("svg", { ...P, children: [
  /* @__PURE__ */ jsx92("path", { d: "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" }),
  /* @__PURE__ */ jsx92("circle", { cx: "8", cy: "8", r: "1.5" })
] });

// src/components/help-article/help-heading.tsx
import { jsx as jsx93 } from "react/jsx-runtime";
function clampHeading(level) {
  const n = Number.isFinite(level) ? Math.round(level) : 2;
  return Math.min(6, Math.max(1, n));
}
function HelpHeading({ level, ...props }) {
  const Tag = `h${clampHeading(level)}`;
  return /* @__PURE__ */ jsx93(Tag, { ...props });
}

// src/components/help-article/help-inline.tsx
import * as React56 from "react";

// src/components/glossary-term/GlossaryTerm.tsx
import * as React55 from "react";
import { Fragment as Fragment18, jsx as jsx94, jsxs as jsxs72 } from "react/jsx-runtime";
var FOCUS_CANDIDATE = 'a[href],area[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';
var NATIVE_CONTROL = "a[href],area[href],button,input,select,textarea,summary,iframe,audio[controls],video[controls]";
function canTakeFocus(el) {
  if (el.matches(":disabled")) return false;
  if (el.closest("[inert],[hidden]") !== null) return false;
  if (el.matches('input[type="hidden" i]')) return false;
  if (el.getAttribute("tabindex")?.trim() === "-1" && !el.matches(NATIVE_CONTROL)) return false;
  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    const cs = window.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
  }
  return true;
}
function pressTakesFocus(t) {
  const el = t && t.nodeType === 1 ? t : t?.parentElement ?? null;
  if (!el || typeof el.closest !== "function") return false;
  const c = el.closest(FOCUS_CANDIDATE);
  return c !== null && canTakeFocus(c);
}
function GlossaryTerm({ term, children, copy: copyIn, className }) {
  const copy = resolveHelpCopy(GLOSSARY_TERM_DEFAULT_COPY, copyIn);
  const [open, setOpen] = React55.useState(false);
  const [shift, setShift] = React55.useState(0);
  const id = React55.useId();
  const wrapRef = React55.useRef(null);
  const buttonRef = React55.useRef(null);
  const popRef = React55.useRef(null);
  const returnTimer = React55.useRef(null);
  const pendingReturn = React55.useRef(null);
  const dropPendingReturn = React55.useCallback(() => {
    if (returnTimer.current !== null) clearTimeout(returnTimer.current);
    returnTimer.current = null;
    const p = pendingReturn.current;
    if (p) document.removeEventListener("click", p.onClick, true);
    pendingReturn.current = null;
  }, []);
  const returnIfLost = React55.useCallback(() => {
    const btn = buttonRef.current;
    if (!btn || !btn.isConnected) return;
    const active = document.activeElement;
    if (active === null || active === document.body || active === document.documentElement) btn.focus();
  }, []);
  const armReturn = React55.useCallback(() => {
    dropPendingReturn();
    const schedule = () => {
      if (returnTimer.current !== null) clearTimeout(returnTimer.current);
      returnTimer.current = setTimeout(() => {
        returnTimer.current = null;
        returnIfLost();
      }, 0);
    };
    const onClick = () => {
      const p = pendingReturn.current;
      document.removeEventListener("click", onClick, true);
      pendingReturn.current = null;
      if (p && Date.now() <= p.until) schedule();
    };
    pendingReturn.current = { until: Date.now() + 1500, onClick };
    document.addEventListener("click", onClick, true);
    schedule();
  }, [dropPendingReturn, returnIfLost]);
  React55.useEffect(() => dropPendingReturn, [dropPendingReturn]);
  const valid = !!term && typeof term.term === "string" && term.term.trim() !== "" && typeof term.meaning === "string";
  const close = React55.useCallback((returnFocus) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);
  React55.useEffect(() => {
    if (!open) return void 0;
    const pop = popRef.current;
    if (pop && typeof window !== "undefined") {
      const r = pop.getBoundingClientRect();
      const over = r.right - (window.innerWidth - 8);
      setShift(over > 0 ? -Math.min(over, Math.max(0, r.left - 8)) : 0);
      pop.focus();
    }
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close(true);
    };
    const onDown = (e) => {
      const t = e.target;
      if (t && wrapRef.current?.contains(t)) return;
      close(false);
      if (!pressTakesFocus(t)) armReturn();
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("mousedown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("mousedown", onDown, true);
    };
  }, [open, close, armReturn]);
  if (!valid) {
    console.error("[rello-ui.glossary-term] term is missing its name or meaning; showing the words only", { term });
    return /* @__PURE__ */ jsx94(Fragment18, { children });
  }
  const popId = `${id}-pop`;
  return /* @__PURE__ */ jsxs72("span", { ref: wrapRef, className: cn("rha-term-wrap", className), children: [
    /* @__PURE__ */ jsx94(HelpStyles, {}),
    /* @__PURE__ */ jsx94(
      "button",
      {
        ref: buttonRef,
        type: "button",
        className: "rha-term",
        "aria-expanded": open,
        "aria-controls": open ? popId : void 0,
        onClick: () => {
          dropPendingReturn();
          if (open) close(false);
          else setOpen(true);
        },
        children: children ?? term.term
      }
    ),
    open ? /* @__PURE__ */ jsxs72(
      "span",
      {
        ref: popRef,
        id: popId,
        role: "dialog",
        "aria-label": copy.dialogLabel(term.term),
        tabIndex: -1,
        className: "rha-pop",
        style: shift ? { transform: `translateX(${shift}px)` } : void 0,
        children: [
          /* @__PURE__ */ jsx94("b", { children: term.term }),
          /* @__PURE__ */ jsx94("span", { children: term.meaning })
        ]
      }
    ) : null
  ] });
}

// src/components/help-article/help-inline.tsx
import { Fragment as Fragment20, jsx as jsx95, jsxs as jsxs73 } from "react/jsx-runtime";
var warnedOutside = /* @__PURE__ */ new Set();
var DEFAULT_SETTINGS = {
  glossary: [],
  articleHref: null,
  opensInNewTab: "(opens in a new tab)",
  warnOnce: (key, message, detail) => {
    if (warnedOutside.has(key) || warnedOutside.size > 500) return;
    warnedOutside.add(key);
    console.warn(message, detail);
  }
};
var HelpInlineContext = React56.createContext(DEFAULT_SETTINGS);
function HelpInlineProvider({ value, children }) {
  return /* @__PURE__ */ jsx95(HelpInlineContext.Provider, { value, children });
}
function useHelpInlineSettings() {
  return React56.useContext(HelpInlineContext);
}
function useWarnOnce() {
  const seen = React56.useRef(/* @__PURE__ */ new Set());
  return React56.useCallback((key, message, detail) => {
    if (seen.current.has(key)) return;
    seen.current.add(key);
    console.warn(message, detail);
  }, []);
}
function articleLink(settings, slug) {
  if (!settings.articleHref || typeof slug !== "string" || slug.trim() === "") return null;
  try {
    return safeHelpHref(settings.articleHref(slug));
  } catch (err) {
    console.error("[rello-ui.help-article] articleHref threw", { slug, err });
    return null;
  }
}
function HelpInlines({ nodes }) {
  const settings = useHelpInlineSettings();
  if (!Array.isArray(nodes) || nodes.length === 0) return null;
  return /* @__PURE__ */ jsx95(Fragment20, { children: nodes.map((n, i) => renderInline(n, i, settings)) });
}
function renderInline(n, key, s) {
  if (!n || typeof n !== "object") return null;
  switch (n.t) {
    case "text":
      return typeof n.v === "string" ? /* @__PURE__ */ jsx95(React56.Fragment, { children: n.v }, key) : null;
    case "code":
      return typeof n.v === "string" ? /* @__PURE__ */ jsx95("code", { children: n.v }, key) : null;
    case "ui":
      return typeof n.v === "string" ? /* @__PURE__ */ jsx95("b", { className: "rha-ui", children: n.v }, key) : null;
    case "strong":
      return /* @__PURE__ */ jsx95("strong", { children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
    case "em":
      return /* @__PURE__ */ jsx95("em", { children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
    case "link": {
      const href = safeHelpHref(n.href);
      if (!href) {
        s.warnOnce(`link:${String(n.href)}`, "[rello-ui.help-article] link not shown: not an allowed address", { href: n.href });
        return /* @__PURE__ */ jsx95(React56.Fragment, { children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
      }
      return n.external ? /* @__PURE__ */ jsxs73("a", { href, target: "_blank", rel: "noopener", children: [
        /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }),
        /* @__PURE__ */ jsx95(ExternalIcon, {}),
        /* @__PURE__ */ jsxs73("span", { className: "rha-sr", children: [
          " ",
          s.opensInNewTab
        ] })
      ] }, key) : /* @__PURE__ */ jsx95("a", { href, children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
    }
    case "article": {
      const href = articleLink(s, n.slug);
      return href ? /* @__PURE__ */ jsx95("a", { href, children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key) : /* @__PURE__ */ jsx95(React56.Fragment, { children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
    }
    case "term": {
      const entry = findHelpGlossaryTerm(s.glossary, n.term);
      if (!entry) {
        s.warnOnce(`term:${String(n.term)}`, "[rello-ui.help-article] glossary has no such term; showing the words only", { term: n.term });
        return /* @__PURE__ */ jsx95(React56.Fragment, { children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
      }
      return /* @__PURE__ */ jsx95(GlossaryTerm, { term: entry, copy: s.glossaryCopy, children: /* @__PURE__ */ jsx95(HelpInlines, { nodes: n.c }) }, key);
    }
    default:
      s.warnOnce(`inline:${String(n.t)}`, "[rello-ui.help-article] unknown inline kind skipped", { t: n.t });
      return null;
  }
}

// src/components/quick-answer/QuickAnswer.tsx
import { jsx as jsx96, jsxs as jsxs74 } from "react/jsx-runtime";
function QuickAnswer({ article, copy: copyIn, headingLevel = 2, className }) {
  const copy = resolveHelpCopy(QUICK_ANSWER_DEFAULT_COPY, copyIn);
  const id = React57.useId();
  const answer = Array.isArray(article?.quickAnswer) ? article.quickAnswer : [];
  const path = Array.isArray(article?.path) ? article.path.filter((p) => typeof p === "string" && p.trim() !== "") : [];
  if (answer.length === 0 && path.length === 0) return null;
  const headingId = `${id}-qa`;
  return /* @__PURE__ */ jsxs74("section", { className: cn("rha-qa", className), "aria-labelledby": headingId, children: [
    /* @__PURE__ */ jsx96(HelpStyles, {}),
    /* @__PURE__ */ jsx96(HelpHeading, { level: headingLevel, id: headingId, className: "rha-qa-h", children: copy.heading }),
    answer.length > 0 ? /* @__PURE__ */ jsx96("p", { children: /* @__PURE__ */ jsx96(HelpInlines, { nodes: answer }) }) : null,
    path.length > 0 ? /* @__PURE__ */ jsx96("ol", { className: "rha-path", "aria-label": copy.pathLabel, children: path.map((p, i) => /* @__PURE__ */ jsxs74("li", { children: [
      /* @__PURE__ */ jsx96("span", { children: p }),
      i < path.length - 1 ? /* @__PURE__ */ jsx96(ChevronRight, {}) : null
    ] }, i)) }) : null
  ] });
}

// src/components/plan-badge/PlanBadge.tsx
import { jsx as jsx97, jsxs as jsxs75 } from "react/jsx-runtime";
function PlanBadge({ plans, userPlanKeys, seePlansHref, allPlans, copy: copyIn, className }) {
  const copy = resolveHelpCopy(PLAN_BADGE_DEFAULT_COPY, copyIn);
  const reading = readHelpPlans(plans, userPlanKeys, allPlans);
  if (reading.articlePlanNames.length === 0) return null;
  const href = safeHelpHref(seePlansHref);
  const youreOn = reading.readerPlanNames ? copy.youreOn(reading.readerPlanNames) : "";
  return /* @__PURE__ */ jsxs75("div", { className: cn("rha-plan", className), "data-plan-status": reading.status, children: [
    /* @__PURE__ */ jsx97(HelpStyles, {}),
    /* @__PURE__ */ jsxs75("span", { className: "rha-pill", children: [
      /* @__PURE__ */ jsx97(TagIcon, {}),
      copy.includedIn(reading.articlePlanNames)
    ] }),
    reading.showPlanLine ? /* @__PURE__ */ jsxs75("p", { className: "rha-planline", children: [
      /* @__PURE__ */ jsx97("span", { children: [copy.partOf(reading.articlePlanNames), youreOn].filter((w) => w.trim() !== "").join(" ") }),
      href ? /* @__PURE__ */ jsx97("a", { href, children: copy.seePlans }) : null
    ] }) : null
  ] });
}

// src/components/step-screenshot/StepScreenshot.tsx
import * as React59 from "react";

// src/components/step-screenshot/ScreenshotLightbox.tsx
import * as React58 from "react";
import { createPortal as createPortal3 } from "react-dom";
import { jsx as jsx98, jsxs as jsxs76 } from "react/jsx-runtime";
var lockCount = 0;
var savedOverflow = "";
function lockScroll() {
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}
function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) document.body.style.overflow = savedOverflow;
}
function ScreenshotLightbox({ image, open, onClose, caption, returnFocusRef, copy: copyIn }) {
  const copy = resolveHelpCopy(STEP_SCREENSHOT_DEFAULT_COPY, copyIn);
  const closeRef = React58.useRef(null);
  const onCloseRef = React58.useRef(onClose);
  onCloseRef.current = onClose;
  const showable = open && typeof document !== "undefined" && usableHelpPicture(image) !== null;
  const requestClose = React58.useCallback(() => {
    try {
      onCloseRef.current();
    } catch (err) {
      console.error("[rello-ui.screenshot-lightbox] onClose threw", { imageId: image?.id, err });
    }
  }, [image?.id]);
  React58.useEffect(() => {
    if (!showable) return void 0;
    lockScroll();
    return unlockScroll;
  }, [showable]);
  React58.useEffect(() => {
    if (!showable) return void 0;
    const opener = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    closeRef.current?.focus();
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
  }, [showable]);
  React58.useEffect(() => {
    if (!showable) return void 0;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        requestClose();
      } else if (e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [showable, requestClose]);
  if (open && !showable && typeof document !== "undefined") {
    console.error("[rello-ui.screenshot-lightbox] no picture to show", { imageId: image?.id });
  }
  if (!showable) return null;
  return createPortal3(
    /* @__PURE__ */ jsxs76(
      "div",
      {
        className: "rha-lb",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": copy.dialogLabel,
        "data-help-lightbox": "",
        onClick: (e) => {
          if (e.target === e.currentTarget) requestClose();
        },
        children: [
          /* @__PURE__ */ jsx98("style", { "data-rello-help-lightbox-css": "", children: HELP_ARTICLE_CSS }),
          /* @__PURE__ */ jsx98("button", { ref: closeRef, type: "button", className: "rha-lb-x", "aria-label": copy.close, onClick: requestClose, children: /* @__PURE__ */ jsx98(CloseIcon2, {}) }),
          /* @__PURE__ */ jsx98("div", { className: "rha-lb-in", children: /* @__PURE__ */ jsx98(HelpPicture, { image, phone: false, eager: true, numbers: HELP_PICTURE_NUMBERS_ON }) }),
          caption ? /* @__PURE__ */ jsx98("p", { className: "rha-lb-cap", children: caption }) : null
        ]
      }
    ),
    document.body
  );
}

// src/components/step-screenshot/StepScreenshot.tsx
import { jsx as jsx99, jsxs as jsxs77 } from "react/jsx-runtime";
function StepScreenshot({ image, stepNumber, onOpen, title, imageId, copy: copyIn, className }) {
  const copy = resolveHelpCopy(STEP_SCREENSHOT_DEFAULT_COPY, copyIn);
  const [open, setOpen] = React59.useState(false);
  const buttonRef = React59.useRef(null);
  const usable = usableHelpPicture(image);
  const id = image?.id ?? imageId ?? null;
  const stand = !!image && image.standIn === true;
  React59.useEffect(() => {
    if (usable) return;
    if (!image) console.error("[rello-ui.step-screenshot] no image for this step; the step shows without a picture", { imageId: id, stepNumber });
    else if (!stand) console.error("[rello-ui.step-screenshot] image has no picture to show; the step shows without one", { imageId: id, stepNumber });
  }, [usable, image, stand, id, stepNumber]);
  if (!usable || !image) return null;
  const n = Number.isInteger(stepNumber) && stepNumber > 0 ? stepNumber : 1;
  const openIt = () => {
    setOpen(true);
    try {
      onOpen?.();
    } catch (err) {
      console.error("[rello-ui.step-screenshot] onOpen threw", { imageId: id, err });
    }
  };
  return /* @__PURE__ */ jsxs77("figure", { className: cn("rha-shot", className), children: [
    /* @__PURE__ */ jsx99(HelpStyles, {}),
    /* @__PURE__ */ jsxs77("button", { ref: buttonRef, type: "button", className: "rha-shotbtn", "aria-label": copy.openLabel(n), onClick: openIt, children: [
      /* @__PURE__ */ jsx99(HelpPicture, { image }),
      /* @__PURE__ */ jsxs77("span", { className: "rha-zoomhint", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsx99(ZoomIcon, {}),
        copy.zoomHint
      ] })
    ] }),
    stand ? /* @__PURE__ */ jsx99("figcaption", { className: "rha-standcap", children: /* @__PURE__ */ jsx99("span", { className: "rha-standin", children: copy.standIn }) }) : null,
    /* @__PURE__ */ jsx99(ScreenshotLightbox, { image, open, onClose: () => setOpen(false), caption: title, returnFocusRef: buttonRef, copy: copyIn })
  ] });
}

// src/components/video-slot/VideoSlot.tsx
import * as React61 from "react";

// src/components/help-article/help-blocks.tsx
import * as React60 from "react";
import { Fragment as Fragment22, jsx as jsx100, jsxs as jsxs78 } from "react/jsx-runtime";
function numberHelpSteps(blocks) {
  const out = /* @__PURE__ */ new Map();
  const walk = (list) => {
    for (const b of list) {
      if (!b || typeof b !== "object") continue;
      if (b.t === "steps" && Array.isArray(b.items)) {
        for (const st of b.items) if (st && typeof st.title === "string" && !out.has(st)) out.set(st, out.size + 1);
      } else if (b.t === "callout" && Array.isArray(b.c)) walk(b.c);
      else if (b.t === "qa" && Array.isArray(b.a)) walk(b.a);
    }
  };
  if (Array.isArray(blocks)) walk(blocks);
  return out;
}
var FOLD_KINDS = /* @__PURE__ */ new Set(["good-to-know", "tip", "troubleshooting"]);
function isFold(b) {
  return !!b && b.t === "callout" && FOLD_KINDS.has(b.kind);
}
function calloutTitle(kind, title, copy) {
  if (typeof title === "string" && title.trim() !== "") return title;
  switch (kind) {
    case "before-you-start":
      return copy.calloutBeforeYouStart;
    case "good-to-know":
      return copy.calloutGoodToKnow;
    case "tip":
      return copy.calloutTip;
    case "troubleshooting":
      return copy.calloutTroubleshooting;
    default:
      return "";
  }
}
function HelpBlocks({
  blocks,
  settings,
  insertAfter
}) {
  const inline = useHelpInlineSettings();
  if (!Array.isArray(blocks)) return null;
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (!b || typeof b !== "object") continue;
    if (b.t === "qa") {
      const run = [];
      let j = i;
      for (; j < blocks.length && blocks[j]?.t === "qa"; j++) run.push(blocks[j]);
      out.push(
        /* @__PURE__ */ jsx100("dl", { className: "rha-dl", children: run.map((q, k) => /* @__PURE__ */ jsxs78("div", { children: [
          /* @__PURE__ */ jsx100("dt", { children: /* @__PURE__ */ jsx100(HelpInlines, { nodes: q.q }) }),
          /* @__PURE__ */ jsx100("dd", { children: /* @__PURE__ */ jsx100(HelpBlocks, { blocks: q.a, settings }) })
        ] }, k)) }, `qa-${i}`)
      );
      if (insertAfter && insertAfter.index >= i && insertAfter.index < j) out.push(/* @__PURE__ */ jsx100(React60.Fragment, { children: insertAfter.node }, "ins"));
      i = j - 1;
      continue;
    }
    out.push(/* @__PURE__ */ jsx100(React60.Fragment, { children: renderBlock(b, i, blocks, settings, inline.warnOnce) }, i));
    if (insertAfter && insertAfter.index === i) out.push(/* @__PURE__ */ jsx100(React60.Fragment, { children: insertAfter.node }, "ins"));
  }
  return /* @__PURE__ */ jsx100(Fragment22, { children: out });
}
function renderBlock(b, i, all, s, warnOnce) {
  switch (b.t) {
    case "p":
      return /* @__PURE__ */ jsx100("p", { children: /* @__PURE__ */ jsx100(HelpInlines, { nodes: b.c }) });
    case "h2": {
      let k = i + 1;
      while (k < all.length && all[k]?.t !== "h2" && isFold(all[k])) k++;
      const onlyFolds = k > i + 1 && (k === all.length || all[k]?.t === "h2");
      const id = typeof b.id === "string" && b.id !== "" ? `${s.idPrefix}${b.id}` : void 0;
      return /* @__PURE__ */ jsx100(HelpHeading, { level: s.sectionLevel, id, className: onlyFolds ? "rha-sr" : "rha-h2", children: /* @__PURE__ */ jsx100(HelpInlines, { nodes: b.c }) });
    }
    case "ul":
    case "ol": {
      const items = Array.isArray(b.items) ? b.items : [];
      const List = b.t;
      return /* @__PURE__ */ jsx100(List, { children: items.map((it, k) => /* @__PURE__ */ jsx100("li", { children: /* @__PURE__ */ jsx100(HelpInlines, { nodes: it }) }, k)) });
    }
    case "steps":
      return /* @__PURE__ */ jsx100(HelpSteps, { items: Array.isArray(b.items) ? b.items : [], settings: s });
    case "callout": {
      const title = calloutTitle(b.kind, b.title, s.copy);
      if (FOLD_KINDS.has(b.kind)) {
        return /* @__PURE__ */ jsxs78("details", { className: "rha-fold", "data-kind": b.kind, children: [
          /* @__PURE__ */ jsxs78("summary", { children: [
            /* @__PURE__ */ jsx100("span", { children: title }),
            /* @__PURE__ */ jsx100(ChevronRight, {})
          ] }),
          /* @__PURE__ */ jsx100("div", { className: "rha-fold-in", children: /* @__PURE__ */ jsx100(HelpBlocks, { blocks: b.c, settings: s }) })
        ] });
      }
      if (b.kind !== "before-you-start") {
        warnOnce(`callout:${String(b.kind)}`, "[rello-ui.help-article] unknown callout kind; showing its content plainly", { kind: b.kind });
      }
      return /* @__PURE__ */ jsxs78("section", { className: "rha-callout", "data-kind": b.kind, children: [
        title ? /* @__PURE__ */ jsx100(HelpHeading, { level: s.sectionLevel, className: "rha-h2", children: title }) : null,
        /* @__PURE__ */ jsx100(HelpBlocks, { blocks: b.c, settings: s })
      ] });
    }
    case "figure": {
      const image = s.images?.[b.imageId];
      if (!usableHelpPicture(image)) {
        if (!image || image.standIn !== true) {
          warnOnce(`figure:${String(b.imageId)}`, "[rello-ui.help-article] figure has no picture to show; left out", { imageId: b.imageId });
        }
        return null;
      }
      return /* @__PURE__ */ jsxs78("figure", { className: "rha-figure", children: [
        /* @__PURE__ */ jsx100(HelpPicture, { image }),
        Array.isArray(b.caption) && b.caption.length > 0 ? /* @__PURE__ */ jsx100("figcaption", { children: /* @__PURE__ */ jsx100(HelpInlines, { nodes: b.caption }) }) : null
      ] });
    }
    default:
      warnOnce(`block:${String(b.t)}`, "[rello-ui.help-article] unknown block kind skipped", { t: b.t });
      return null;
  }
}
function HelpSteps({ items, settings: s }) {
  const numbered = items.filter((st) => !!st && typeof st.title === "string").map((st, k) => ({ st, n: s.stepNumbers.get(st) ?? k + 1 }));
  if (numbered.length === 0) return null;
  return /* @__PURE__ */ jsx100("ol", { className: "rha-steps", role: "list", start: numbered[0].n, children: numbered.map(({ st, n }) => {
    const goTo = readHelpGoTo(st.goTo);
    return /* @__PURE__ */ jsxs78("li", { className: "rha-step", id: s.variant === "page" ? helpStepAnchorId(n) : void 0, children: [
      /* @__PURE__ */ jsxs78(HelpHeading, { level: s.sectionLevel + 1, className: "rha-step-h", children: [
        /* @__PURE__ */ jsx100("span", { className: "rha-stepnum", children: n }),
        " ",
        st.title
      ] }),
      /* @__PURE__ */ jsx100(HelpBlocks, { blocks: st.body, settings: s }),
      typeof st.shotId === "string" && st.shotId !== "" ? /* @__PURE__ */ jsx100(StepScreenshot, { image: s.images?.[st.shotId], imageId: st.shotId, stepNumber: n, title: st.title, copy: s.stepCopy }) : null,
      goTo && s.onGoTo ? /* @__PURE__ */ jsx100(
        "button",
        {
          type: "button",
          className: "rha-btn rha-btn--primary rha-go",
          onClick: () => {
            try {
              s.onGoTo?.(goTo, { title: st.title, stepNumber: n });
            } catch (err) {
              console.error("[rello-ui.help-article] onGoTo threw", { goTo, err });
            }
          },
          children: s.copy.takeMeThere
        }
      ) : null
    ] }, n);
  }) });
}

// src/components/video-slot/VideoSlot.tsx
import { Fragment as Fragment23, jsx as jsx101, jsxs as jsxs79 } from "react/jsx-runtime";
function chapterFromHash(hash, chapters) {
  let h = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    h = decodeURIComponent(h);
  } catch {
    return null;
  }
  if (h === HELP_VIDEO_ANCHOR_ID) return "slot";
  if (!h.startsWith(`${HELP_VIDEO_ANCHOR_ID}-`)) return null;
  return chapters.find((c) => helpVideoChapterAnchorId(c.id) === h) ?? "slot";
}
function VideoSlot({ video, title, copy: copyIn, className }) {
  const copy = resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, copyIn);
  const ready = video && typeof video === "object" && video.status === "ready" ? video : null;
  const src = ready ? safeHelpHref(ready.src) : null;
  const captions = ready ? safeHelpHref(ready.captions) : null;
  const poster = ready && ready.poster !== void 0 ? safeHelpHref(ready.poster) : null;
  const broken = !!ready && (!src || !captions);
  const unknown = !!video && typeof video === "object" && video.status !== "ready" && video.status !== "coming-soon";
  const shown = !!ready && !broken;
  const duration = readHelpVideoDuration(ready ? ready.durationSeconds : void 0);
  const chapterRead = readHelpVideoChapters(ready ? ready.chapters : void 0, duration.status === "ok" ? duration.seconds : null);
  const chaptersKey = chapterRead.status === "ok" ? JSON.stringify(chapterRead.chapters) : "";
  const chapters = React61.useMemo(() => chaptersKey ? JSON.parse(chaptersKey) : [], [chaptersKey]);
  const durationStatus = duration.status;
  const durationValue = duration.status === "invalid" ? duration.value : void 0;
  const chapterProblem = chapterRead.status === "invalid" ? chapterRead.reason : null;
  const videoRef = React61.useRef(null);
  const rootRef = React61.useRef(null);
  const pendingStart = React61.useRef(null);
  const [enhanced, setEnhanced] = React61.useState(false);
  const logged = React61.useRef(/* @__PURE__ */ new Set());
  const uid = React61.useId();
  React61.useEffect(() => {
    if (broken) console.error("[rello-ui.video-slot] video or captions address not allowed; no video shown", { title });
    if (unknown) console.error("[rello-ui.video-slot] unknown video status; no video shown", { title, status: video.status });
  }, [broken, unknown, title, video]);
  React61.useEffect(() => {
    if (!shown) return;
    const once = (key, log) => {
      if (logged.current.has(key)) return;
      logged.current.add(key);
      log();
    };
    if (durationStatus === "absent") once(`d:absent:${title}`, () => console.warn("[rello-ui.video-slot] no durationSeconds; no running time shown", { title }));
    if (durationStatus === "invalid")
      once(
        `d:invalid:${title}:${String(durationValue)}`,
        () => console.error("[rello-ui.video-slot] durationSeconds is not a whole number of seconds above 0; no running time shown", { title, durationSeconds: durationValue })
      );
    if (chapterProblem !== null)
      once(`c:${title}:${chapterProblem}`, () => console.error("[rello-ui.video-slot] chapters break the contract; chapter list dropped, video kept", { title, reason: chapterProblem }));
  }, [shown, durationStatus, durationValue, chapterProblem, title]);
  React61.useEffect(() => {
    setEnhanced(true);
  }, []);
  const seekTo = React61.useCallback((start, focus) => {
    const v = videoRef.current;
    if (!v) return;
    try {
      v.currentTime = start;
    } catch (err) {
      console.error("[rello-ui.video-slot] could not move the video to a chapter", { start, err });
    }
    pendingStart.current = v.readyState >= 1 ? null : start;
    if (focus) v.focus();
  }, []);
  React61.useEffect(() => {
    const v = videoRef.current;
    if (!shown || !v) return;
    const onMeta = () => {
      const start = pendingStart.current;
      pendingStart.current = null;
      if (start !== null && Math.abs(v.currentTime - start) > 0.25) {
        try {
          v.currentTime = start;
        } catch (err) {
          console.error("[rello-ui.video-slot] could not move the video to a chapter after loading", { start, err });
        }
      }
    };
    v.addEventListener("loadedmetadata", onMeta);
    return () => v.removeEventListener("loadedmetadata", onMeta);
  }, [shown]);
  React61.useEffect(() => {
    if (!shown || typeof window === "undefined") return;
    let frame = 0;
    const scrollToVideo = () => {
      const root = rootRef.current;
      if (root && typeof root.scrollIntoView === "function") root.scrollIntoView({ block: "start" });
    };
    const afterLoad = () => {
      if (typeof window.requestAnimationFrame === "function") frame = window.requestAnimationFrame(scrollToVideo);
      else scrollToVideo();
    };
    const apply = () => {
      const hit = chapterFromHash(window.location.hash, chapters);
      if (hit === null) return;
      scrollToVideo();
      if (hit !== "slot") seekTo(hit.startSeconds, false);
    };
    apply();
    const loading = document.readyState !== "complete" && chapterFromHash(window.location.hash, chapters) !== null;
    if (loading) window.addEventListener("load", afterLoad, { once: true });
    window.addEventListener("hashchange", apply);
    return () => {
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("load", afterLoad);
      if (frame && typeof window.cancelAnimationFrame === "function") window.cancelAnimationFrame(frame);
    };
  }, [shown, chapters, seekTo]);
  if (!video || typeof video !== "object") return null;
  if (video.status === "coming-soon") {
    return /* @__PURE__ */ jsxs79("div", { className: cn("rha-video", className), role: "note", children: [
      /* @__PURE__ */ jsx101(HelpStyles, {}),
      /* @__PURE__ */ jsx101(PlayIcon, {}),
      /* @__PURE__ */ jsxs79("div", { children: [
        /* @__PURE__ */ jsx101("b", { children: copy.comingSoonTitle }),
        /* @__PURE__ */ jsx101("span", { children: copy.comingSoonBody })
      ] })
    ] });
  }
  if (!ready || broken) return null;
  const transcript = Array.isArray(ready.transcript) ? ready.transcript : [];
  const timed = duration.status === "ok" ? duration : null;
  const listed = chapters.length > 0;
  return /* @__PURE__ */ jsxs79("figure", { ref: rootRef, id: HELP_VIDEO_ANCHOR_ID, className: cn("rha-video-ready", className), children: [
    /* @__PURE__ */ jsx101(HelpStyles, {}),
    timed || listed ? /* @__PURE__ */ jsx101("style", { "data-rello-help-video-css": "", children: HELP_VIDEO_PLAYER_CSS }) : null,
    timed ? /* @__PURE__ */ jsxs79("p", { className: "rha-vhead", children: [
      /* @__PURE__ */ jsx101("b", { children: copy.readyTitle }),
      /* @__PURE__ */ jsx101("span", { "aria-hidden": "true", children: "\xB7" }),
      /* @__PURE__ */ jsxs79("time", { className: "rha-vtime", dateTime: `PT${timed.seconds}S`, children: [
        /* @__PURE__ */ jsx101("span", { "aria-hidden": "true", children: timed.text }),
        /* @__PURE__ */ jsx101("span", { className: "rha-sr", children: copy.runningTimeLabel(timed.seconds) })
      ] })
    ] }) : null,
    /* @__PURE__ */ jsx101("video", { ref: videoRef, controls: true, preload: "none", src, poster: poster ?? void 0, "aria-label": copy.videoLabel(title), children: /* @__PURE__ */ jsx101("track", { kind: "captions", src: captions, srcLang: "en", label: copy.captionsLabel, default: true }) }),
    listed ? /* @__PURE__ */ jsxs79("nav", { className: "rha-vchaps", "aria-labelledby": `${uid}-chapters`, children: [
      /* @__PURE__ */ jsx101("p", { className: "rha-vchaps-h", id: `${uid}-chapters`, children: copy.chapters }),
      /* @__PURE__ */ jsx101("ol", { children: chapters.map((c) => {
        const at = formatHelpVideoTime(c.startSeconds) ?? "";
        const id = helpVideoChapterAnchorId(c.id);
        const label = copy.chapterLabel(c.title, at);
        const inner = /* @__PURE__ */ jsxs79(Fragment23, { children: [
          /* @__PURE__ */ jsx101("span", { className: "rha-vchap-t", "aria-hidden": "true", children: at }),
          /* @__PURE__ */ jsx101("span", { "aria-hidden": "true", children: c.title })
        ] });
        return /* @__PURE__ */ jsx101("li", { children: enhanced ? /* @__PURE__ */ jsx101("button", { type: "button", id, className: "rha-vchap", "aria-label": label, onClick: () => seekTo(c.startSeconds, true), children: inner }) : /* @__PURE__ */ jsx101("a", { id, className: "rha-vchap", href: `#${id}`, "aria-label": label, children: inner }) }, c.id);
      }) })
    ] }) : null,
    transcript.length > 0 ? /* @__PURE__ */ jsxs79("details", { children: [
      /* @__PURE__ */ jsx101("summary", { children: copy.transcript }),
      /* @__PURE__ */ jsx101("div", { className: "rha-body", children: /* @__PURE__ */ jsx101(
        HelpBlocks,
        {
          blocks: transcript,
          settings: {
            variant: "page",
            images: {},
            sectionLevel: 3,
            idPrefix: "transcript-",
            copy: HELP_ARTICLE_DEFAULT_COPY,
            stepNumbers: numberHelpSteps(transcript)
          }
        }
      ) })
    ] }) : null
  ] });
}

// src/components/help-article/HelpArticle.tsx
import * as React62 from "react";
import { Fragment as Fragment24, jsx as jsx102, jsxs as jsxs80 } from "react/jsx-runtime";
function HelpArticle(props) {
  const {
    article,
    images,
    glossary,
    plans,
    userPlanKeys,
    seePlansHref,
    articleHref,
    onFeedback,
    onNote,
    onMessageUs,
    variant,
    onGoTo,
    onBack,
    articleTitle,
    crumbs,
    shareUrl,
    copy: copyIn,
    quickAnswerCopy,
    planBadgeCopy,
    stepCopy,
    videoCopy,
    glossaryCopy,
    noteCopy,
    className
  } = props;
  const copy = resolveHelpCopy(HELP_ARTICLE_DEFAULT_COPY, copyIn);
  const panel = variant === "panel";
  const uid = React62.useId();
  const titleId = `${uid}-title`;
  const warnOnce = useWarnOnce();
  const inline = React62.useMemo(
    () => ({
      glossary: Array.isArray(glossary) ? glossary : [],
      articleHref: typeof articleHref === "function" ? articleHref : null,
      opensInNewTab: copy.opensInNewTab,
      glossaryCopy,
      warnOnce
    }),
    [glossary, articleHref, copy.opensInNewTab, glossaryCopy, warnOnce]
  );
  const valid = !!article && typeof article === "object" && typeof article.slug === "string" && typeof article.title === "string";
  React62.useEffect(() => {
    if (!valid) console.error("[rello-ui.help-article] article is missing its slug or title; nothing shown", { slug: article?.slug });
  }, [valid, article]);
  const [copyStatus, setCopyStatus] = React62.useState("");
  const statusTimer = React62.useRef(null);
  React62.useEffect(() => () => {
    if (statusTimer.current) clearTimeout(statusTimer.current);
  }, []);
  if (!valid) return null;
  const body = Array.isArray(article.body) ? article.body : [];
  const selfHref = articleLink(inline, article.slug);
  const articlePlans = helpArticlePlans(article.plans, plans);
  const settings = {
    variant,
    images: images && typeof images === "object" ? images : {},
    sectionLevel: panel ? 5 : 2,
    idPrefix: panel ? `${uid}-` : "",
    copy,
    stepCopy,
    onGoTo: typeof onGoTo === "function" ? onGoTo : void 0,
    stepNumbers: numberHelpSteps(body)
  };
  const messageUs = () => {
    try {
      onMessageUs();
    } catch (err) {
      console.error("[rello-ui.help-article] onMessageUs threw", { slug: article.slug, err });
    }
  };
  const feedback = (helpful, meta) => {
    try {
      onFeedback(helpful, meta);
    } catch (err) {
      console.error("[rello-ui.help-article] onFeedback threw", { slug: article.slug, helpful, err });
    }
  };
  const badge = /* @__PURE__ */ jsx102(PlanBadge, { plans: articlePlans, allPlans: plans, userPlanKeys, seePlansHref, copy: planBadgeCopy });
  const newTab = /* @__PURE__ */ jsxs80(Fragment24, { children: [
    /* @__PURE__ */ jsx102(ExternalIcon, {}),
    /* @__PURE__ */ jsxs80("span", { className: "rha-sr", children: [
      " ",
      copy.opensInNewTab
    ] })
  ] });
  if (panel) {
    return /* @__PURE__ */ jsxs80("div", { className: cn("rha-root rha-panel", className), "data-variant": "panel", children: [
      /* @__PURE__ */ jsx102(HelpStyles, {}),
      /* @__PURE__ */ jsx102(HelpStyleScope, { children: /* @__PURE__ */ jsxs80(HelpInlineProvider, { value: inline, children: [
        /* @__PURE__ */ jsxs80("div", { className: "rha-bar", children: [
          typeof onBack === "function" ? /* @__PURE__ */ jsxs80("button", { type: "button", onClick: onBack, children: [
            /* @__PURE__ */ jsx102(ChevronLeft, {}),
            copy.back
          ] }) : null,
          selfHref ? /* @__PURE__ */ jsxs80("a", { href: selfHref, target: "_blank", rel: "noopener", children: [
            copy.openFullPage,
            newTab
          ] }) : null
        ] }),
        /* @__PURE__ */ jsxs80("article", { className: "rha-body", "aria-labelledby": titleId, children: [
          /* @__PURE__ */ jsx102(HelpHeading, { level: 4, id: titleId, className: "rha-title", tabIndex: -1, children: article.title }),
          badge,
          /* @__PURE__ */ jsx102(QuickAnswer, { article, copy: quickAnswerCopy, headingLevel: 5 }),
          /* @__PURE__ */ jsx102(HelpBlocks, { blocks: body, settings }),
          selfHref ? /* @__PURE__ */ jsxs80("a", { className: "rha-fullart", href: selfHref, target: "_blank", rel: "noopener", children: [
            copy.seeFullArticle,
            newTab
          ] }) : null
        ] }),
        /* @__PURE__ */ jsx102("div", { className: "rha-still", children: /* @__PURE__ */ jsx102("button", { type: "button", className: "rha-btn", onClick: messageUs, children: copy.messageUs }) })
      ] }) })
    ] });
  }
  const steps = collectHelpSteps(body);
  const lastSteps = body.reduce((at, b, i) => b && b.t === "steps" ? i : at, -1);
  const video = article.video ? /* @__PURE__ */ jsx102(VideoSlot, { video: article.video, title: article.title, copy: videoCopy }) : null;
  const related = (Array.isArray(article.related) ? article.related : []).map((slug) => {
    let title = null;
    try {
      title = articleTitle?.(slug);
    } catch (err) {
      console.error("[rello-ui.help-article] articleTitle threw", { slug, err });
    }
    const href = articleLink(inline, slug);
    return typeof title === "string" && title.trim() !== "" && href ? { slug, title, href } : null;
  }).filter((r) => r !== null);
  const crumbList = (Array.isArray(crumbs) ? crumbs : []).filter((c) => c && typeof c.label === "string" && c.label.trim() !== "");
  const copyLink = async () => {
    let url = typeof shareUrl === "string" && shareUrl.trim() !== "" ? shareUrl : selfHref ?? "";
    try {
      if (url && typeof window !== "undefined") url = new URL(url, window.location.href).toString();
    } catch {
    }
    const say = (words) => {
      setCopyStatus(words);
      if (statusTimer.current) clearTimeout(statusTimer.current);
      statusTimer.current = setTimeout(() => setCopyStatus(""), 6e3);
    };
    try {
      if (!url) throw new Error("no link for this article");
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) throw new Error("clipboard not available");
      await navigator.clipboard.writeText(url);
      say(copy.linkCopied);
    } catch (err) {
      console.error("[rello-ui.help-article] copy link failed", { slug: article.slug, err });
      say(url ? `${copy.copyFailed} ${url}` : copy.copyFailed);
    }
  };
  return /* @__PURE__ */ jsxs80("div", { className: cn("rha-root rha-page", className), "data-variant": "page", children: [
    /* @__PURE__ */ jsx102(HelpStyles, {}),
    /* @__PURE__ */ jsx102(HelpStyleScope, { children: /* @__PURE__ */ jsxs80(HelpInlineProvider, { value: inline, children: [
      crumbList.length > 0 ? /* @__PURE__ */ jsx102("nav", { className: "rha-crumb", "aria-label": copy.breadcrumbLabel, children: /* @__PURE__ */ jsxs80("ol", { children: [
        crumbList.map((c, i) => {
          const href = c.href ? safeHelpHref(c.href) : null;
          return /* @__PURE__ */ jsxs80("li", { children: [
            href ? /* @__PURE__ */ jsx102("a", { href, children: c.label }) : /* @__PURE__ */ jsx102("span", { children: c.label }),
            /* @__PURE__ */ jsx102(ChevronRight, {})
          ] }, i);
        }),
        /* @__PURE__ */ jsx102("li", { "aria-current": "page", children: article.title })
      ] }) }) : null,
      /* @__PURE__ */ jsxs80("div", { className: "rha-grid", children: [
        /* @__PURE__ */ jsxs80("article", { className: "rha-body", "aria-labelledby": titleId, children: [
          /* @__PURE__ */ jsx102(HelpHeading, { level: 1, id: titleId, className: "rha-title", children: article.title }),
          /* @__PURE__ */ jsxs80("div", { className: "rha-meta", children: [
            /* @__PURE__ */ jsx102("span", { children: copy.meta(helpReadMinutes(article.readMinutes), formatHelpUpdated(article.updatedAt)) }),
            badge
          ] }),
          /* @__PURE__ */ jsx102(QuickAnswer, { article, copy: quickAnswerCopy, headingLevel: 2 }),
          /* @__PURE__ */ jsx102(HelpBlocks, { blocks: body, settings, insertAfter: lastSteps >= 0 && video ? { index: lastSteps, node: video } : void 0 }),
          lastSteps < 0 ? video : null,
          /* @__PURE__ */ jsx102("section", { className: "rha-fb", "aria-labelledby": `${uid}-fb`, children: /* @__PURE__ */ jsx102(
            HelpFeedback,
            {
              onFeedback: feedback,
              onNote: typeof onNote === "function" ? onNote : void 0,
              copy: noteCopy,
              heading: /* @__PURE__ */ jsx102("h2", { id: `${uid}-fb`, className: "rha-fb-h", children: copy.feedbackHeading })
            }
          ) }),
          related.length > 0 ? /* @__PURE__ */ jsxs80(Fragment24, { children: [
            /* @__PURE__ */ jsx102("h2", { className: "rha-h2", children: copy.related }),
            /* @__PURE__ */ jsx102("ul", { className: "rha-related", children: related.map((r) => /* @__PURE__ */ jsx102("li", { children: /* @__PURE__ */ jsxs80("a", { href: r.href, children: [
              r.title,
              /* @__PURE__ */ jsx102(ChevronRight, {})
            ] }) }, r.slug)) })
          ] }) : null
        ] }),
        /* @__PURE__ */ jsxs80("aside", { className: "rha-rail", "aria-label": copy.toolsLabel, children: [
          steps.length > 0 ? /* @__PURE__ */ jsxs80("nav", { className: "rha-toc", "aria-labelledby": `${uid}-toc`, children: [
            /* @__PURE__ */ jsx102("p", { id: `${uid}-toc`, className: "rha-toc-h", children: copy.onThisPage }),
            /* @__PURE__ */ jsx102("ol", { children: steps.map((st) => /* @__PURE__ */ jsx102("li", { children: /* @__PURE__ */ jsx102("a", { href: `#${helpStepAnchorId(st.n)}`, children: st.title }) }, st.n)) })
          ] }) : null,
          /* @__PURE__ */ jsxs80("button", { type: "button", className: "rha-btn", onClick: () => void copyLink(), children: [
            /* @__PURE__ */ jsx102(LinkIcon, {}),
            copy.copyLink
          ] }),
          /* @__PURE__ */ jsx102("button", { type: "button", className: "rha-btn rha-btn--primary", onClick: messageUs, children: copy.messageUs }),
          /* @__PURE__ */ jsx102("p", { className: "rha-status", role: "status", "aria-live": "polite", children: copyStatus })
        ] })
      ] })
    ] }) })
  ] });
}

// src/components/help-unavailable/HelpUnavailable.tsx
import * as React63 from "react";
import { jsx as jsx103, jsxs as jsxs81 } from "react/jsx-runtime";
function HelpUnavailable({ onRetry, onMessageUs, supportEmail, copy: copyIn, className }) {
  const copy = resolveHelpCopy(HELP_UNAVAILABLE_DEFAULT_COPY, copyIn);
  const [retrying, setRetrying] = React63.useState(false);
  const busy = React63.useRef(false);
  const mounted = React63.useRef(true);
  React63.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const address = typeof onMessageUs === "function" ? null : helpSupportEmail(supportEmail);
  const noWayToWrite = typeof onMessageUs !== "function" && address === null;
  React63.useEffect(() => {
    if (noWayToWrite) console.error("[rello-ui.help-unavailable] neither onMessageUs nor a valid supportEmail; only Try again shows", { supportEmail });
  }, [noWayToWrite, supportEmail]);
  const retry = () => {
    if (busy.current) return;
    let result;
    try {
      result = onRetry();
    } catch (err) {
      console.error("[rello-ui.help-unavailable] onRetry threw", { err });
      return;
    }
    if (result && typeof result.then === "function") {
      busy.current = true;
      setRetrying(true);
      result.catch((err) => console.error("[rello-ui.help-unavailable] onRetry failed", { err })).finally(() => {
        busy.current = false;
        if (mounted.current) setRetrying(false);
      });
    }
  };
  const messageUs = () => {
    try {
      onMessageUs?.();
    } catch (err) {
      console.error("[rello-ui.help-unavailable] onMessageUs threw", { err });
    }
  };
  return /* @__PURE__ */ jsxs81("div", { className: cn("rha-root rha-unavail", className), role: "status", children: [
    /* @__PURE__ */ jsx103(HelpStyles, {}),
    /* @__PURE__ */ jsx103("p", { children: copy.message }),
    /* @__PURE__ */ jsxs81("div", { className: "rha-unavail-row", children: [
      /* @__PURE__ */ jsx103("button", { type: "button", className: "rha-btn rha-btn--primary", onClick: retry, disabled: retrying, "aria-busy": retrying || void 0, children: retrying ? copy.retrying : copy.retry }),
      typeof onMessageUs === "function" ? /* @__PURE__ */ jsx103("button", { type: "button", className: "rha-btn", onClick: messageUs, children: copy.messageUs }) : address ? /* @__PURE__ */ jsx103("a", { className: "rha-btn", href: `mailto:${address}`, children: address }) : null
    ] })
  ] });
}

// src/components/help-search/HelpSearch.tsx
import * as React65 from "react";

// src/components/help-center-home/help-home-styles.tsx
import * as React64 from "react";
import { jsx as jsx104, jsxs as jsxs82 } from "react/jsx-runtime";
var BRAND2 = "var(--brand-primary, #3B5998)";
var ON_BRAND2 = "var(--brand-primary-foreground, #FFFFFF)";
var TEXT2 = "var(--foreground, #111827)";
var MUTED2 = "var(--secondary-text, var(--muted-foreground, #6B7280))";
var CARD2 = "var(--card-background, #FFFFFF)";
var BORDER2 = "var(--card-border, #E5E7EB)";
var SOFT2 = "var(--row-background, #F9FAFB)";
var HEAD2 = "var(--font-heading, Montserrat), system-ui, sans-serif";
var TINT = "var(--help-tint, #EEF4FB)";
var DONE = "var(--success, #16A34A)";
var HELP_HOME_CSS = `
/* search (M1 hero, M3 panel) */
.rhs{position:relative}
.rhs-box{position:relative}
.rhs-box>.rha-ic{position:absolute;left:16px;top:22px;transform:translateY(-50%);font-size:20px;color:${MUTED2};pointer-events:none}
.rhs-box input{display:block;width:100%;min-height:44px;height:56px;padding:0 16px 0 48px;border:1px solid ${BORDER2};border-radius:10px;background:${CARD2};color:${TEXT2};font:inherit;font-size:17px;-webkit-appearance:none;appearance:none}
.rhs-box input::placeholder{color:${MUTED2}}
.rhs-box input:focus-visible{outline:2px solid ${BRAND2};outline-offset:2px}
.rhs-box input::-webkit-search-cancel-button{cursor:pointer}
.rhs--popup .rhs-box>.rha-ic{top:28px}
.rhs--inline .rhs-box input{height:44px;font-size:15px;padding-left:40px;border-radius:8px}
.rhs--inline .rhs-box>.rha-ic{left:14px;top:22px;font-size:17px}
.rhs-results--popup{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:var(--z-dropdown, 30);padding:6px;border:1px solid ${BORDER2};border-radius:10px;background:${CARD2};color:${TEXT2};box-shadow:var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1));max-height:min(420px, 60vh);overflow:auto}
.rhs-results[hidden]{display:none}
.rhs-results--inline{margin-top:12px}
.rhs-results-h{margin:0 0 4px;font-size:13px;font-weight:700;color:${TEXT2}}
.rhs-list{margin:0;padding:0;list-style:none}
.rhs-list[hidden]{display:none}
.rhs-opt{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 10px;border-radius:8px;cursor:pointer}
.rhs-results--inline .rhs-opt{border-radius:0;border-top:1px solid ${BORDER2};padding:8px 2px}
.rhs-opt:hover,.rhs-opt[data-active]{background:${SOFT2}}
.rhs-opt[data-active]{outline:2px solid ${BRAND2};outline-offset:-2px}
.rhs-opt-text{display:flex;flex-direction:column;min-width:0}
.rhs-opt-title{font-size:16px;font-weight:600;line-height:1.35;color:${TEXT2}}
.rhs-results--inline .rhs-opt-title{font-size:14px;color:${BRAND2}}
.rhs-opt-topic{font-size:13px;color:${MUTED2};line-height:1.3}
.rhs-opt mark{background:var(--help-mark, #FDE68A);color:inherit;border-radius:3px;padding:0 1px}
.rhs-opt>.rha-ic{color:${MUTED2};font-size:14px}
.rhs-zero{margin:0;padding:10px;font-size:15px;line-height:1.5;color:${TEXT2}}
.rhs-results--inline .rhs-zero{padding:8px 0}
.rhs-try{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px;font-size:15px}
.rhs-chip{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid ${BORDER2};border-radius:999px;background:${CARD2};color:${BRAND2};font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.rhs-chip:hover{background:${TINT}}
/* home (M1) */
.rhh{max-width:1040px;margin:0 auto;font-size:16px;line-height:1.5}
.rhh-hero{padding:28px 28px 24px;border-radius:14px;background:${BRAND2};color:${ON_BRAND2}}
.rhh-hero h1{margin:0;font:700 32px/1.2 ${HEAD2};color:${ON_BRAND2}}
.rhh-hero>p{margin:6px 0 18px;font-size:17px;color:${ON_BRAND2};opacity:.9}
.rhh-hero .rhs-try>span{color:${ON_BRAND2}}
.rhh-hero .rhs-chip{border-color:transparent}
.rhh-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;margin-top:20px;align-items:start}
.rhh-row--wide{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
.rhh-card{padding:20px;border:1px solid ${BORDER2};border-radius:14px;background:${CARD2};color:${TEXT2}}
.rhh-card h2,.rhh-h2{margin:0;font:700 19px/1.3 ${HEAD2};color:${TEXT2}}
.rhh-h2{margin:28px 0 12px}
.rhh-sh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.rhh-pill{display:inline-flex;align-items:center;font-size:13px;font-weight:600;border-radius:999px;padding:3px 10px;background:${TINT};color:${BRAND2}}
.rhh-intro{margin:8px 0 10px;font-size:15px;color:${MUTED2}}
.rhh-bar{height:8px;border-radius:999px;background:var(--neutral-100, #E5E7EB);overflow:hidden;margin-bottom:8px}
.rhh-bar>i{display:block;height:100%;border-radius:999px;background:${DONE}}
.rhh-steps{margin:0;padding:0;list-style:none}
.rhh-step a,.rhh-step>span{display:flex;align-items:center;gap:12px;min-height:48px;padding:4px 8px;border-radius:8px;color:${TEXT2};text-decoration:none;font-size:16px}
.rhh-step a:hover{background:${SOFT2};text-decoration:underline}
.rhh-dot{flex:none;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:2px solid var(--neutral-200, #CBD5E1);font-size:12px;font-weight:700;color:${MUTED2}}
.rhh-step[data-done] .rhh-dot{border-color:${DONE};background:${DONE};color:#FFFFFF}
.rhh-dot svg{width:14px;height:14px;stroke-width:3}
.rhh-guide{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:6px;color:${BRAND2};font-weight:600;text-decoration:none}
.rhh-guide:hover{text-decoration:underline}
.rhh-links{margin:8px 0 0;padding:0;list-style:none}
.rhh-links li{border-top:1px solid ${BORDER2}}
.rhh-links a{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:4px 0;color:${TEXT2};text-decoration:none;font-size:16px}
.rhh-links a:hover{color:${BRAND2};text-decoration:underline}
.rhh-links .rha-ic{color:${MUTED2};font-size:14px}
.rhh-links small{flex:none;font-size:13px;color:${MUTED2}}
.rhh-topics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.rhh-topic{display:flex;flex-direction:column;padding:18px}
.rhh-topic h3{margin:0;font:700 18px/1.3 ${HEAD2};color:${TEXT2}}
.rhh-topic>p{margin:2px 0 6px;font-size:14px;color:${MUTED2}}
.rhh-topic .rhh-links{margin-bottom:8px}
.rhh-topic .rhh-links a{font-size:15px;color:var(--neutral-800, #1F2937)}
.rhh-all{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;min-height:44px;margin-top:auto;padding:0;border:0;background:none;color:${TEXT2};font:inherit;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}
.rhh-all:hover{color:${BRAND2};text-decoration:underline}
.rhh-words{margin:8px 0 0;display:grid;grid-template-columns:minmax(90px,auto) minmax(0,1fr);gap:0 16px}
.rhh-words dt,.rhh-words dd{margin:0;padding:10px 0;border-top:1px solid ${BORDER2};font-size:15px}
.rhh-words dd{color:${MUTED2};font-size:14px}
.rhh-stuck{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;padding:18px 20px;border-radius:14px;background:var(--help-soft, #EEF1F6)}
.rhh-stuck h2{margin:0;font:700 19px/1.3 ${HEAD2};color:${TEXT2}}
.rhh-stuck p{margin:4px 0 0;font-size:15px;color:${MUTED2}}
.rhh-stuck a{color:${BRAND2}}
.rhh-foot{margin:20px 0 0;font-size:13px;color:${MUTED2};text-align:center}
@container rha (max-width: 860px){.rhh-topics{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container rha (max-width: 639.98px){
 .rhh-row,.rhh-row--wide,.rhh-topics{grid-template-columns:minmax(0,1fr)}
 .rhh-hero{padding:20px 16px}
 .rhh-hero h1{font-size:26px}
 .rhh-words{grid-template-columns:minmax(0,1fr)}
 .rhh-words dd{border-top:0;padding-top:0}
}
/* the bubble's Help tab (M3) */
.rht{display:flex;flex-direction:column;min-height:100%;padding:12px 16px 0;font-size:14px;line-height:1.5}
.rht-h{margin:16px 0 4px;font-size:13px;font-weight:700;color:${TEXT2}}
.rht-list{margin:0;padding:0;list-style:none}
.rht-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;padding:8px 2px;border:0;border-top:1px solid ${BORDER2};background:none;color:${TEXT2};font:inherit;text-align:left;cursor:pointer}
.rht-item:hover{background:${SOFT2}}
.rht-item b{display:block;font-size:14px;font-weight:600;line-height:1.35;color:${BRAND2}}
.rht-item small{display:block;font-size:12px;color:${MUTED2}}
.rht-item .rha-ic{color:${MUTED2};font-size:14px}
.rht-browse{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin:12px 0;color:${TEXT2};font-weight:600;text-decoration:none}
.rht-browse:hover{color:${BRAND2};text-decoration:underline}
.rht-msg{position:sticky;bottom:0;margin:auto -16px 0;padding:10px 16px;background:${CARD2};border-top:1px solid ${BORDER2}}
.rht-msg .rha-btn{width:100%}
`;
var HelpHomeStyleContext = React64.createContext(false);
function HelpHomeStyles() {
  const inside = React64.useContext(HelpHomeStyleContext);
  if (inside) return null;
  return /* @__PURE__ */ jsx104("style", { "data-rello-help-home-css": "", children: HELP_HOME_CSS });
}
function HelpHomeStyleScope({ children }) {
  return /* @__PURE__ */ jsx104(HelpHomeStyleContext.Provider, { value: true, children });
}
var P2 = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, className: "rha-ic" };
var SearchIcon = () => /* @__PURE__ */ jsxs82("svg", { ...P2, children: [
  /* @__PURE__ */ jsx104("circle", { cx: "11", cy: "11", r: "7" }),
  /* @__PURE__ */ jsx104("path", { d: "M20 20l-3.5-3.5" })
] });
var CheckIcon3 = () => /* @__PURE__ */ jsx104("svg", { ...P2, children: /* @__PURE__ */ jsx104("path", { d: "M5 13l4 4L19 7" }) });

// src/components/help-search/HelpSearch.tsx
import { jsx as jsx105, jsxs as jsxs83 } from "react/jsx-runtime";
function setRef(ref, value) {
  if (typeof ref === "function") ref(value);
  else if (ref && typeof ref === "object") ref.current = value;
}
function HelpSearch({
  search,
  onPick,
  topicTitle,
  onZeroResults,
  suggestions,
  layout = "popup",
  onQueryChange,
  copy: copyIn,
  className,
  inputRef
}) {
  const copy = resolveHelpCopy(HELP_SEARCH_DEFAULT_COPY, copyIn);
  const id = React65.useId();
  const listId = `${id}-list`;
  const inline = layout === "inline";
  const [query, setQuery] = React65.useState("");
  const [open, setOpen] = React65.useState(false);
  const [inlineClosed, setInlineClosed] = React65.useState(false);
  const [active, setActive] = React65.useState(-1);
  const rootRef = React65.useRef(null);
  const boxRef = React65.useRef(null);
  const reported = React65.useRef(/* @__PURE__ */ new Set());
  const found = React65.useMemo(() => {
    if (!helpSearchCanRun(query)) return { hits: [], reason: "too-short" };
    if (typeof search !== "function") {
      console.error("[rello-ui.help-search] no search function; nothing can be searched");
      return { hits: [], reason: "unavailable" };
    }
    try {
      const raw = search(query.trim());
      return { hits: readHelpHits(raw), reason: helpSearchReason(raw) };
    } catch (err) {
      console.error("[rello-ui.help-search] search threw", { query, err });
      return { hits: [], reason: "unavailable" };
    }
  }, [search, query]);
  const canRun = helpSearchCanRun(query);
  const hits = found.hits;
  const showing = canRun && (inline ? !inlineClosed : open);
  const expanded = showing && hits.length > 0;
  const activeId = expanded && active >= 0 && active < hits.length ? `${id}-opt-${active}` : void 0;
  const change = (q) => {
    setQuery(q);
    setActive(-1);
    setOpen(true);
    setInlineClosed(false);
    try {
      onQueryChange?.(q);
    } catch (err) {
      console.error("[rello-ui.help-search] onQueryChange threw", { err });
    }
  };
  const reportMiss = () => {
    if (typeof onZeroResults !== "function") return;
    if (!(canRun && found.reason === "no-match")) return;
    const key = helpSearchQueryKey(query);
    if (key === "" || reported.current.has(key)) return;
    reported.current.add(key);
    try {
      onZeroResults(key, { clientEventId: mintHelpClientEventId() });
    } catch (err) {
      console.error("[rello-ui.help-search] onZeroResults threw", { query: key, err });
    }
  };
  const pick = (hit) => {
    setOpen(false);
    setActive(-1);
    try {
      onPick(hit.slug);
    } catch (err) {
      console.error("[rello-ui.help-search] onPick threw", { slug: hit.slug, err });
    }
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!canRun || hits.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setInlineClosed(false);
      const n = hits.length;
      setActive((a) => e.key === "ArrowDown" ? (a + 1 + n) % n : a <= 0 ? n - 1 : a - 1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (expanded && active >= 0 && hits[active]) {
        pick(hits[active]);
        return;
      }
      reportMiss();
      return;
    }
    if (e.key === "Escape") {
      if (showing) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        setInlineClosed(true);
        setActive(-1);
      } else if (query !== "") {
        e.preventDefault();
        e.stopPropagation();
        change("");
        setOpen(false);
      }
    }
  };
  const onBlur = (e) => {
    reportMiss();
    const next = e.relatedTarget;
    if (!next || !rootRef.current?.contains(next)) {
      setOpen(false);
      setActive(-1);
    }
  };
  const live = !canRun ? "" : found.reason === "unavailable" ? copy.unavailable : hits.length > 0 ? copy.resultsCount(hits.length) : copy.zeroResults(query.trim());
  const list = /* @__PURE__ */ jsxs83("div", { className: cn("rhs-results", inline ? "rhs-results--inline" : "rhs-results--popup"), hidden: !showing, children: [
    inline && hits.length > 0 ? /* @__PURE__ */ jsx105("p", { className: "rhs-results-h", id: `${id}-h`, children: copy.resultsHeading }) : null,
    /* @__PURE__ */ jsx105("ul", { id: listId, role: "listbox", "aria-label": copy.resultsHeading, className: "rhs-list", hidden: !expanded, children: hits.map((h, i) => {
      const topic = (() => {
        try {
          const t = topicTitle(h.topic);
          return typeof t === "string" && t.trim() !== "" ? t : null;
        } catch (err) {
          console.error("[rello-ui.help-search] topicTitle threw", { topic: h.topic, err });
          return null;
        }
      })();
      return /* @__PURE__ */ jsxs83(
        "li",
        {
          id: `${id}-opt-${i}`,
          role: "option",
          "aria-selected": i === active,
          className: "rhs-opt",
          "data-active": i === active ? "" : void 0,
          onMouseDown: (e) => e.preventDefault(),
          onClick: () => pick(h),
          children: [
            /* @__PURE__ */ jsxs83("span", { className: "rhs-opt-text", children: [
              /* @__PURE__ */ jsx105("span", { className: "rhs-opt-title", children: helpHighlight(h.title, h.matchedTerms).map((piece, k) => piece.mark ? /* @__PURE__ */ jsx105("mark", { children: piece.text }, k) : /* @__PURE__ */ jsx105(React65.Fragment, { children: piece.text }, k)) }),
              topic ? /* @__PURE__ */ jsx105("span", { className: "rhs-opt-topic", children: topic }) : null
            ] }),
            inline ? /* @__PURE__ */ jsx105(ChevronRight, {}) : null
          ]
        },
        h.slug
      );
    }) }),
    showing && hits.length === 0 ? /* @__PURE__ */ jsx105("p", { className: "rhs-zero", "data-reason": found.reason, children: found.reason === "unavailable" ? copy.unavailable : copy.zeroResults(query.trim()) }) : null
  ] });
  const chips = (Array.isArray(suggestions) ? suggestions : []).filter((s) => typeof s === "string" && s.trim() !== "");
  return /* @__PURE__ */ jsxs83("div", { ref: rootRef, className: cn("rha-root rhs", inline ? "rhs--inline" : "rhs--popup", className), children: [
    /* @__PURE__ */ jsx105(HelpStyles, {}),
    /* @__PURE__ */ jsx105(HelpHomeStyles, {}),
    /* @__PURE__ */ jsxs83("div", { className: "rhs-box", children: [
      /* @__PURE__ */ jsx105("label", { className: "rha-sr", htmlFor: `${id}-q`, children: copy.label }),
      /* @__PURE__ */ jsx105(SearchIcon, {}),
      /* @__PURE__ */ jsx105(
        "input",
        {
          ref: (el) => {
            boxRef.current = el;
            setRef(inputRef, el);
          },
          id: `${id}-q`,
          type: "search",
          role: "combobox",
          "aria-expanded": expanded,
          "aria-controls": listId,
          "aria-autocomplete": "list",
          "aria-activedescendant": activeId,
          autoComplete: "off",
          spellCheck: false,
          placeholder: copy.placeholder,
          value: query,
          onChange: (e) => change(e.target.value),
          onKeyDown,
          onFocus: () => setOpen(true),
          onBlur
        }
      ),
      list
    ] }),
    chips.length > 0 ? /* @__PURE__ */ jsxs83("div", { className: "rhs-try", children: [
      /* @__PURE__ */ jsx105("span", { children: copy.tryLabel }),
      chips.map((s) => /* @__PURE__ */ jsx105(
        "button",
        {
          type: "button",
          className: "rhs-chip",
          onClick: () => {
            change(s);
            boxRef.current?.focus();
          },
          children: s
        },
        s
      ))
    ] }) : null,
    /* @__PURE__ */ jsx105("p", { className: "rha-sr", role: "status", "aria-live": "polite", children: live })
  ] });
}
HelpSearch.displayName = "HelpSearch";

// src/components/help-center-home/HelpCenterHome.tsx
import * as React66 from "react";
import { Fragment as Fragment27, jsx as jsx106, jsxs as jsxs84 } from "react/jsx-runtime";
var isArticle2 = (a) => !!a && typeof a === "object" && typeof a.slug === "string" && typeof a.title === "string";
function HelpCenterHome(props) {
  const {
    bundle,
    search,
    startHere,
    popular,
    articleHref,
    onMessageUs,
    footer,
    onOpenArticle,
    onZeroResults,
    suggestions,
    topicHref,
    now,
    copy: copyIn,
    searchCopy,
    className
  } = props;
  const copy = resolveHelpCopy(HELP_CENTER_HOME_DEFAULT_COPY, copyIn);
  const uid = React66.useId();
  const [openTopics, setOpenTopics] = React66.useState(() => /* @__PURE__ */ new Set());
  const names = bundle && typeof bundle === "object" && bundle.names && typeof bundle.names === "object" ? bundle.names : null;
  const articles = React66.useMemo(() => Array.isArray(bundle?.articles) ? bundle.articles.filter(isArticle2) : [], [bundle]);
  const bySlug = React66.useMemo(() => new Map(articles.map((a) => [a.slug, a])), [articles]);
  const topics = React66.useMemo(
    () => (Array.isArray(bundle?.topics) ? bundle.topics : []).filter((t) => !!t && typeof t.key === "string" && typeof t.title === "string").sort((a, b) => (Number.isFinite(a.order) ? a.order : 0) - (Number.isFinite(b.order) ? b.order : 0)),
    [bundle]
  );
  const topicTitle = React66.useCallback((key) => topics.find((t) => t.key === key)?.title ?? null, [topics]);
  const href = (slug) => {
    try {
      return safeHelpHref(articleHref(slug));
    } catch (err) {
      console.error("[rello-ui.help-center-home] articleHref threw", { slug, err });
      return null;
    }
  };
  const open = (slug) => {
    if (typeof onOpenArticle === "function") {
      onOpenArticle(slug);
      return;
    }
    const to = href(slug);
    if (to && typeof window !== "undefined") window.location.assign(to);
    else console.error("[rello-ui.help-center-home] no link for a chosen search result", { slug });
  };
  const messageUs = () => {
    try {
      onMessageUs();
    } catch (err) {
      console.error("[rello-ui.help-center-home] onMessageUs threw", { err });
    }
  };
  const steps = startHere && Array.isArray(startHere.steps) ? startHere.steps.filter((s) => !!s && typeof s.label === "string" && s.label.trim() !== "") : [];
  const doneCount = steps.filter((s) => s.done === true).length;
  const guideHref = startHere && typeof startHere.guideSlug === "string" && startHere.guideSlug !== "" ? href(startHere.guideSlug) : null;
  const startCard = startHere && steps.length > 0 ? /* @__PURE__ */ jsxs84("section", { className: "rhh-card", "aria-labelledby": `${uid}-start`, children: [
    /* @__PURE__ */ jsxs84("div", { className: "rhh-sh", children: [
      /* @__PURE__ */ jsx106("h2", { id: `${uid}-start`, children: copy.startHereTitle }),
      typeof startHere.planName === "string" && startHere.planName.trim() !== "" ? /* @__PURE__ */ jsx106("span", { className: "rhh-pill", children: copy.yourPlan(startHere.planName) }) : null
    ] }),
    /* @__PURE__ */ jsxs84("p", { className: "rhh-intro", children: [
      copy.startHereIntro,
      " ",
      copy.stepsDone(doneCount, steps.length)
    ] }),
    /* @__PURE__ */ jsx106("div", { className: "rhh-bar", role: "progressbar", "aria-label": copy.startHereTitle, "aria-valuemin": 0, "aria-valuemax": steps.length, "aria-valuenow": doneCount, "aria-valuetext": copy.stepsDone(doneCount, steps.length), children: /* @__PURE__ */ jsx106("i", { style: { width: `${steps.length ? Math.round(doneCount / steps.length * 100) : 0}%` } }) }),
    /* @__PURE__ */ jsx106("ol", { className: "rhh-steps", children: steps.map((s, i) => {
      const to = typeof s.articleSlug === "string" && s.articleSlug !== "" ? href(s.articleSlug) : null;
      const inner = /* @__PURE__ */ jsxs84(Fragment27, { children: [
        /* @__PURE__ */ jsx106("span", { className: "rhh-dot", "aria-hidden": "true", children: s.done === true ? /* @__PURE__ */ jsx106(CheckIcon3, {}) : i + 1 }),
        /* @__PURE__ */ jsxs84("span", { children: [
          s.label,
          s.done === true ? /* @__PURE__ */ jsxs84("span", { className: "rha-sr", children: [
            " ",
            copy.stepDone
          ] }) : null
        ] })
      ] });
      return /* @__PURE__ */ jsx106("li", { className: "rhh-step", "data-done": s.done === true ? "" : void 0, children: to ? /* @__PURE__ */ jsx106("a", { href: to, children: inner }) : /* @__PURE__ */ jsx106("span", { children: inner }) }, `${i}-${s.label}`);
    }) }),
    guideHref ? /* @__PURE__ */ jsxs84("a", { className: "rhh-guide", href: guideHref, children: [
      copy.readFullGuide,
      /* @__PURE__ */ jsx106(ChevronRight, {})
    ] }) : null
  ] }) : null;
  const popularList = helpPopularArticles(popular, articles, 5);
  const popularCard = popularList && popularList.length > 0 ? /* @__PURE__ */ jsxs84("section", { className: "rhh-card", "aria-labelledby": `${uid}-pop`, children: [
    /* @__PURE__ */ jsx106("h2", { id: `${uid}-pop`, children: copy.popularTitle }),
    /* @__PURE__ */ jsx106("ul", { className: "rhh-links", children: popularList.map((a) => {
      const to = href(a.slug);
      return to ? /* @__PURE__ */ jsx106("li", { children: /* @__PURE__ */ jsxs84("a", { href: to, children: [
        a.title,
        /* @__PURE__ */ jsx106(ChevronRight, {})
      ] }) }, a.slug) : null;
    }) })
  ] }) : null;
  const topicCards = topics.map((t) => {
    const inTopic = articles.filter((a) => a.topic === t.key);
    const featured = (Array.isArray(t.featured) ? t.featured : []).map((s) => bySlug.get(s)).filter((a) => !!a && a.topic === t.key);
    const shortList = (featured.length > 0 ? featured : inTopic).slice(0, 3);
    const expanded = openTopics.has(t.key);
    const shown = expanded ? [...shortList, ...inTopic.filter((a) => !shortList.includes(a))] : shortList;
    if (shown.length === 0) return null;
    let topicLink = null;
    if (typeof topicHref === "function") {
      try {
        topicLink = safeHelpHref(topicHref(t.key));
      } catch (err) {
        console.error("[rello-ui.help-center-home] topicHref threw", { topic: t.key, err });
      }
    }
    const listId = `${uid}-t-${t.key}`;
    return /* @__PURE__ */ jsxs84("section", { className: "rhh-card rhh-topic", "aria-labelledby": `${listId}-h`, children: [
      /* @__PURE__ */ jsx106("h3", { id: `${listId}-h`, children: t.title }),
      typeof t.blurb === "string" && t.blurb.trim() !== "" ? /* @__PURE__ */ jsx106("p", { children: t.blurb }) : null,
      /* @__PURE__ */ jsx106("ul", { className: "rhh-links", id: listId, children: shown.map((a) => {
        const to = href(a.slug);
        return to ? /* @__PURE__ */ jsx106("li", { children: /* @__PURE__ */ jsx106("a", { href: to, children: a.title }) }, a.slug) : null;
      }) }),
      topicLink ? /* @__PURE__ */ jsxs84("a", { className: "rhh-all", href: topicLink, children: [
        copy.allArticles,
        /* @__PURE__ */ jsx106(ChevronRight, {})
      ] }) : inTopic.length > shortList.length ? /* @__PURE__ */ jsxs84(
        "button",
        {
          type: "button",
          className: "rhh-all",
          "aria-expanded": expanded,
          "aria-controls": listId,
          onClick: () => setOpenTopics((prev) => {
            const next = new Set(prev);
            if (next.has(t.key)) next.delete(t.key);
            else next.add(t.key);
            return next;
          }),
          children: [
            expanded ? copy.fewerArticles : copy.allArticles,
            /* @__PURE__ */ jsx106(ChevronRight, {})
          ]
        }
      ) : null
    ] }, t.key);
  });
  const anyTopic = topicCards.some((c) => c !== null);
  const recent = helpRecentArticles(articles, 5);
  const words = (Array.isArray(bundle?.glossary) ? bundle.glossary : []).filter((g) => !!g && typeof g.term === "string" && typeof g.meaning === "string").slice(0, 4);
  const supportName = names && typeof names.supportName === "string" && names.supportName.trim() !== "" ? names.supportName : null;
  const supportEmail = helpSupportEmail(names?.supportEmail);
  React66.useEffect(() => {
    if (!supportEmail) console.error("[rello-ui.help-center-home] the bundle's names.supportEmail is not an address; it is left out", { supportEmail: names?.supportEmail });
  }, [supportEmail, names?.supportEmail]);
  const sha7 = helpSha7(footer?.commit);
  let nowMs = Date.now();
  try {
    if (typeof now === "function") nowMs = now();
  } catch (err) {
    console.error("[rello-ui.help-center-home] now threw", { err });
  }
  const minutes = helpAgeMinutes(footer?.builtAt, nowMs);
  const footerLine = sha7 ? copy.footer(sha7, minutes === null ? null : copy.age(minutes)) : null;
  const appName = names && typeof names.app === "string" && names.app.trim() !== "" ? names.app : null;
  return /* @__PURE__ */ jsxs84("div", { className: cn("rha-root rhh", className), children: [
    /* @__PURE__ */ jsx106(HelpStyles, {}),
    /* @__PURE__ */ jsx106(HelpHomeStyles, {}),
    /* @__PURE__ */ jsx106(HelpStyleScope, { children: /* @__PURE__ */ jsxs84(HelpHomeStyleScope, { children: [
      /* @__PURE__ */ jsxs84("header", { className: "rhh-hero", children: [
        /* @__PURE__ */ jsx106("h1", { children: copy.title }),
        appName ? /* @__PURE__ */ jsx106("p", { children: copy.subtitle(appName) }) : null,
        /* @__PURE__ */ jsx106(HelpSearch, { search, onPick: open, topicTitle, onZeroResults, suggestions, copy: searchCopy })
      ] }),
      startCard || popularCard ? /* @__PURE__ */ jsxs84("div", { className: cn("rhh-row", startCard && popularCard ? "rhh-row--wide" : ""), children: [
        startCard,
        popularCard
      ] }) : null,
      anyTopic ? /* @__PURE__ */ jsxs84("section", { "aria-labelledby": `${uid}-topics`, children: [
        /* @__PURE__ */ jsx106("h2", { className: "rhh-h2", id: `${uid}-topics`, children: copy.topicsTitle }),
        /* @__PURE__ */ jsx106("div", { className: "rhh-topics", children: topicCards })
      ] }) : null,
      recent.length > 0 || words.length > 0 ? /* @__PURE__ */ jsxs84("div", { className: "rhh-row", children: [
        recent.length > 0 ? /* @__PURE__ */ jsxs84("section", { className: "rhh-card", "aria-labelledby": `${uid}-recent`, children: [
          /* @__PURE__ */ jsx106("h2", { id: `${uid}-recent`, children: copy.recentTitle }),
          /* @__PURE__ */ jsx106("ul", { className: "rhh-links", children: recent.map((a) => {
            const to = href(a.slug);
            const date = formatHelpShortDate(a.updatedAt);
            return to ? /* @__PURE__ */ jsx106("li", { children: /* @__PURE__ */ jsxs84("a", { href: to, children: [
              /* @__PURE__ */ jsx106("span", { children: a.title }),
              date ? /* @__PURE__ */ jsx106("small", { children: copy.updated(date) }) : null
            ] }) }, a.slug) : null;
          }) })
        ] }) : null,
        words.length > 0 ? /* @__PURE__ */ jsxs84("section", { className: "rhh-card", "aria-labelledby": `${uid}-words`, children: [
          /* @__PURE__ */ jsx106("h2", { id: `${uid}-words`, children: copy.wordsTitle }),
          /* @__PURE__ */ jsx106("dl", { className: "rhh-words", children: words.map((g) => /* @__PURE__ */ jsxs84(React66.Fragment, { children: [
            /* @__PURE__ */ jsx106("dt", { children: g.term }),
            /* @__PURE__ */ jsx106("dd", { children: g.meaning })
          ] }, g.term)) })
        ] }) : null
      ] }) : null,
      /* @__PURE__ */ jsxs84("section", { className: "rhh-stuck", "aria-labelledby": `${uid}-stuck`, children: [
        /* @__PURE__ */ jsxs84("div", { children: [
          /* @__PURE__ */ jsx106("h2", { id: `${uid}-stuck`, children: copy.stuckTitle }),
          /* @__PURE__ */ jsxs84("p", { children: [
            supportName ? copy.stuckText(supportName) : null,
            supportEmail ? /* @__PURE__ */ jsxs84(Fragment27, { children: [
              supportName ? " " : null,
              copy.writeTo,
              " ",
              /* @__PURE__ */ jsx106("a", { href: `mailto:${supportEmail}`, children: supportEmail }),
              "."
            ] }) : null
          ] })
        ] }),
        /* @__PURE__ */ jsx106("button", { type: "button", className: "rha-btn rha-btn--primary", onClick: messageUs, children: copy.messageUs })
      ] }),
      footerLine ? /* @__PURE__ */ jsxs84("p", { className: "rhh-foot", "data-stale": footer?.stale === true ? "" : void 0, children: [
        footerLine,
        footer?.stale === true ? ` ${copy.footerStale}` : null
      ] }) : null
    ] }) })
  ] });
}
HelpCenterHome.displayName = "HelpCenterHome";

// src/components/help-tab/HelpTab.tsx
import * as React67 from "react";
import { jsx as jsx107, jsxs as jsxs85 } from "react/jsx-runtime";
var isArticle3 = (a) => !!a && typeof a === "object" && typeof a.slug === "string" && typeof a.title === "string";
function HelpTab(props) {
  const {
    api,
    articles,
    allArticles,
    images,
    glossary,
    plans,
    userPlanKeys,
    seePlansHref,
    search,
    fullPageHref,
    centerHref,
    topics,
    onArticleOpen,
    onHandoff,
    openSlug,
    onOpenSlugChange,
    onGoTo,
    onZeroResults,
    copy: copyIn,
    searchCopy,
    articleCopy,
    quickAnswerCopy,
    planBadgeCopy,
    stepCopy,
    videoCopy,
    glossaryCopy,
    className
  } = props;
  const copy = resolveHelpCopy(HELP_TAB_DEFAULT_COPY, copyIn);
  const uid = React67.useId();
  const controlled = openSlug !== void 0;
  const [ownSlug, setOwnSlug] = React67.useState(null);
  const [searching, setSearching] = React67.useState(false);
  const rootRef = React67.useRef(null);
  const searchRef = React67.useRef(null);
  const pressed = React67.useRef(null);
  const openedFrom = React67.useRef(null);
  const settledView = React67.useRef(void 0);
  const warned = React67.useRef(/* @__PURE__ */ new Set());
  const pageList = React67.useMemo(() => Array.isArray(articles) ? articles.filter(isArticle3) : [], [articles]);
  const all = React67.useMemo(() => {
    const m = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(allArticles) ? allArticles : []) if (isArticle3(a)) m.set(a.slug, a);
    for (const a of pageList) if (!m.has(a.slug)) m.set(a.slug, a);
    return m;
  }, [allArticles, pageList]);
  const topicTitle = React67.useCallback(
    (key) => Array.isArray(topics) ? topics.find((t) => t && t.key === key)?.title ?? null : null,
    [topics]
  );
  const wanted = controlled ? typeof openSlug === "string" && openSlug !== "" ? openSlug : null : ownSlug;
  const shown = wanted ? all.get(wanted) ?? null : null;
  React67.useEffect(() => {
    if (wanted && !shown && !warned.current.has(wanted)) {
      warned.current.add(wanted);
      console.warn("[rello-ui.help-tab] no article has this slug; showing the list", { slug: wanted });
    }
  }, [wanted, shown]);
  const setOpen = (slug) => {
    if (controlled) {
      if (typeof onOpenSlugChange !== "function") {
        console.warn("[rello-ui.help-tab] openSlug is set but onOpenSlugChange is missing; nothing changes", { slug });
        return;
      }
      try {
        onOpenSlugChange(slug);
      } catch (err) {
        console.error("[rello-ui.help-tab] onOpenSlugChange threw", { slug, err });
      }
      return;
    }
    setOwnSlug(slug);
  };
  const open = (slug, from) => {
    pressed.current = { view: slug };
    openedFrom.current = { slug, from };
    setSearching(false);
    setOpen(slug);
    try {
      onArticleOpen?.(slug);
    } catch (err) {
      console.error("[rello-ui.help-tab] onArticleOpen threw", { slug, err });
    }
  };
  const back = () => {
    pressed.current = { view: null };
    setOpen(null);
  };
  const handoff = (a) => {
    try {
      onHandoff({ slug: a.slug, title: a.title });
    } catch (err) {
      console.error("[rello-ui.help-tab] onHandoff threw", { slug: a.slug, err });
    }
    try {
      api.openComposer(copy.handoff(a.title));
    } catch (err) {
      console.error("[rello-ui.help-tab] openComposer threw", { slug: a.slug, err });
    }
  };
  const messageUs = () => {
    try {
      api.openComposer();
    } catch (err) {
      console.error("[rello-ui.help-tab] openComposer threw", { err });
    }
  };
  const view = shown ? shown.slug : null;
  React67.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const before = settledView.current;
    settledView.current = view;
    if (before === void 0 ? view === null : before === view) return;
    const ours = pressed.current !== null && pressed.current.view === view;
    pressed.current = null;
    const from = view === null && openedFrom.current && openedFrom.current.slug === before ? openedFrom.current.from : null;
    if (view !== null) {
      if (!openedFrom.current || openedFrom.current.slug !== view) openedFrom.current = null;
    } else {
      openedFrom.current = null;
    }
    if (typeof document === "undefined") return;
    const at = document.activeElement;
    const lost = !at || at === document.body || !at.isConnected;
    if (!ours && !lost && !root.contains(at)) return;
    if (view !== null) {
      root.querySelector(".rha-title")?.focus();
      return;
    }
    const item = from !== "search" && typeof before === "string" ? root.querySelector(`[data-help-tab-slug="${before.replace(/["\\]/g, "\\$&")}"]`) : null;
    if (item) item.focus();
    else searchRef.current?.focus();
  });
  const fullPage = (slug) => {
    try {
      return fullPageHref(slug);
    } catch (err) {
      console.error("[rello-ui.help-tab] fullPageHref threw", { slug, err });
      return "";
    }
  };
  if (shown) {
    return /* @__PURE__ */ jsx107("div", { ref: rootRef, className: cn("rht-open", className), "data-help-tab": "article", children: /* @__PURE__ */ jsx107(
      HelpArticle,
      {
        article: shown,
        images,
        glossary,
        plans,
        userPlanKeys,
        seePlansHref,
        articleHref: fullPage,
        onFeedback: () => void 0,
        onMessageUs: () => handoff(shown),
        variant: "panel",
        onBack: back,
        onGoTo,
        copy: articleCopy,
        quickAnswerCopy,
        planBadgeCopy,
        stepCopy,
        videoCopy,
        glossaryCopy
      }
    ) });
  }
  const browse = safeHelpHref(centerHref);
  return /* @__PURE__ */ jsxs85("div", { ref: rootRef, className: cn("rha-root rht", className), "data-help-tab": "list", children: [
    /* @__PURE__ */ jsx107(HelpStyles, {}),
    /* @__PURE__ */ jsx107(HelpHomeStyles, {}),
    !searching && pageList.length > 0 ? /* @__PURE__ */ jsxs85("section", { "aria-labelledby": `${uid}-h`, children: [
      /* @__PURE__ */ jsx107("h3", { className: "rht-h", id: `${uid}-h`, children: copy.listHeading }),
      /* @__PURE__ */ jsx107("ul", { className: "rht-list", children: pageList.map((a) => {
        const topic = topicTitle(a.topic);
        return /* @__PURE__ */ jsx107("li", { children: /* @__PURE__ */ jsxs85("button", { type: "button", className: "rht-item", "data-help-tab-slug": a.slug, onClick: () => open(a.slug, "item"), children: [
          /* @__PURE__ */ jsxs85("span", { children: [
            /* @__PURE__ */ jsx107("b", { children: a.title }),
            topic ? /* @__PURE__ */ jsx107("small", { children: topic }) : null
          ] }),
          /* @__PURE__ */ jsx107(ChevronRight, {})
        ] }) }, a.slug);
      }) })
    ] }) : null,
    /* @__PURE__ */ jsx107(
      HelpSearch,
      {
        search,
        onPick: (slug) => open(slug, "search"),
        topicTitle,
        onZeroResults,
        layout: "inline",
        onQueryChange: (q) => setSearching(q.trim() !== ""),
        inputRef: searchRef,
        copy: { label: copy.searchLabel, placeholder: copy.searchPlaceholder, ...searchCopy }
      }
    ),
    browse ? /* @__PURE__ */ jsxs85("a", { className: "rht-browse", href: browse, target: "_blank", rel: "noopener", children: [
      copy.browse,
      /* @__PURE__ */ jsx107(ExternalIcon, {}),
      /* @__PURE__ */ jsxs85("span", { className: "rha-sr", children: [
        " ",
        copy.opensInNewTab
      ] })
    ] }) : null,
    /* @__PURE__ */ jsx107("div", { className: "rht-msg", children: /* @__PURE__ */ jsx107("button", { type: "button", className: "rha-btn", onClick: messageUs, children: copy.messageUs }) })
  ] });
}
HelpTab.displayName = "HelpTab";

// src/components/way-there/WayThere.tsx
import * as React68 from "react";
import { createPortal as createPortal4 } from "react-dom";
import { jsx as jsx108, jsxs as jsxs86 } from "react/jsx-runtime";
var OWN = "data-way-there-own";
var MARK2 = "way-there";
var TAG = "[rello-ui.way-there]";
var REDUCED_QUERY2 = "(prefers-reduced-motion: reduce)";
var WAY_THERE_CSS = `${WAY_THERE_OVERLAY_CSS}
${WAY_THERE_CUE_CSS}
.sg-where.wt-cue{position:fixed;left:50%;transform:translateX(-50%);z-index:calc(var(--z-overlay, 40) + 3);width:auto;max-width:calc(100vw - 32px);margin:0;padding:0 18px;background:var(--card-background, #FFFFFF);box-shadow:var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1))}
.sg-where.wt-cue[data-dir="up"]{top:calc(env(safe-area-inset-top, 0px) + 12px)}
.sg-where.wt-cue[data-dir="down"]{bottom:calc(env(safe-area-inset-bottom, 0px) + 12px)}
.sg-where.wt-cue:focus-visible{outline:2px solid var(--brand-primary, #3B5998);outline-offset:2px}
.sg-note.wt-closable{min-height:44px;padding-right:48px}
.sg-note .wt-close{position:absolute;top:0;right:0;display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:10px;background:transparent;color:var(--brand-primary-foreground, #FFFFFF);cursor:pointer;pointer-events:auto}
.sg-note .wt-close:focus-visible{outline:2px solid var(--brand-primary-foreground, #FFFFFF);outline-offset:-6px}
.sg-note .wt-close svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.sg-ring[data-pulse="settle"]{animation:way-there-settle 1.4s ease-in-out 3}
@keyframes way-there-settle{0%,100%{box-shadow:0 0 0 4px var(--brand-primary-light, rgba(59, 89, 152, 0.15))}50%{box-shadow:0 0 0 12px var(--brand-primary-light, rgba(59, 89, 152, 0.15))}}
@media (prefers-reduced-motion: reduce){.sg-ring[data-pulse]{animation:none}}`;
var EMPTY = { box: null, dir: null, bandTop: 0, bandBottom: 0, vw: 0, vh: 0 };
var r2 = (n) => Math.round(n * 2) / 2;
function same(a, b) {
  const bx = (x, y) => x === null || y === null ? x === y : r2(x.top) === r2(y.top) && r2(x.left) === r2(y.left) && r2(x.width) === r2(y.width) && r2(x.height) === r2(y.height);
  return a.dir === b.dir && a.vw === b.vw && a.vh === b.vh && r2(a.bandTop) === r2(b.bandTop) && r2(a.bandBottom) === r2(b.bandBottom) && bx(a.box, b.box);
}
function readReduced() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia(REDUCED_QUERY2).matches;
  } catch (err) {
    console.error(`${TAG} matchMedia failed`, { err });
    return false;
  }
}
function useReducedMotion() {
  const [reduced, setReduced] = React68.useState(readReduced);
  React68.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return void 0;
    let mql;
    try {
      mql = window.matchMedia(REDUCED_QUERY2);
    } catch (err) {
      console.error(`${TAG} matchMedia failed`, { err });
      return void 0;
    }
    const on = () => setReduced(mql.matches);
    on();
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", on);
      return () => mql.removeEventListener("change", on);
    }
    mql.addListener?.(on);
    return () => mql.removeListener?.(on);
  }, []);
  return reduced;
}
function isOwnRecord2(r) {
  const node = r.target instanceof Element ? r.target : r.target.parentElement;
  return !!node && !!node.closest(`[${OWN}]`);
}
function WayThere({ guide, title, tip, onDismiss, onMissing, findForMs = 4e3, copy: copyIn }) {
  const copy = resolveHelpCopy(WAY_THERE_DEFAULT_COPY, copyIn);
  const key = typeof guide === "string" && guide.trim() !== "" ? guide : null;
  const reduced = useReducedMotion();
  const [mounted, setMounted] = React68.useState(false);
  const [view, setView] = React68.useState(EMPTY);
  const noteRef = React68.useRef(null);
  const targetRef = React68.useRef(null);
  const scrolledFor = React68.useRef(null);
  const frame = React68.useRef(null);
  const alive = React68.useRef(false);
  const latest = React68.useRef({ key, reduced, onDismiss, onMissing });
  latest.current = { key, reduced, onDismiss, onMissing };
  const scrollTo = React68.useCallback((el) => {
    if (typeof el.scrollIntoView !== "function") return;
    try {
      el.scrollIntoView({ block: "center", behavior: latest.current.reduced ? "auto" : "smooth" });
    } catch (err) {
      console.error(`${TAG} scrollIntoView failed`, { guide: latest.current.key, err });
    }
  }, []);
  const measure = React68.useCallback(() => {
    if (!alive.current) return;
    const k = latest.current.key;
    const el = k ? findGuideEl(k, `[${OWN}]`, TAG) : null;
    targetRef.current = el;
    if (!el) {
      setView((prev) => same(prev, EMPTY) ? prev : EMPTY);
      return;
    }
    const band = visibleBand(el, null);
    const next = {
      box: boxOf(el),
      dir: directionFor(el, band),
      bandTop: band.top,
      bandBottom: band.bottom,
      vw: window.innerWidth || 0,
      vh: window.innerHeight || 0
    };
    setView((prev) => same(prev, next) ? prev : next);
    if (scrolledFor.current !== k) {
      scrolledFor.current = k;
      const noteH = noteRef.current?.offsetHeight ?? 0;
      el.style.setProperty("scroll-margin-top", px(Math.max(noteH, 96) + NOTE_GAP * 2));
      scrollTo(el);
    }
  }, [scrollTo]);
  const schedule = React68.useRef(() => void 0);
  schedule.current = () => {
    if (!alive.current || frame.current) return;
    const run = () => {
      frame.current = null;
      measure();
    };
    if (typeof window.requestAnimationFrame === "function") frame.current = { id: window.requestAnimationFrame(run), raf: true };
    else frame.current = { id: window.setTimeout(run, 16), raf: false };
  };
  const dismiss = React68.useCallback(() => {
    try {
      latest.current.onDismiss?.();
    } catch (err) {
      console.error(`${TAG} onDismiss threw`, { guide: latest.current.key, err });
    }
  }, []);
  React68.useEffect(() => setMounted(true), []);
  React68.useEffect(() => {
    if (!mounted || !key) return void 0;
    alive.current = true;
    scrolledFor.current = null;
    const onChange = () => schedule.current();
    let observer = null;
    if (typeof MutationObserver === "function") {
      observer = new MutationObserver((records) => {
        if (records.every(isOwnRecord2)) return;
        onChange();
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-guide", "hidden", "class", "style", "open", "aria-expanded", "aria-hidden"]
      });
    }
    window.addEventListener("scroll", onChange, { passive: true });
    document.addEventListener("scroll", onChange, { passive: true, capture: true });
    window.addEventListener("resize", onChange);
    const onKey = (e) => {
      if (e.key !== "Escape" || !latest.current.key) return;
      dismiss();
    };
    document.addEventListener("keydown", onKey);
    const missingTimer = window.setTimeout(() => {
      if (!alive.current || targetRef.current) return;
      console.warn(`${TAG} no [data-guide] on the page for this key; nothing is shown`, { guide: key });
      try {
        latest.current.onMissing?.(key);
      } catch (err) {
        console.error(`${TAG} onMissing threw`, { guide: key, err });
      }
    }, Math.max(0, Number.isFinite(findForMs) ? findForMs : 4e3));
    onChange();
    return () => {
      alive.current = false;
      observer?.disconnect();
      window.removeEventListener("scroll", onChange);
      document.removeEventListener("scroll", onChange, { capture: true });
      window.removeEventListener("resize", onChange);
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(missingTimer);
      const f = frame.current;
      if (f) {
        if (f.raf) window.cancelAnimationFrame(f.id);
        else window.clearTimeout(f.id);
        frame.current = null;
      }
      const el = targetRef.current;
      if (el) el.style.removeProperty("scroll-margin-top");
      targetRef.current = null;
      setView(EMPTY);
    };
  }, [mounted, key, findForMs]);
  React68.useEffect(() => {
    if (mounted && key) schedule.current();
  });
  if (!mounted || !key || typeof document === "undefined") return null;
  const parts = [];
  if (view.box) {
    const ring = ringAround(view.box);
    const phone = view.vw > 0 && view.vw <= 640;
    const noteH = noteRef.current?.offsetHeight || 96;
    const place = placeNote(ring, noteH, view.bandTop, view.bandBottom);
    const width = phone ? Math.max(0, view.vw - 24) : Math.max(220, Math.min(440, view.box.width, view.vw - 16));
    const left = phone ? 12 : Math.max(8, Math.min(view.box.left, view.vw - width - 8));
    parts.push(
      /* @__PURE__ */ jsx108(WayThereFade, { mark: MARK2, vw: view.vw, vh: view.vh, holes: [ring] }, "fade"),
      // Keyed by the guide so a new target starts its pulse again.
      /* @__PURE__ */ jsx108(WayThereRing, { mark: MARK2, ring, pulse: !reduced }, `ring:${key}`),
      /* @__PURE__ */ jsxs86(
        WayThereNote,
        {
          ref: noteRef,
          className: onDismiss ? "wt-closable" : void 0,
          label: copy.noteLabel(title),
          arrow: place.arrow,
          top: place.top,
          left,
          width,
          children: [
            /* @__PURE__ */ jsx108("b", { children: title }),
            tip ? /* @__PURE__ */ jsx108("p", { children: tip }) : null,
            onDismiss ? /* @__PURE__ */ jsx108("button", { type: "button", className: "wt-close", "aria-label": copy.closeLabel, onClick: dismiss, children: /* @__PURE__ */ jsx108(CloseIcon2, {}) }) : null
          ]
        },
        "note"
      )
    );
    if (view.dir) {
      parts.push(
        /* @__PURE__ */ jsx108(
          WayThereCue,
          {
            dir: view.dir,
            className: "wt-cue",
            copy,
            onClick: () => {
              const el = targetRef.current;
              if (el) scrollTo(el);
            }
          },
          "cue"
        )
      );
    }
  }
  return createPortal4(
    /* @__PURE__ */ jsxs86("div", { "data-way-there-root": "", ...{ [OWN]: "" }, children: [
      /* @__PURE__ */ jsx108("style", { children: WAY_THERE_CSS }),
      parts
    ] }),
    document.body
  );
}
WayThere.displayName = "WayThere";
export {
  APP_ICONS,
  APP_ILLUSTRATIONS,
  AccountabilityTrackerIcon,
  ActionsIcon,
  AddressAutocomplete,
  AppCard,
  AppCardIllustration,
  AppGridIcon,
  AppHeader,
  AppHeaderAction,
  AppHeaderDivider,
  AppShell,
  AtlasIcon,
  AudioPlayerCard,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  BehavioralTag,
  BrainIcon,
  BrandColorPicker,
  BroadcastIcon,
  BudgetIcon,
  BuilderTopCard,
  Button,
  ButtonSpinner,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardIllustration,
  CardLoader,
  CardTitle,
  CardTooltip,
  CardTooltipIcon,
  CategorySection,
  CelebrationIcon,
  Checkbox,
  ClosingIcon,
  CompassIcon,
  ConcentricCircles,
  ConversionScore,
  CreditScoreIcon,
  CrossHatch,
  CurrencyInput,
  DASHBOARD_ICONS,
  DASHBOARD_ILLUSTRATIONS,
  DailyExerciseIcon,
  DashboardCardIllustration,
  DashboardShell,
  DateInput,
  DawnIcon,
  DecisionExplanationCard,
  DialButton,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  DiamondGrid,
  DocsIcon,
  DotGrid,
  DownPaymentIcon,
  DragHint,
  DreamHomeIcon,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DrumbeatIcon,
  DtiIcon,
  EmailInput,
  EmptyState,
  ErrorBanner,
  FinishLineIcon,
  FlowIcon,
  FollowupIcon,
  FunnelIcon,
  GlossaryTerm,
  HRAssessmentsIcon,
  HSProgressIcon,
  HarvestHomeIcon,
  HarvestIcon,
  HearthIcon,
  HelpArticle,
  HelpBubble,
  HelpCenterHome,
  HelpSearch,
  HelpTab,
  HelpUnavailable,
  HeroActionCard,
  HomeReadyIcon,
  HomeScoutIcon,
  HomeStretchIcon,
  ImageCropUpload,
  InlineLoading,
  Input,
  InsightCard,
  Label2 as Label,
  LeadCaptureFormsIcon,
  LeadPoolIcon,
  LoadingOverlay,
  LoanVolumeIcon,
  LockedBadge,
  LockedFeatureBanner,
  LockedFeatureDialog,
  MailboxIcon,
  MarketIntelIcon,
  MiniKanban,
  MortgageTermsIcon,
  MultiFeedbackWidget,
  MyPipelineIcon,
  NeighborhoodIcon,
  NewsRow,
  NewsletterStudioIcon,
  OpenHouseHubIcon,
  OpenHouseIcon,
  OrbitalRings,
  OvenIcon,
  PATTERNS,
  PREVIEW_BLOCKED_HINT_MS,
  PageContainer,
  PageLoader,
  Pagination,
  PathfinderIcon,
  PercentInput,
  PhoneInput,
  PipelineThermometer,
  PlanBadge,
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  PreApprovalIcon,
  PreQualIcon,
  PreviewFrame,
  Progress,
  PulseIcon,
  QuickAnswer,
  RadialBurst,
  RateAlertIcon,
  RelloUpsellNudge,
  RoutingIcon,
  SavingsIcon,
  ScreenshotLightbox,
  SegmentedProgress,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelfPacedIcon,
  SessionRetryBanner,
  SetupGuide,
  SetupGuideLayout,
  SetupProgressCard,
  SignalIcon,
  Skeleton,
  SkeletonCircle,
  SkeletonStyles,
  SkeletonText,
  SlidePanel,
  SlidePanelBody,
  SlidePanelClose,
  SlidePanelFooter,
  SlidePanelHeader,
  SocialLinksInput,
  SpendPanel,
  Spinner,
  SplitHandle,
  StatCard,
  StepScreenshot,
  StreakIcon,
  SurveyStepCard,
  Switch,
  TRACK_ICONS,
  TRACK_ILLUSTRATIONS,
  Table,
  TagSelector,
  TeamActivityIcon,
  TeamDawnIcon,
  TeamMemberCard,
  TeamPipelineIcon,
  TeamRoster,
  TendingIcon,
  Textarea,
  TimelineIcon,
  Toast,
  ToastProvider,
  TodaySchedule,
  Tooltip,
  TrackCardIllustration,
  TrialCountdownBanner,
  TrialStartModal,
  TrophyIcon,
  UnderlineTabBar,
  UpgradeMenuItem,
  UrlInput,
  VideoSlot,
  VoiceCorpusInput,
  WasThisHelpful,
  WayThere,
  WeeklyChallengeIcon,
  WelcomeMatIcon,
  WizardShell,
  countWords,
  useToast
};
//# sourceMappingURL=client.js.map