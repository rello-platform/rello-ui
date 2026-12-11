import * as React from 'react';
import * as class_variance_authority_types from 'class-variance-authority/types';
import { VariantProps } from 'class-variance-authority';
import * as react_jsx_runtime from 'react/jsx-runtime';
import * as SelectPrimitive from '@radix-ui/react-select';
import * as LabelPrimitive from '@radix-ui/react-label';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { AppSlug } from '@rello-platform/slugs';
import { HelpVideo, HelpArticle as HelpArticle$1, HelpPlan, HelpImage, HelpGlossaryTerm, HelpBundle, HelpGoTo, HelpSearchHit, HelpStartHere, HelpFooterInfo, HelpTopic, HelpArticleRef } from '@rello-platform/help-content';
import * as reactTooltip from '@radix-ui/react-tooltip';
export { reactTooltip as Tooltip };
import { BillingUsageSummary } from '@rello-platform/billing-client';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as PopoverPrimitive from '@radix-ui/react-popover';

declare const buttonVariants: (props?: ({
    variant?: "primary" | "secondary" | "accent" | "ghost" | "danger" | "outline" | "link" | null | undefined;
    size?: "xs" | "sm" | "md" | "lg" | "xl" | "icon" | "icon-sm" | "icon-lg" | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
    asChild?: boolean;
    loading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
}
declare const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement>>;

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "elevated" | "outlined";
    padding?: "none" | "sm" | "md" | "lg";
    hoverable?: boolean;
    clickable?: boolean;
}
declare const Card: React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLDivElement>>;
declare const CardHeader: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const CardTitle: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLHeadingElement> & React.RefAttributes<HTMLHeadingElement>>;
declare const CardDescription: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLParagraphElement> & React.RefAttributes<HTMLParagraphElement>>;
declare const CardContent: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const CardFooter: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}
declare const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>>;

declare const badgeVariants: (props?: ({
    variant?: "primary" | "accent" | "default" | "error" | "success" | "warning" | "info" | "hot" | "qualified" | "engaged" | "warming" | "cold" | "LEAD" | "NURTURING" | "APPLICATION" | "PROCESSING" | "CLOSED_WON" | "CLOSED_LOST" | null | undefined;
    size?: "xs" | "sm" | "md" | "lg" | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
type BadgeVariantProps = VariantProps<typeof badgeVariants>;
type BadgeVariant = NonNullable<BadgeVariantProps["variant"]>;

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, BadgeVariantProps {
    icon?: React.ReactNode;
    dot?: boolean;
}
declare function Badge({ className, variant, size, icon, dot, children, ...props }: BadgeProps): react_jsx_runtime.JSX.Element;

declare const Select: React.FC<SelectPrimitive.SelectProps>;
declare const SelectGroup: React.ForwardRefExoticComponent<SelectPrimitive.SelectGroupProps & React.RefAttributes<HTMLDivElement>>;
declare const SelectValue: React.ForwardRefExoticComponent<SelectPrimitive.SelectValueProps & React.RefAttributes<HTMLSpanElement>>;
declare const SelectTrigger: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectTriggerProps & React.RefAttributes<HTMLButtonElement>, "ref"> & {
    size?: "sm" | "md";
} & React.RefAttributes<HTMLButtonElement>>;
declare const SelectContent: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectContentProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const SelectLabel: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectLabelProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const SelectItem: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectItemProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const SelectSeparator: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectSeparatorProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const SelectScrollUpButton: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectScrollUpButtonProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const SelectScrollDownButton: React.ForwardRefExoticComponent<Omit<SelectPrimitive.SelectScrollDownButtonProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
}
declare const Textarea: React.ForwardRefExoticComponent<TextareaProps & React.RefAttributes<HTMLTextAreaElement>>;

declare const Label: React.ForwardRefExoticComponent<Omit<LabelPrimitive.LabelProps & React.RefAttributes<HTMLLabelElement>, "ref"> & React.RefAttributes<HTMLLabelElement>>;

declare const Checkbox: React.ForwardRefExoticComponent<Omit<CheckboxPrimitive.CheckboxProps & React.RefAttributes<HTMLButtonElement>, "ref"> & React.RefAttributes<HTMLButtonElement>>;

declare const Switch: React.ForwardRefExoticComponent<Omit<SwitchPrimitive.SwitchProps & React.RefAttributes<HTMLButtonElement>, "ref"> & React.RefAttributes<HTMLButtonElement>>;

declare const Avatar: React.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarProps & React.RefAttributes<HTMLSpanElement>, "ref"> & {
    size?: "xs" | "sm" | "md" | "lg" | "xl";
} & React.RefAttributes<HTMLSpanElement>>;
declare const AvatarImage: React.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarImageProps & React.RefAttributes<HTMLImageElement>, "ref"> & React.RefAttributes<HTMLImageElement>>;
declare const AvatarFallback: React.ForwardRefExoticComponent<Omit<AvatarPrimitive.AvatarFallbackProps & React.RefAttributes<HTMLSpanElement>, "ref"> & React.RefAttributes<HTMLSpanElement>>;

declare const Dialog: React.FC<DialogPrimitive.DialogProps>;
declare const DialogTrigger: React.ForwardRefExoticComponent<DialogPrimitive.DialogTriggerProps & React.RefAttributes<HTMLButtonElement>>;
declare const DialogPortal: React.FC<DialogPrimitive.DialogPortalProps>;
declare const DialogClose: React.ForwardRefExoticComponent<DialogPrimitive.DialogCloseProps & React.RefAttributes<HTMLButtonElement>>;
declare const DialogOverlay: React.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogOverlayProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const DialogContent: React.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogContentProps & React.RefAttributes<HTMLDivElement>, "ref"> & {
    showCloseButton?: boolean;
} & React.RefAttributes<HTMLDivElement>>;
declare const DialogHeader: ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => react_jsx_runtime.JSX.Element;
declare const DialogFooter: ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => react_jsx_runtime.JSX.Element;
declare const DialogTitle: React.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogTitleProps & React.RefAttributes<HTMLHeadingElement>, "ref"> & React.RefAttributes<HTMLHeadingElement>>;
declare const DialogDescription: React.ForwardRefExoticComponent<Omit<DialogPrimitive.DialogDescriptionProps & React.RefAttributes<HTMLParagraphElement>, "ref"> & React.RefAttributes<HTMLParagraphElement>>;

interface SpinnerProps {
    size?: "xs" | "sm" | "md" | "lg" | "xl";
    className?: string;
}
declare function Spinner({ size, className }: SpinnerProps): react_jsx_runtime.JSX.Element;
declare function LoadingOverlay({ message }: {
    message?: string;
}): react_jsx_runtime.JSX.Element;
declare function InlineLoading({ message }: {
    message?: string;
}): react_jsx_runtime.JSX.Element;
declare function ButtonSpinner(): react_jsx_runtime.JSX.Element;
declare function PageLoader({ message }: {
    message?: string;
}): react_jsx_runtime.JSX.Element;
declare function CardLoader({ message }: {
    message?: string;
}): react_jsx_runtime.JSX.Element;

type EmptyStateActionWithOnClick = {
    label: string;
    onClick: () => void;
    href?: never;
};
type EmptyStateActionWithHref = {
    label: string;
    href: string;
    onClick?: never;
};
type EmptyStateAction = EmptyStateActionWithOnClick | EmptyStateActionWithHref;
type EmptyStateLinkProps = {
    href: string;
    className?: string;
    children: React.ReactNode;
};
interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    action?: EmptyStateAction;
    /**
     * Optional component used to render the action when `action.href` is set.
     * Default = native `<a>`. Pass a spoke's router-aware link (e.g. Next.js
     * `Link` or PFP's subdomain-aware `AppLink`) to preserve client-side
     * navigation + middle-click affordance.
     */
    linkAs?: React.ComponentType<EmptyStateLinkProps>;
    className?: string;
}
declare function EmptyState({ icon, title, description, action, linkAs, className, }: EmptyStateProps): react_jsx_runtime.JSX.Element;

interface PaginationProps {
    page: number;
    totalPages: number;
    total: number;
    onPageChange: (page: number) => void;
    className?: string;
    showTotal?: boolean;
}
declare function Pagination({ page, totalPages, total, onPageChange, className, showTotal }: PaginationProps): react_jsx_runtime.JSX.Element | null;

interface Column<T> {
    key: string;
    header: string;
    sortable?: boolean;
    className?: string;
    render?: (item: T) => React.ReactNode;
}
interface TableProps<T> {
    columns: Column<T>[];
    data: T[];
    keyField: keyof T;
    onRowClick?: (item: T) => void;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    onSort?: (key: string) => void;
    isLoading?: boolean;
    emptyMessage?: string;
    className?: string;
}
declare function Table<T>({ columns, data, keyField, onRowClick, sortBy, sortOrder, onSort, isLoading, emptyMessage, className }: TableProps<T>): react_jsx_runtime.JSX.Element;

interface ProgressProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
    variant?: "default" | "success" | "warning" | "error" | "hot" | "cold";
    size?: "sm" | "md" | "lg";
}
declare const Progress: React.ForwardRefExoticComponent<ProgressProps & React.RefAttributes<HTMLDivElement>>;

/** Input types that determine live formatting behavior */
type SurveyInputType = "text" | "textarea" | "currency" | "percentage" | "phone" | "number" | "email";
interface SurveyQuestion {
    /** Unique key for the question (used for tracking selections) */
    key: string;
    /**
     * Accent color for this step. Any CSS color value — a literal hex
     * (`"#5B9EA6"`) or a custom property (`"var(--brand-accent, #5B9EA6)"`) both
     * work, so a caller can bind a step to per-tenant branding without resolving
     * the hex first. Every tint below goes through `alphaTint`, never a hex-alpha
     * suffix, which is what makes the `var(...)` form viable.
     */
    accent: string;
    /** Question text displayed as the heading */
    question: string;
    /** Helper text below the question */
    helper?: string;
    /** Answer options — if empty/omitted, renders a text input instead */
    options?: string[];
    /** Number of grid columns for options (default 2) */
    columns?: number;
    /** Illustration element rendered in the branded illustration box */
    illustration?: React.ReactNode;
    /** Decorative background pattern rendered behind the illustration */
    pattern?: React.ReactNode;
    /** Input type for text steps — determines live formatting (default "text") */
    inputType?: SurveyInputType;
    /** Placeholder text for text input steps */
    placeholder?: string;
    /** Hint text shown below the input (e.g. "Just a rough number") */
    inputHint?: string;
    /** Label for the submit button on text input steps (default "Next", last step: "See Results") */
    submitLabel?: string;
    /** Enable multi-select mode — options toggle on/off, Continue button shown. Value stored as comma-separated string. */
    multiSelect?: boolean;
}
interface SurveyStepCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
    /** Array of survey questions/steps */
    questions: SurveyQuestion[];
    /** Currently active step index (controlled) */
    step: number;
    /** Called when step changes (via option select or back navigation) */
    onStepChange?: (step: number) => void;
    /** Record of selections keyed by question key */
    selections?: Record<string, string>;
    /** Called when an option is selected or text input is submitted */
    onSelect?: (questionKey: string, value: string) => void;
    /** Auto-advance to next step after option selection (default true). Text inputs always require explicit submit. */
    autoAdvance?: boolean;
    /** Delay in ms before auto-advancing (default 400) */
    advanceDelay?: number;
    /** Whether to show progress bar (default true) */
    showProgress?: boolean;
    /** Whether to show back button (default true) */
    showBack?: boolean;
    /** Footer content rendered below the options/input area */
    footer?: React.ReactNode;
}
declare const SurveyStepCard: React.ForwardRefExoticComponent<SurveyStepCardProps & React.RefAttributes<HTMLDivElement>>;

/** Concentric circles pattern — radiating rings from center */
declare function ConcentricCircles({ accent }: {
    accent: string;
}): react_jsx_runtime.JSX.Element;
/** Dot grid pattern — 5x5 evenly spaced dots */
declare function DotGrid({ accent }: {
    accent: string;
}): react_jsx_runtime.JSX.Element;
/** Orbital rings pattern — dashed concentric orbits with satellite dot */
declare function OrbitalRings({ accent }: {
    accent: string;
}): react_jsx_runtime.JSX.Element;
/** Cross hatch pattern — diagonal lines */
declare function CrossHatch({ accent }: {
    accent: string;
}): react_jsx_runtime.JSX.Element;
/** Diamond grid pattern — rotated squares */
declare function DiamondGrid({ accent }: {
    accent: string;
}): react_jsx_runtime.JSX.Element;
/** Radial burst pattern — lines radiating from center */
declare function RadialBurst({ accent }: {
    accent: string;
}): react_jsx_runtime.JSX.Element;
/** Registry of all available patterns by key */
declare const PATTERNS: Record<string, React.ComponentType<{
    accent: string;
}>>;

type ToastVariant = "success" | "warning" | "error" | "info";
type ToastPosition = "top-right" | "top-center" | "bottom-right" | "bottom-center";
interface ToastData {
    id: string;
    variant: ToastVariant;
    title: string;
    description?: string;
}
interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
    toast: ToastData;
    /** Animation duration in ms (default 250) */
    duration?: number;
    /** Whether the toast is visible (controls enter/exit animation) */
    visible?: boolean;
    /** Called when the dismiss button is clicked */
    onDismiss?: (id: string) => void;
}
declare const Toast: React.ForwardRefExoticComponent<ToastProps & React.RefAttributes<HTMLDivElement>>;

interface ToastContext {
    toast: (options: {
        variant?: ToastVariant;
        title: string;
        description?: string;
    }) => void;
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    warning: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
    dismiss: (id: string) => void;
    dismissAll: () => void;
}
declare const ToastContext: React.Context<ToastContext | null>;
interface ToasterProps {
    /** Position on screen (default "top-right") */
    position?: ToastPosition;
    /** Animation duration in ms (default 250) */
    duration?: number;
    /** Auto-dismiss time in ms (default 4000). Set 0 to disable. */
    autoDismiss?: number;
    /** Max visible toasts (default 5) */
    maxVisible?: number;
}
declare function ToastProvider({ children, position, duration, autoDismiss, maxVisible, }: React.PropsWithChildren<ToasterProps>): react_jsx_runtime.JSX.Element;
declare function useToast(): ToastContext;

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Shimmer animation duration in ms (default 1800) */
    shimmerDuration?: number;
    /** Base color (default "var(--neutral-100)") */
    baseColor?: string;
    /** Highlight color (default "var(--neutral-50)") */
    highlightColor?: string;
    /** Width — CSS value (default "100%") */
    width?: string | number;
    /** Height — CSS value (default "1rem") */
    height?: string | number;
    /** Border radius — CSS value (default "0.25rem") */
    radius?: string | number;
}
declare const Skeleton: React.ForwardRefExoticComponent<SkeletonProps & React.RefAttributes<HTMLDivElement>>;
interface SkeletonCircleProps extends Omit<SkeletonProps, "width" | "height" | "radius"> {
    /** Diameter in pixels (default 40) */
    size?: number;
}
declare const SkeletonCircle: React.ForwardRefExoticComponent<SkeletonCircleProps & React.RefAttributes<HTMLDivElement>>;
interface SkeletonTextProps extends Omit<SkeletonProps, "width" | "height"> {
    /** Number of text lines (default 3) */
    lines?: number;
    /** Line height in px (default 12) */
    lineHeight?: number;
    /** Gap between lines in px (default 8) */
    gap?: number;
    /** Width of the last line as percentage (default 60) */
    lastLineWidth?: number;
}
declare const SkeletonText: React.ForwardRefExoticComponent<SkeletonTextProps & React.RefAttributes<HTMLDivElement>>;
declare function SkeletonStyles(): null;

interface CardIllustrationProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * Accent color. Any CSS color value — a literal hex (`"#5B9EA6"`) or a custom
     * property (`"var(--brand-accent, #5B9EA6)"`) both work, so a caller can bind
     * this to per-tenant branding without resolving the hex first.
     */
    accent: string;
    /** Container size in px (default 88) */
    size?: number;
    /** CSS-expression size override (e.g. `clamp(48px, 6vw, 88px)`). Wins over `size` (number) when present. */
    sizeOverride?: string;
    /** Border radius in px (default 18) */
    radius?: number;
    /** Container background opacity 0-1 (default 0.14) */
    bgOpacity?: number;
    /** Pattern SVG element (Layer 2) — rendered at low opacity inside the container */
    pattern?: React.ReactNode;
    /** Pattern opacity 0-1 (default 0.12) */
    patternOpacity?: number;
    /** Icon/illustration element (Layer 3) — rendered centered on top */
    icon?: React.ReactNode;
    /** Dark mode variant — adjusts opacities per spec */
    dark?: boolean;
}
/**
 * Branded Card Illustration — 3-layer construction
 *
 * Layer 1: Tinted container (accent at 6-10% opacity)
 * Layer 2: Decorative SVG pattern (3-12% opacity)
 * Layer 3: Primary icon/illustration (centered)
 *
 * Used on dashboard cards, survey steps, and track cards.
 */
declare const CardIllustration: React.ForwardRefExoticComponent<CardIllustrationProps & React.RefAttributes<HTMLDivElement>>;

interface TrackIllustrationDef {
    /** Creative codename */
    codename: string;
    /** What this card covers */
    section: string;
    /** Accent color hex */
    accent: string;
    /** Pattern component */
    pattern: React.ComponentType<{
        accent: string;
    }>;
    /** Icon component */
    icon: React.ComponentType<{
        accent: string;
        size?: number;
    }>;
}
/** Pre-defined track card illustrations — permanently assigned */
declare const TRACK_ILLUSTRATIONS: Record<string, TrackIllustrationDef>;
interface TrackCardIllustrationProps extends Omit<CardIllustrationProps, "accent" | "pattern" | "icon"> {
    /** Registry key (e.g. "daily-credit-score") */
    illustrationKey: string;
    /** Override accent color */
    accentOverride?: string;
    /** Icon size in px (default 48) */
    iconSize?: number;
}
declare function TrackCardIllustration({ illustrationKey, accentOverride, iconSize, ...props }: TrackCardIllustrationProps): react_jsx_runtime.JSX.Element | null;

interface TrackIconProps {
    accent: string;
    size?: number;
    className?: string;
}
declare function CreditScoreIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function SavingsIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function DtiIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function DreamHomeIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function MortgageTermsIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function BudgetIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function TimelineIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function StreakIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function DailyExerciseIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function WeeklyChallengeIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function SelfPacedIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function CelebrationIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function DownPaymentIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function PreApprovalIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function NeighborhoodIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare const TRACK_ICONS: Record<string, React.ComponentType<TrackIconProps>>;

declare function DawnIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function SignalIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function PulseIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function AtlasIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function MyPipelineIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function ActionsIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function BrainIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function FlowIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function DocsIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function RateAlertIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function PreQualIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function LoanVolumeIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function ClosingIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HRAssessmentsIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HSProgressIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function OpenHouseIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function MailboxIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function FollowupIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function AppGridIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function FunnelIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function TrophyIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function TeamPipelineIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function LeadPoolIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function RoutingIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function TeamActivityIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function TeamDawnIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function TendingIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function BroadcastIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function CompassIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function PathfinderIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HarvestIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function WelcomeMatIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HearthIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function FinishLineIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare const DASHBOARD_ICONS: Record<string, React.ComponentType<TrackIconProps>>;

declare function AccountabilityTrackerIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function DrumbeatIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HarvestHomeIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function OpenHouseHubIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HomeStretchIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HomeReadyIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function NewsletterStudioIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function MarketIntelIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function OvenIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function LeadCaptureFormsIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare function HomeScoutIcon({ accent, size, className }: TrackIconProps): react_jsx_runtime.JSX.Element;
declare const APP_ICONS: Record<string, React.ComponentType<TrackIconProps>>;

interface DashboardIllustrationDef {
    /** Creative codename */
    codename: string;
    /** What card this is for */
    section: string;
    /** Accent color hex */
    accent: string;
    /** Pattern component */
    pattern: React.ComponentType<{
        accent: string;
    }>;
    /** Icon component */
    icon: React.ComponentType<TrackIconProps>;
    /** Whether this should render in dark mode */
    dark?: boolean;
}
declare const DASHBOARD_ILLUSTRATIONS: Record<string, DashboardIllustrationDef>;
interface DashboardCardIllustrationProps extends Omit<CardIllustrationProps, "accent" | "pattern" | "icon" | "dark"> {
    /** Registry key (e.g. "market-intel", "before-9") */
    illustrationKey: string;
    /** Override accent color */
    accentOverride?: string;
    /** Icon size in px (default 28) */
    iconSize?: number;
}
declare function DashboardCardIllustration({ illustrationKey, accentOverride, iconSize, size, bgOpacity, ...props }: DashboardCardIllustrationProps): react_jsx_runtime.JSX.Element | null;

interface AppIllustrationDef {
    /** Creative codename */
    codename: string;
    /** What app this is for */
    section: string;
    /** Accent color hex */
    accent: string;
    /** Pattern component */
    pattern: React.ComponentType<{
        accent: string;
    }>;
    /** Icon component */
    icon: React.ComponentType<TrackIconProps>;
}
/**
 * illustrationKey namespace — platform apps use canonical `AppSlug` values;
 * feature-keys are conceptual / "Coming Soon" cards with no corresponding
 * App table row (per A-030 Option D). Compile-time union keeps new drift
 * out while the registry object retains legacy aliases for runtime
 * deploy-skew tolerance.
 */
type PlatformIllustrationKey = AppSlug;
type FeatureIllustrationKey = "accountability-tracker" | "lead-capture-forms";
type IllustrationKey = PlatformIllustrationKey | FeatureIllustrationKey;
declare const APP_ILLUSTRATIONS: Record<string, AppIllustrationDef>;
interface AppCardIllustrationProps extends Omit<CardIllustrationProps, "accent" | "pattern" | "icon"> {
    /** Registry key — canonical platform slug or feature-key. */
    illustrationKey: IllustrationKey;
    /** Override accent color */
    accentOverride?: string;
    /** Icon size in px (default 24 for app cards) */
    iconSize?: number;
}
declare function AppCardIllustration({ illustrationKey, accentOverride, iconSize, ...props }: AppCardIllustrationProps): react_jsx_runtime.JSX.Element | null;

interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
    header?: React.ReactNode;
}
declare const AppShell: React.ForwardRefExoticComponent<AppShellProps & React.RefAttributes<HTMLDivElement>>;

interface AppHeaderProps extends React.HTMLAttributes<HTMLElement> {
    logo?: React.ReactNode;
    title?: string;
    leftSlot?: React.ReactNode;
    rightSlot?: React.ReactNode;
}
declare const AppHeader: React.ForwardRefExoticComponent<AppHeaderProps & React.RefAttributes<HTMLElement>>;
interface AppHeaderActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    dot?: boolean;
}
declare const AppHeaderAction: React.ForwardRefExoticComponent<AppHeaderActionProps & React.RefAttributes<HTMLButtonElement>>;
declare const AppHeaderDivider: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;

interface SlidePanelProps {
    isOpen: boolean;
    onClose: () => void;
    position?: "left" | "right";
    width?: string;
    children?: React.ReactNode;
    className?: string;
}
declare function SlidePanel({ isOpen, onClose, position, width, children, className, }: SlidePanelProps): react_jsx_runtime.JSX.Element;
declare const SlidePanelHeader: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const SlidePanelBody: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const SlidePanelFooter: React.ForwardRefExoticComponent<React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>>;
declare const SlidePanelClose: React.ForwardRefExoticComponent<DialogPrimitive.DialogCloseProps & React.RefAttributes<HTMLButtonElement>>;

declare const pageContainerVariants: (props?: ({
    maxWidth?: "sm" | "md" | "lg" | "xl" | "full" | null | undefined;
    padding?: "sm" | "md" | "lg" | null | undefined;
} & class_variance_authority_types.ClassProp) | undefined) => string;
interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof pageContainerVariants> {
}
declare const PageContainer: React.ForwardRefExoticComponent<PageContainerProps & React.RefAttributes<HTMLDivElement>>;

interface DashboardNavItem {
    icon: React.ReactNode;
    label: string;
    /**
     * Destination URL. When present, the nav item renders as a Next.js
     * `<Link href={href}>` so right-click "Open in new tab/window",
     * middle-click, Cmd-click, and Cmd-Shift-click all work browser-native.
     * The optional `onNavClick(item)` callback still fires on click as an
     * analytics-side-effect hook (does NOT preventDefault — `<Link>` handles
     * navigation).
     *
     * When `href` is absent, the item renders as a `<button>` and only the
     * `onNavClick(item)` callback fires — use this shape for action items
     * (e.g. `variant: 'danger'` "Sign out", `variant: 'primary'` modal triggers)
     * where there is no destination URL.
     */
    href?: string;
    onClick?: () => void;
    /**
     * Override for the rendered button's `aria-label`. Defaults to `label`.
     * Use when the visible `label` is hidden in the collapsed sidebar (icon-only)
     * and the icon alone does not convey the destination — falling back to
     * `label` ensures every nav button carries an accessible name even when
     * the visible text is not in the DOM.
     */
    ariaLabel?: string;
    /**
     * Visual variant for the rendered nav button. Defaults to undefined
     * (matches sibling nav items: transparent background, active-page highlight).
     * Use `primary` / `accent` / `danger` for prominent footer-action buttons
     * (e.g. "Return to Rello", "Sign out") that need visual differentiation
     * from regular nav items. Variant-styled items render with their background
     * color always applied (no active-page highlight) since they represent
     * actions, not pages within the app.
     *
     * Variant names mirror the shared `buttonVariants` palette in
     * `../button/variants.ts` so consumers can reason about visual hierarchy
     * consistently between <Button> and nav items.
     */
    variant?: "primary" | "accent" | "danger";
    /**
     * Locked (HI-05): the item still shows and stays focusable, but it is never a
     * link (even with `href`), never the current page, and a click fires
     * `onLockedClick` — not `onNavClick` and not `onClick`. It shows `LockedBadge`
     * with `lockedLabel` when the label is visible, and a small lock on the icon
     * in the collapsed rail. The accessible name is "<label>, <lockedLabel>".
     * Default false.
     */
    locked?: boolean;
    /** Badge text and accessible state for a locked item, e.g. "Part of full <brand>" (the spoke's copy). Default "Locked". */
    lockedLabel?: string;
    /** Fires when a locked item is clicked or activated from the keyboard. */
    onLockedClick?: () => void;
    /**
     * The setup guide's mark (Home Insight setup guide U0; pattern `data-guide="nav:<page>"`). Rendered as
     * `data-guide="<guideKey>"` on the element a click lands on, in the rail (collapsed and hovered), in the phone
     * panel, and on a locked item. Absent or empty: no attribute is rendered and the markup is unchanged.
     */
    guideKey?: string;
}
interface DashboardNavGroup {
    label?: string | null;
    items: DashboardNavItem[];
    /**
     * When true, this group is pinned to the bottom of the sidebar. Multiple
     * pinned groups stack in source-order against the bottom of the rail.
     * Implementation uses flex column + `margin-top: auto` on the first
     * pinned group, so unpinned groups pack at the top and pinned groups
     * pack at the bottom regardless of how many nav items each contains.
     *
     * Use this for "Settings" / "Sign out" / "Return to Rello" footer slots
     * in consumer apps. Defaults to false (top-packed nav).
     */
    pinToBottom?: boolean;
}
interface DashboardShellProps {
    /** Logo element (top-left, beside title) */
    logo: React.ReactNode;
    /** App title — renders in heading font at 30px */
    appTitle: string;
    /** Subtitle below the title */
    appSubtitle: string;
    /** Dynamic highlight paragraph (numbers auto-bolded if string) */
    highlightText?: React.ReactNode;
    /** Agent name shown in top-right card */
    agentName: string;
    /** Two-letter initials for the avatar circle */
    agentInitials: string;
    /** Optional headshot URL; falls back to agentInitials when absent or on image load error. */
    agentPhotoUrl?: string | null;
    /** Role/title shown below agent name */
    agentSubtitle?: string;
    /** Sidebar navigation groups */
    navGroups: DashboardNavGroup[];
    /** Label of the currently active nav item */
    activeNavLabel?: string;
    /** Called when a nav item is clicked */
    onNavClick?: (item: DashboardNavItem) => void;
    /** Left 50% of main content area */
    heroContent?: React.ReactNode;
    /** Right 50% of main content area (omit for full-width hero) */
    rightCard?: React.ReactNode;
    /** Content below the hero row */
    children?: React.ReactNode;
    /** Content rendered inside the agent card (left-justified) — card expands to fill top bar */
    headerActions?: React.ReactNode;
    /** Content rendered to the left of the agent card in the top-right area */
    headerRightSlot?: React.ReactNode;
    /** Extra className for the header left area (logo + title) — useful for animations */
    headerClassName?: string;
    /**
     * Optional content rendered at the very bottom of the sidebar, below the
     * last pinned nav group. Use for footer-action elements that need bespoke
     * visual treatment outside the `variant` system (e.g. hardcoded brand colors,
     * raw <button> shapes). Renders unchanged — caller owns all styling.
     *
     * Accepts either:
     * - `React.ReactNode` — rendered as-is regardless of sidebar state.
     * - `(state: { collapsed: boolean }) => React.ReactNode` — render-prop form
     *   that receives the live sidebar collapsed state, letting consumers swap
     *   between an icon-only shape (collapsed rail, ~60px wide) and a full-width
     *   shape (hovered, 190px wide). MobileNav always invokes with
     *   `collapsed: false` since the mobile panel is always at full width.
     */
    footerCustom?: React.ReactNode | ((state: {
        collapsed: boolean;
    }) => React.ReactNode);
    className?: string;
}
declare function DashboardShell({ logo, appTitle, appSubtitle, highlightText, agentName, agentInitials, agentPhotoUrl, agentSubtitle, navGroups, activeNavLabel, onNavClick, heroContent, rightCard, children, headerActions, headerRightSlot, headerClassName, footerCustom, className, }: DashboardShellProps): react_jsx_runtime.JSX.Element;

/**
 * Pure pipeline stage constants.
 *
 * Kept in a dedicated file (no `"use client"` directive) so the constants
 * can be imported from RSC server components via the server-safe root
 * entry `@rello-platform/ui`. See the Option-D runtime-import fix in
 * DISCOVERED-RELLO-UI-RUNTIME-IMPORT-FAILURE-ON-RAILWAY-041726.
 */
interface PipelineData {
    cold: number;
    warming: number;
    engaged: number;
    qualified: number;
    hot: number;
}

interface QuickStat {
    value: string | number;
    label: string;
}
interface PipelineThermometerProps {
    title?: string;
    data: PipelineData;
    stats?: QuickStat[];
    totalLabel?: string;
    className?: string;
    /** Callback when a pipeline stage segment is clicked */
    onSegmentClick?: (stage: keyof PipelineData) => void;
    /** Callback when the total badge is clicked */
    onTotalClick?: () => void;
}
declare function PipelineThermometer({ title, data, stats, totalLabel, className, onSegmentClick, onTotalClick, }: PipelineThermometerProps): react_jsx_runtime.JSX.Element;

interface AppCardProps {
    icon: React.ReactNode;
    title: string;
    status: string;
    statusVariant: BadgeVariant;
    value: string | number;
    valueLabel: string;
    description: string;
    subtext?: string;
    large?: boolean;
    /** Accent color for the branded icon illustration */
    accentColor?: string;
    /** Registry key for full branded illustration (pattern + custom icon) */
    illustrationKey?: IllustrationKey;
    onClick?: () => void;
    className?: string;
}
declare function AppCard({ icon, title, status, statusVariant, value, valueLabel, description, subtext, large, accentColor, illustrationKey, onClick, className, }: AppCardProps): react_jsx_runtime.JSX.Element;

interface CategoryApp {
    icon: React.ReactNode;
    title: string;
    status: string;
    statusVariant: AppCardProps["statusVariant"];
    value: string | number;
    valueLabel: string;
    description: string;
    subtext?: string;
    large?: boolean;
    href?: string;
    /** Override accent color for this app's icon illustration */
    accentColor?: string;
    /** Registry key for full branded illustration (pattern + custom icon) */
    illustrationKey?: IllustrationKey;
}
interface CategorySectionProps {
    id: string;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    iconBg: string;
    iconColor: string;
    apps: CategoryApp[];
    defaultExpanded?: boolean;
    onAppClick?: (app: CategoryApp) => void;
    className?: string;
}
declare function CategorySection({ id, title, subtitle, icon, iconBg, iconColor, apps, defaultExpanded, onAppClick, className, }: CategorySectionProps): react_jsx_runtime.JSX.Element;

interface ScheduleItem {
    time: string;
    event: string;
}
interface TodayScheduleProps {
    date?: string;
    items: ScheduleItem[];
    onViewAll?: () => void;
    className?: string;
}
declare function TodaySchedule({ date, items, onViewAll, className, }: TodayScheduleProps): react_jsx_runtime.JSX.Element;

interface DragHintProps extends React.HTMLAttributes<HTMLDivElement> {
    message?: string;
}
declare function DragHint({ message, className, ...props }: DragHintProps): react_jsx_runtime.JSX.Element;

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    color?: string;
    subtitle?: string;
}
declare function StatCard({ label, value, icon, color, subtitle, className, ...props }: StatCardProps): react_jsx_runtime.JSX.Element;

interface ProgressSegment {
    /** How many units this segment represents */
    value: number;
    /** CSS color for the segment */
    color: string;
}
interface SegmentedProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Segments to display (each with a value and color) */
    segments: ProgressSegment[];
    /** Total number of units */
    total: number;
    /** Bar height */
    size?: "sm" | "md" | "lg";
}
declare function SegmentedProgress({ segments, total, size, className, ...props }: SegmentedProgressProps): react_jsx_runtime.JSX.Element | null;

type TaskTemperature = "hot" | "qualified" | "engaged" | "warming" | "cold" | "sphere";
type TaskActionType = "call" | "text" | "email" | "review" | "send";
interface HeroActionTask {
    id: string;
    contactName: string;
    contextLine: string;
    temperature: TaskTemperature;
    completed: boolean;
    actionType?: TaskActionType;
}
interface HeroActionCardProps {
    /** Card title, e.g. "FIVE BEFORE 9" */
    title: string;
    /** Main heading, e.g. "Your calls today" */
    heading: string;
    /** Motivational subtitle */
    subtitle?: string;
    /** Progress: completed / total */
    completedCount: number;
    totalCount: number;
    /** The task items */
    tasks: HeroActionTask[];
    /** Called when a task is checked/unchecked */
    onTaskToggle?: (taskId: string, completed: boolean) => void;
    /** Called when a task row is clicked (e.g., open contact) */
    onTaskClick?: (taskId: string) => void;
    /** Footer action */
    onViewFullPlan?: () => void;
    /** Footer button text */
    footerText?: string;
    /** Optional branded illustration rendered next to the header */
    illustration?: React.ReactNode;
    className?: string;
}
declare function HeroActionCard({ title, heading, subtitle, completedCount, totalCount, tasks, onTaskToggle, onTaskClick, onViewFullPlan, footerText, illustration, className, }: HeroActionCardProps): react_jsx_runtime.JSX.Element;

interface AudioPlayerCardProps {
    /** Audio source URL */
    src: string;
    /** Track title */
    title: string;
    /** Subtitle / description */
    subtitle?: string;
    /** Optional icon element to render left of the title */
    icon?: React.ReactNode;
    /** Additional class names */
    className?: string;
}
declare function AudioPlayerCard({ src, title, subtitle, icon, className, }: AudioPlayerCardProps): react_jsx_runtime.JSX.Element;

type NewsTagType = "new" | "sold" | "price" | "update" | "alert" | "report";
interface NewsItem {
    id: string;
    /** Tag label, e.g. "NEW", "SOLD" */
    tag: NewsTagType;
    /** Headline text */
    headline: string;
    /** Short summary */
    summary?: string;
    /** URL to open on click */
    href?: string;
    /** Timestamp string, e.g. "2h ago" */
    timestamp?: string;
}
interface NewsRowProps {
    /** News items to display */
    items: NewsItem[];
    /** Called when an item is clicked */
    onItemClick?: (item: NewsItem) => void;
    /** Max number of items to show */
    maxItems?: number;
    /** Additional class names */
    className?: string;
}
declare function NewsRow({ items, onItemClick, maxItems, className, }: NewsRowProps): react_jsx_runtime.JSX.Element;

interface MiniKanbanItem {
    id: string;
    /** Primary label (e.g. contact name) */
    label: string;
    /** Secondary text (e.g. loan amount, status) */
    subtitle?: string;
    /** Optional color for the left accent */
    color?: string;
}
interface MiniKanbanColumn {
    /** Column identifier */
    id: string;
    /** Column header label */
    title: string;
    /** Color for the column header accent */
    color: string;
    /** Items in this column */
    items: MiniKanbanItem[];
    /** Count override — if provided, shown instead of items.length */
    count?: number;
}
interface MiniKanbanProps {
    /** Columns to display */
    columns: MiniKanbanColumn[];
    /** Called when an item is clicked */
    onItemClick?: (itemId: string, columnId: string) => void;
    /** Max items to show per column before truncating */
    maxItemsPerColumn?: number;
    /** Additional class names */
    className?: string;
}
declare function MiniKanban({ columns, onItemClick, maxItemsPerColumn, className, }: MiniKanbanProps): react_jsx_runtime.JSX.Element;

interface ConversionScoreProps extends React.HTMLAttributes<HTMLDivElement> {
    score: number;
    temperature: "hot" | "warm" | "cold";
    trend?: {
        direction: "up" | "down";
        value: string;
    };
    label?: string;
}
declare function ConversionScore({ score, temperature, trend, label, className, ...props }: ConversionScoreProps): react_jsx_runtime.JSX.Element;

type FactorVariant = "hot" | "qualified" | "engaged" | "warming" | "cold" | "success";
interface DecisionFactor {
    label: string;
    weight: number;
    variant?: FactorVariant;
}
interface DecisionExplanationCardProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    subtitle?: string;
    explanation: string;
    factors: DecisionFactor[];
    confidence?: {
        level: string;
        score: number;
    };
    illustration?: React.ReactNode;
    showMiloBadge?: boolean;
}
declare function DecisionExplanationCard({ title, subtitle, explanation, factors, confidence, illustration, showMiloBadge, className, ...props }: DecisionExplanationCardProps): react_jsx_runtime.JSX.Element;

interface BehavioralTagProps extends BadgeProps {
    onRemove?: () => void;
}
declare function BehavioralTag({ onRemove, children, className, ...badgeProps }: BehavioralTagProps): react_jsx_runtime.JSX.Element;

/**
 * Help article components: the pure contract (v2.65.0, HELP PAGES P-6; SPEC-HELP-CENTER-PLATFORM-261209 §4.5).
 *
 * Root entry (server-safe): no React, no DOM, no env. The components that use these live in `/client`
 * (QuickAnswer, PlanBadge, StepScreenshot + ScreenshotLightbox, VideoSlot, GlossaryTerm, WasThisHelpful's `onNote`,
 * HelpArticle, HelpUnavailable).
 *
 * The help types themselves (HelpArticle, HelpImage, HelpPlan, …) are never redeclared here: they come from
 * `@rello-platform/help-content` with `import type` (one source of truth, platform CLAUDE.md "Type discipline").
 *
 * Every word a person reads is a copy key with a default below, so each app can set its own words (R-15: no brand
 * word is typed into any component; the support address and app name come in as props).
 */

interface QuickAnswerCopy {
    heading: string;
    /** The screen-reader name of the click path list. */
    pathLabel: string;
}
interface PlanBadgeCopy {
    /** The pill, always shown when the article names a plan (R-20 item 2): "Included in: Rates". */
    includedIn: (planNames: string[]) => string;
    /** R-20 item 2, the reader doesn't have the plan: "Part of the Rates plan." */
    partOf: (planNames: string[]) => string;
    /** R-20 item 2: "You're on Signature." Empty list (the reader has no plan): an empty string leaves it out. */
    youreOn: (readerPlanNames: string[]) => string;
    seePlans: string;
}
interface StepScreenshotCopy {
    /** The picture's button (M2): "Open the picture for step 1 full screen". */
    openLabel: (stepNumber: number) => string;
    zoomHint: string;
    standIn: string;
    dialogLabel: string;
    close: string;
}
interface VideoSlotCopy {
    comingSoonTitle: string;
    comingSoonBody: string;
    /** The video's screen-reader name. */
    videoLabel: (title: string) => string;
    captionsLabel: string;
    transcript: string;
    /** v2.69.0 (R-111): the line above a ready video that carries its running time ("Video walk-through · 2:41"). */
    readyTitle: string;
    /** The running time's screen-reader words, from whole seconds: "Running time: 2 minutes 41 seconds". */
    runningTimeLabel: (seconds: number) => string;
    /** The chapter list's heading and its screen-reader name. */
    chapters: string;
    /** A chapter button's screen-reader name, from its title and its start as shown ("0:42"). */
    chapterLabel: (title: string, start: string) => string;
}
interface GlossaryTermCopy {
    /** The popover's screen-reader name. */
    dialogLabel: (term: string) => string;
}
/** WasThisHelpful's words when the app passes `onNote` (and HelpArticle's "Was this helpful?"). */
interface WasThisHelpfulNoteCopy {
    yes: string;
    no: string;
    thanksYes: string;
    /** After "No" when there is no note box (HelpArticle without `onNote`). */
    thanksNo: string;
    noteLabel: string;
    notePlaceholder: string;
    send: string;
    sending: string;
    thanksNote: string;
    /** Shown when the app's `onNote` failed and gave no words of its own. */
    sendFailed: string;
    retry: string;
}
interface HelpArticleCopy {
    /** "4-minute read · Updated Dec 9, 2026"; `updated` is null when the date can't be read (that part is left out). */
    meta: (readMinutes: number | null, updated: string | null) => string;
    breadcrumbLabel: string;
    toolsLabel: string;
    onThisPage: string;
    copyLink: string;
    linkCopied: string;
    /** Followed by the link itself, so the person can copy it by hand. */
    copyFailed: string;
    messageUs: string;
    back: string;
    openFullPage: string;
    seeFullArticle: string;
    opensInNewTab: string;
    takeMeThere: string;
    related: string;
    feedbackHeading: string;
    calloutBeforeYouStart: string;
    calloutGoodToKnow: string;
    calloutTip: string;
    calloutTroubleshooting: string;
}
interface HelpUnavailableCopy {
    message: string;
    retry: string;
    retrying: string;
    messageUs: string;
}
/** What the app's `onNote` resolves: saved, or not saved with words the person can read. */
type HelpNoteResult = {
    ok: true;
} | {
    ok: false;
    error: string;
};
/**
 * One chapter of a ready video (R-111 point 3): id lowercase-hyphen and unique in the article, title plain text,
 * startSeconds a whole number, the first 0, each later one larger, all before the end.
 */
interface HelpVideoChapter {
    id: string;
    title: string;
    startSeconds: number;
}
/**
 * A ready video as the help bundle carries it from R-111 on. `durationSeconds` (measured from the file by the build) and
 * `chapters` are optional here: bundles built before R-111 have neither. The fields help-content already types come from
 * its HelpVideo (one source); only the two new ones are added, until rello-ui's help-content pin carries them.
 */
type HelpReadyVideo = Extract<HelpVideo, {
    status: "ready";
}> & {
    durationSeconds?: number;
    chapters?: HelpVideoChapter[];
};
/** What VideoSlot takes: help-content's HelpVideo, with a ready video's running time and chapters. */
type HelpSlotVideo = Exclude<HelpVideo, {
    status: "ready";
}> | HelpReadyVideo;

/**
 * Help Center home, search, the bubble's Help tab and the way there: the pure contract (v2.66.0, HELP PAGES P-7;
 * SPEC-HELP-CENTER-PLATFORM-261209 §4.5, KA rulings R-13, R-14 D-6/D-10, R-15, R-19, R-34).
 *
 * Root entry (server-safe): no React, no DOM, no env. The components that use these live in `/client` (HelpSearch,
 * HelpCenterHome, HelpTab, WayThere). The help types come from `@rello-platform/help-content` with `import type`
 * (never redeclared).
 *
 * Every word a person reads is a copy key with a default below, so each app can set its own words. No brand word is
 * typed here (R-15): the app name and the support name and address come in through the bundle's `names`.
 */

/**
 * What every help callback that reports something to the app carries (a "Was this helpful?" answer, a note, a search
 * that found nothing): an id this package minted for that one tap. The app sends it as the event's `clientEventId`, so
 * a re-send of the same tap is written once (PFP U-6: one row per id; a replay writes nothing new).
 */
interface HelpEventMeta {
    clientEventId: string;
}
/** The step a "Take me there" press came from (HelpArticle `onGoTo`'s second argument, v2.66.0): for the way-there note. */
interface HelpGoToStep {
    title: string;
    stepNumber: number;
}
interface HelpSearchCopy {
    /** The search box's label (read by screen readers). */
    label: string;
    placeholder: string;
    /** Before the suggestion chips (M1 "Try:"). */
    tryLabel: string;
    /** Above the results when they show in place (the bubble, M3 "Results"). */
    resultsHeading: string;
    /** How many results, for the live region. */
    resultsCount: (n: number) => string;
    /** A search that found nothing (M3). */
    zeroResults: (query: string) => string;
    /** The search index couldn't be read: not the same as finding nothing (R-4). */
    unavailable: string;
}
interface HelpCenterHomeCopy {
    title: string;
    subtitle: (appName: string) => string;
    startHereTitle: string;
    yourPlan: (planName: string) => string;
    /** Before "N of M steps done." The approved M1 sentence is PathfinderPro's own; the default is any app's. */
    startHereIntro: string;
    stepsDone: (done: number, total: number) => string;
    /** Read after a finished step's words (screen readers). */
    stepDone: string;
    readFullGuide: string;
    popularTitle: string;
    topicsTitle: string;
    allArticles: string;
    fewerArticles: string;
    recentTitle: string;
    updated: (date: string) => string;
    wordsTitle: string;
    stuckTitle: string;
    stuckText: (supportName: string) => string;
    writeTo: string;
    messageUs: string;
    /** R-3: "Help content <sha7> · updated <age>". */
    footer: (sha7: string, age: string | null) => string;
    /** R-3: added when the last refresh failed and an older copy is showing. */
    footerStale: string;
    /** "updated <age>": the age words. */
    age: (minutes: number) => string;
}
interface HelpTabCopy {
    listHeading: string;
    browse: string;
    opensInNewTab: string;
    messageUs: string;
    /** The line put in the composer on a hand-off (M3). */
    handoff: (title: string) => string;
    searchLabel: string;
    searchPlaceholder: string;
}
interface WayThereCopy {
    scrollUp: string;
    scrollDown: string;
    /** The note's name for screen readers. */
    noteLabel: (title: string) => string;
    /** The name of the note's close button (an X; v2.67.0). */
    closeLabel: string;
}

interface WasThisHelpfulProps extends React.HTMLAttributes<HTMLDivElement> {
    /**
     * The answer. v2.66.0 (R-34): with `onNote` (the help version) the second argument carries the answer's
     * `clientEventId`, minted here; without `onNote` it is never passed (that version is unchanged).
     */
    onFeedback: (helpful: boolean, meta?: HelpEventMeta) => void;
    label?: string;
    variant?: "default" | "compact" | "inline";
    /**
     * v2.65.0: after "No", ask "What were you looking for?" and send the note with this. v2.66.0: `meta.clientEventId` is
     * the note's own event id (a Retry of the same words keeps it). Resolve `{ ok: true }` when it
     * is saved, `{ ok: false, error }` (words the person can read) when it isn't. Omitted: behaves exactly as v2.64.0.
     */
    onNote?: (note: string, meta: HelpEventMeta) => Promise<HelpNoteResult>;
    /** v2.65.0: the words of the `onNote` version. */
    noteCopy?: Partial<WasThisHelpfulNoteCopy>;
}
declare function WasThisHelpful({ onNote, noteCopy, ...rest }: WasThisHelpfulProps): react_jsx_runtime.JSX.Element;

/**
 * Generic tag item for the TagSelector.
 * Consuming apps map their domain model to this shape.
 */
interface TagItem {
    id: string;
    name: string;
    slug: string;
    color?: string;
    category?: string;
}
interface TagSelectorProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
    /** Available tags to select from */
    tags: TagItem[];
    /** IDs of currently selected tags */
    selectedTagIds: string[];
    /** Called when a tag is selected */
    onSelect: (tagId: string) => void;
    /** Called when the user wants to create a new tag. If omitted, creation UI is hidden. */
    onCreate?: (name: string) => void;
    /** Show a loading state */
    isLoading?: boolean;
    /** Disable the selector */
    disabled?: boolean;
    /** Placeholder text for the trigger button */
    placeholder?: string;
}
declare function TagSelector({ tags, selectedTagIds, onSelect, onCreate, isLoading, disabled, placeholder, className, ...props }: TagSelectorProps): react_jsx_runtime.JSX.Element;

interface InsightCardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Insight title / label */
    title: string;
    /** Confidence score from 0 to 1 */
    confidence: number;
    /** Explanatory reasoning text */
    reasoning?: string;
    /** Key factors that contributed to the insight */
    keyFactors?: string[];
    /** Called when the user confirms the insight */
    onConfirm?: () => void;
    /** Called when the user dismisses the insight */
    onDismiss?: () => void;
    /** Whether the details section starts expanded */
    defaultExpanded?: boolean;
}
/**
 * Displays a smart-assistant-generated insight with confidence bar,
 * reasoning, and confirm/dismiss actions.
 *
 * Generic presentational component -- no data-fetching or app-specific logic.
 */
declare function InsightCard({ title, confidence, reasoning, keyFactors, onConfirm, onDismiss, defaultExpanded, className, ...props }: InsightCardProps): react_jsx_runtime.JSX.Element;

/**
 * Pure slug helpers for structured addresses.
 *
 * Kept in a dedicated file (no `"use client"` directive) so the helpers
 * can be imported from RSC server components — e.g. server-side signal
 * writers that need to produce `location:` tag slugs. See the Option-D
 * runtime-import fix in DISCOVERED-RELLO-UI-RUNTIME-IMPORT-FAILURE-ON-RAILWAY-041726.
 */
/** Structured address shape returned by AddressAutocomplete on selection. */
interface StructuredAddress {
    street: string;
    city: string;
    state: string;
    zip: string;
    county?: string;
    country: string;
    formattedAddress: string;
    placeId: string;
    lat?: number;
    lng?: number;
}

interface AddressAutocompleteProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onSelect"> {
    /** Google Places API key */
    apiKey: string;
    /** Called when the user selects an address */
    onSelect: (address: StructuredAddress, locationTag: string) => void;
    /** Restrict results to specific country codes (e.g. ["us"]) */
    countryRestrictions?: string[];
    /** Label displayed above the input */
    label?: string;
    /** Error message shown below the input */
    error?: string;
    /** Hint text shown below the input */
    hint?: string;
}
declare function AddressAutocomplete({ apiKey, onSelect, countryRestrictions, label, error, hint, className, id, placeholder, ...inputProps }: AddressAutocompleteProps): react_jsx_runtime.JSX.Element;

interface SocialLinks {
    facebook?: string | null;
    instagram?: string | null;
    linkedin?: string | null;
    youtube?: string | null;
}
interface SocialLinksInputProps {
    /** Current social link values */
    value: SocialLinks;
    /** Called when any platform URL changes */
    onChange: (value: SocialLinks) => void;
    /** Group label rendered above all fields */
    label?: string;
    /** Hint text rendered below all fields */
    hint?: string;
    /** Error message rendered below all fields */
    error?: string;
    /** Whether all fields are disabled */
    disabled?: boolean;
    /** Additional class names on the wrapper */
    className?: string;
}
declare function SocialLinksInput({ value, onChange, label, hint, error, disabled, className, }: SocialLinksInputProps): react_jsx_runtime.JSX.Element;
declare namespace SocialLinksInput {
    var displayName: string;
}

interface BrandColors {
    primary?: string | null;
    accent?: string | null;
}
interface BrandColorPickerProps {
    /** Current color values (hex strings) */
    value: BrandColors;
    /** Called when either color changes */
    onChange: (value: BrandColors) => void;
    /** Group label rendered above the pickers */
    label?: string;
    /** Hint text rendered below */
    hint?: string;
    /** Error message rendered below */
    error?: string;
    /** Whether all inputs are disabled */
    disabled?: boolean;
    /** Additional class names on the wrapper */
    className?: string;
}
declare function BrandColorPicker({ value, onChange, label, hint, error, disabled, className, }: BrandColorPickerProps): react_jsx_runtime.JSX.Element;
declare namespace BrandColorPicker {
    var displayName: string;
}

/**
 * Shared lead-team composition model — see audit
 * DISCOVERED-HR-TEAM-COMPOSITION-MODEL-041626.md
 *
 * Display vocabulary (TeamRole) is intentionally semantic and decoupled from
 * the apps' Prisma `Agent.role` enum (AgentRole). Use `agentRoleToTeamRole`
 * to map between them in each app's `getLeadTeam(leadId)` resolver.
 */
type TeamRole = "LOAN_OFFICER" | "REAL_ESTATE_AGENT" | "MANAGING_BROKER" | "SMART_ASSISTANT";
/** Mirror of the Prisma `AgentRole` enum used across consumer-facing apps. */
type AgentRole = "AGENT" | "MLO" | "BROKER";
interface TeamMember {
    role: TeamRole;
    firstName: string;
    lastName: string;
    photoUrl: string | null;
    /** Override avatar initials. When null, derived from first/last name. */
    avatarInitials?: string | null;
    phone: string | null;
    email: string | null;
    brokerage: string | null;
    brokerageLogoUrl: string | null;
    /** Per-member bio override. Falls back to catalog bio when null. */
    bio: string | null;
    nmlsNumber: string | null;
    licenseNumber: string | null;
    /** Whether to render the phone/email contact row (full + compact variants). */
    showContactRow: boolean;
}
interface TeamCopy {
    /** Long title with {firstName} / {lastName} tokens. */
    title: string;
    /** Short title for header/compact rows. No tokens. */
    shortTitle: string;
    /** Long bio with {firstName} / {lastName} tokens. */
    bio: string;
}
/** Tenant-scoped per-role copy overrides. Caller resolves for the active tenant. */
type TeamCopyOverride = Partial<Record<TeamRole, Partial<TeamCopy>>>;
type TeamRosterVariant = "full" | "compact" | "header";

interface TeamMemberCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    member: TeamMember;
    copyOverride?: TeamCopyOverride;
    variant?: TeamRosterVariant;
}
declare function TeamMemberCard({ member, copyOverride, variant, className, ...props }: TeamMemberCardProps): react_jsx_runtime.JSX.Element;

interface TeamRosterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
    roster: TeamMember[];
    copyOverride?: TeamCopyOverride;
    variant?: TeamRosterVariant;
    /** Heading rendered above the list. Pass null to suppress. */
    heading?: string | null;
}
declare function TeamRoster({ roster, copyOverride, variant, heading, className, ...props }: TeamRosterProps): react_jsx_runtime.JSX.Element | null;

type DialPath = "softphone" | "tel";
interface DialButtonProps {
    /** Lead the call belongs to. Passed to onDial. */
    leadId: string;
    /** E.164 or display-formatted phone number. Powers tel: fallback href. */
    phoneNumber: string;
    /** Optional phoneId for multi-phone leads. Defaults to "primary". */
    phoneId?: string;
    /**
     * Consumer-injected dial dispatcher. When present AND `entitled === true`,
     * click is intercepted and onDial is invoked instead of native tel: navigation.
     * When undefined / null / entitled !== true, the click falls through to the
     * native <a href="tel:..."> behavior.
     *
     * Rello-side consumers wire `useSoftphone().makeCall` here.
     * HH-side / non-Rello consumers leave undefined → tel: fallback.
     *
     * Per Rello-UI anti-pattern (no business logic): this component does NOT
     * fetch entitlement state, does NOT import useSoftphone, does NOT read env.
     * All dispatch + entitlement state is consumer-injected.
     */
    onDial?: (leadId: string, phoneOverride: {
        phoneId: string;
        number: string;
    }) => Promise<void> | void;
    /**
     * Tri-state entitlement signal. `true` → onDial path (if onDial provided).
     * `false` / `null` / `undefined` → tel: fallback. `null` is the
     * "checking" state consumers may pass while their entitlement read is
     * in-flight; it behaves identically to false (tel: fallback) so the button
     * is never inert.
     */
    entitled?: boolean | null;
    /** Override the tel: href if consumer wants a custom URI scheme. */
    fallbackHref?: string;
    /** Fires post-dispatch with which path was taken. Both branches call it. */
    onContactInitiated?: (path: DialPath) => void;
    /** Button label. Default "Call". */
    children?: React.ReactNode;
    /** Defaults to `Call ${phoneNumber}`. */
    ariaLabel?: string;
    /** Disable the button entirely (e.g., DNC scrubbed). */
    disabled?: boolean;
    /** Pass-through className for layout. */
    className?: string;
}
declare const DialButton: React.ForwardRefExoticComponent<DialButtonProps & React.RefAttributes<HTMLAnchorElement>>;

interface ErrorBannerProps extends React.HTMLAttributes<HTMLDivElement> {
    message?: string;
    headline?: string;
    onRetry?: () => void;
    reason?: string;
    retryLabel?: string;
}
declare function ErrorBanner({ message, headline, onRetry, reason, retryLabel, className, ...props }: ErrorBannerProps): react_jsx_runtime.JSX.Element;

interface MultiFeedbackOption {
    key: string;
    label: string;
    requiresCorrectionText?: boolean;
    icon?: React.ReactNode;
}
type MultiFeedbackVariant = "default" | "compact" | "inline";
interface MultiFeedbackWidgetProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
    prompt?: string;
    options: ReadonlyArray<MultiFeedbackOption>;
    onSelect: (key: string, correctionText?: string) => void;
    variant?: MultiFeedbackVariant;
    disabled?: boolean;
    thanksLabel?: string;
}
declare function MultiFeedbackWidget({ prompt, options, onSelect, variant, disabled, thanksLabel, className, ...props }: MultiFeedbackWidgetProps): react_jsx_runtime.JSX.Element;

interface SessionRetryBannerProps extends React.HTMLAttributes<HTMLDivElement> {
    message: string;
    headline?: string;
    onRetry: () => void;
    visible?: boolean;
    retryLabel?: string;
}
declare function SessionRetryBanner({ message, headline, onRetry, visible, retryLabel, className, ...props }: SessionRetryBannerProps): react_jsx_runtime.JSX.Element | null;

interface VoiceCorpusSample {
    id: string;
    content: string;
    wordCount: number;
}
interface VoiceCorpusInputProps extends React.HTMLAttributes<HTMLDivElement> {
    samples: ReadonlyArray<VoiceCorpusSample>;
    onAdd: (content: string) => void;
    onRemove: (id: string) => void;
    minSamples?: number;
    maxSamples?: number;
    acceptFileUpload?: boolean;
    acceptedFileTypes?: ReadonlyArray<string>;
    placeholder?: string;
    minWordsPerSample?: number;
}
declare function countWords(text: string): number;
declare function VoiceCorpusInput({ samples, onAdd, onRemove, minSamples, maxSamples, acceptFileUpload, acceptedFileTypes, placeholder, minWordsPerSample, className, ...props }: VoiceCorpusInputProps): react_jsx_runtime.JSX.Element;

interface WizardStep {
    id: string;
    label: string;
    description?: string;
    allowSkip?: boolean;
}
type WizardAutosaveStatus = "idle" | "saving" | "saved" | "error";
interface WizardShellProps {
    steps: ReadonlyArray<WizardStep>;
    currentStep: number;
    onStepChange: (nextStep: number) => void;
    onComplete: () => void;
    autosaveStatus?: WizardAutosaveStatus;
    children: React.ReactNode;
    backLabel?: string;
    continueLabel?: string;
    skipLabel?: string;
    completeLabel?: string;
    disableContinue?: boolean;
    className?: string;
}
declare function WizardShell({ steps, currentStep, onStepChange, onComplete, autosaveStatus, children, backLabel, continueLabel, skipLabel, completeLabel, disableContinue, className, }: WizardShellProps): react_jsx_runtime.JSX.Element;

interface RelloUpsellNudgeProps extends React.HTMLAttributes<HTMLElement> {
    /** Stable seam identifier — bound to telemetry namespace at the consumer wrapper. */
    seam: string;
    /** Headline copy (one short line). May carry `{{monthlyPrice}}` / `{{roiCopy}}`. */
    headline: string;
    /** Body copy explaining the Rello-tier capability. May carry `{{monthlyPrice}}` / `{{roiCopy}}`. */
    body: string;
    /** CTA text — defaults to "Upgrade to <PLATFORM_BRAND.name>". May carry tokens; falls back to the default only if substitution empties it (an explicit "" stays empty). */
    ctaLabel?: string;
    /** Click handler — consumer fires `clicked` telemetry then navigates to upgrade flow. */
    onClick: () => void;
    /** Dismiss handler — consumer fires `dismissed` telemetry and hides the nudge. */
    onDismiss: () => void;
    /** Optional left-icon slot. */
    icon?: React.ReactNode;
    /**
     * Display-ready monthly price from Rello's pricing config (e.g. "$199"),
     * substituted for `{{monthlyPrice}}`. Never typed in this package. When it
     * is missing, blank or carries no non-zero digit, the sentence that uses it
     * is omitted; the nudge still renders.
     */
    monthlyPrice?: string | null;
    /** Per-seam ROI line from Rello's config, substituted for `{{roiCopy}}`. Missing → its sentence is omitted. */
    roiCopy?: string | null;
    /**
     * The 5th telemetry event. Fires at most once per mount, when the pointer
     * or keyboard focus has stayed on the nudge for 3 seconds, or when the
     * detail panel is first expanded. The consumer fires
     * `<spoke>.upsell.<seam>.engaged`.
     */
    onEngaged?: () => void;
    /** Optional detail panel behind a disclosure toggle. Expanding it counts as `engaged`. */
    details?: React.ReactNode;
    /** Label of the detail toggle — defaults to "How it works". */
    detailsLabel?: string;
}
declare function RelloUpsellNudge({ seam, headline, body, ctaLabel, onClick, onDismiss, icon, monthlyPrice, roiCopy, onEngaged, details, detailsLabel, className, onKeyDown, onMouseEnter, onMouseLeave, onFocus, onBlur, ...props }: RelloUpsellNudgeProps): react_jsx_runtime.JSX.Element;

/**
 * Trial countdown arithmetic. Pure and server-safe (root entry), so a spoke
 * can decide in a server component whether to mount the banner at all, and
 * so the banner's thresholds are tested without a DOM.
 *
 * ANSWERS Q-CS-12: days, then hours inside the last 24 hours, then minutes
 * inside the last hour; the last 48 hours are urgent.
 */
type TrialEndsAtInput = Date | string | number | null | undefined;

interface TrialCountdownBannerProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
    /**
     * When the trial ends: `EntitlementCheck.trialEndsAt` from Rello. A Date,
     * an ISO string or epoch ms. No trial (null/undefined), an unreadable
     * value, or a trial that has ended renders nothing.
     */
    trialEndsAt: TrialEndsAtInput;
    /** Fires once per mount, the first time the banner is visible (`trial-banner.shown`). */
    onShown?: () => void;
    /** Upgrade destination (usually the spoke's `/upgrade` page). Renders the CTA as a link. */
    ctaHref?: string;
    /** Fires on CTA click (`trial-banner.clicked`). With no `ctaHref` the CTA is a button. */
    onCtaClick?: () => void;
    /** CTA text — defaults to "Upgrade to <PLATFORM_BRAND.name>". */
    ctaLabel?: string;
}
/**
 * Full-width strip for the very top of a spoke's agent/MLO chrome during an
 * active Rello trial (ANSWERS Q-CS-12). Shows days left, then hours inside
 * the last 24 hours, then minutes inside the last hour; the last 48 hours
 * carry a warning icon and an error-tinted accent. It disappears by itself
 * when the trial ends. The spoke decides where it mounts (never on
 * lead-facing routes); this component only decides what the clock says.
 */
declare function TrialCountdownBanner({ trialEndsAt, onShown, ctaHref, onCtaClick, ctaLabel, className, style, ...props }: TrialCountdownBannerProps): react_jsx_runtime.JSX.Element | null;

/**
 * Trial-start outcome contract for `<TrialStartModal>`. Pure types,
 * server-safe (root entry).
 *
 * The modal is transport-agnostic: it never calls Rello. The spoke's
 * `onConfirm` calls Rello's `POST /api/v1/billing/trial-start` and maps the
 * response to one of these:
 *
 *   2xx                     → { status: "started", trialEndsAt }
 *   409 (one trial per tenant lifetime) → { status: "already-used", trialEndsAt: <existing end> }
 *   a known refusal         → { status: "error", message? }   (or reject / throw)
 *   an outcome nobody knows → { status: "unknown", message? }  (v2.39.0)
 *
 * "unknown" is for a request that may or may not have started the trial: the
 * response was lost or timed out, a gateway 5xx, or Rello said it could not
 * tell. The modal says "We couldn't confirm whether your trial started." and
 * offers "Check my plan", which calls `onConfirm` again: the spoke should read
 * the tenant's plan FIRST on that call and post a new start only when the plan
 * says the tenant is definitely not entitled (the platform's send rule: after
 * an unknown outcome, read the provider's record before any retry).
 *
 * A rejected or thrown `onConfirm`, or a value that is none of the four, is
 * shown as the error state with a retry. It is never shown as a success.
 */
type TrialStartEndsAt = Date | string | number | null | undefined;
interface TrialStartStarted {
    status: "started";
    /** New trial end, when Rello returns it. Missing/unreadable → the date sentence is omitted. */
    trialEndsAt?: TrialStartEndsAt;
}
interface TrialStartAlreadyUsed {
    status: "already-used";
    /** The EXISTING trial's end date from the 409 body. Missing/unreadable → the date sentence is omitted. */
    trialEndsAt?: TrialStartEndsAt;
}
interface TrialStartError {
    status: "error";
    /** Shown after "We couldn't start your trial." Defaults to a connection hint. */
    message?: string;
}
interface TrialStartUnknown {
    status: "unknown";
    /** Shown after "We couldn't confirm whether your trial started." Defaults to a check-your-plan hint. */
    message?: string;
}
type TrialStartResult = TrialStartStarted | TrialStartAlreadyUsed | TrialStartError | TrialStartUnknown;

interface TrialStartModalProps {
    /** Controlled open state. */
    open: boolean;
    /** Called on Escape, outside click, "Not now", "Close" and "Done". The spoke sets `open` false. */
    onClose: () => void;
    /**
     * Starts the trial. The spoke wires this to Rello's
     * `POST /api/v1/billing/trial-start` and maps the response to a
     * `TrialStartResult` (see ./types). The modal never calls Rello itself.
     * Guarded: it is never called again while a call is in flight.
     */
    onConfirm: () => Promise<TrialStartResult>;
    /** Where "Upgrade to Rello" goes when the trial was already used (409). */
    upgradeHref: string;
    /** Label of the 409 upgrade link — defaults to "Upgrade to <PLATFORM_BRAND.name>". */
    upgradeLabel?: string;
    /** Dialog title and accessible name — defaults to "Start your 14-day free trial". */
    title?: string;
    /** Confirm-step copy (spoke-substituted, e.g. the lead's name). */
    description?: React.ReactNode;
    /** Confirm button — defaults to "Start trial". */
    confirmLabel?: string;
    /** Cancel button — defaults to "Not now". */
    cancelLabel?: string;
    /** Optional deep link shown after success, e.g. "Open Pathfinder Pro intake". */
    successAction?: {
        label: string;
        href: string;
        onClick?: () => void;
    };
    /**
     * Every outcome, including one that lands after the modal unmounted (the
     * trial still started on Rello's side). The spoke refreshes entitlement
     * and fires its own telemetry here.
     */
    onResult?: (result: TrialStartResult) => void;
    className?: string;
}
/**
 * Confirm-to-start modal for a Rello trial (ANSWERS Q-CS-7): explicit
 * confirmation, no auto-enroll. States: confirm → pending → started |
 * already used (409, with the existing end date and an upgrade link) |
 * error with retry | unknown (v2.39.0: the spoke cannot tell whether the trial
 * started; "Check my plan" calls onConfirm again so the spoke reads the plan
 * before any new start request).
 */
declare function TrialStartModal({ open, onClose, onConfirm, upgradeHref, upgradeLabel, title, description, confirmLabel, cancelLabel, successAction, onResult, className, }: TrialStartModalProps): react_jsx_runtime.JSX.Element;

interface UpgradeMenuItemProps {
    /** The spoke's own upgrade page, e.g. "/upgrade". */
    href: string;
    /**
     * Tenant already has Rello. Renders nothing. Required, so the spoke must
     * decide; when its entitlement read fails it passes `true` (the platform's
     * fail-open-as-suppress rule: never show an upgrade to a paying customer).
     */
    isEntitled: boolean;
    /** Rendered inside Rello's chrome (`x-rello-embed`). Renders nothing. */
    isEmbed: boolean;
    /** Label — defaults to "Upgrade". */
    label?: string;
    /** Fires on click (`menu-item.clicked`). */
    onClick?: () => void;
    /** Fires once per mount, the first time the item is visible (`menu-item.shown`). */
    onShown?: () => void;
    /** The spoke is on the upgrade page now: sets `aria-current="page"`. */
    active?: boolean;
    /** Hide the leading icon. */
    hideIcon?: boolean;
    className?: string;
}
/**
 * Always-on "Upgrade" item for a spoke's primary nav (ANSWERS Q-CS-11),
 * right-aligned beside the avatar menu by the spoke. No earned-attention,
 * 14-day or dismiss rules: only entitled and embed mode hide it. The spoke
 * also leaves it out of lead-facing routes.
 */
declare function UpgradeMenuItem({ href, isEntitled, isEmbed, label, onClick, onShown, active, hideIcon, className, }: UpgradeMenuItemProps): react_jsx_runtime.JSX.Element | null;

interface CardTooltipIconProps {
    /** Single-sentence tooltip body. When empty string, the component renders nothing. */
    text: string;
    /** Optional placement override; defaults to "top". */
    placement?: "top" | "bottom" | "left" | "right";
    /** Optional accessible-label override for screen readers; defaults to "More info". */
    ariaLabel?: string;
    /** Optional className passthrough on the trigger button (NOT the popover). */
    className?: string;
}
declare function CardTooltipIcon({ text, placement, ariaLabel, className, }: CardTooltipIconProps): React.ReactElement | null;
declare namespace CardTooltipIcon {
    var displayName: string;
}
interface CardTooltipProps {
    /** Single-sentence tooltip body. When empty string, the wrapper renders children only (no icon). */
    text: string;
    /** Optional placement override; defaults to "top". */
    placement?: "top" | "bottom" | "left" | "right";
    /** Optional accessible-label override for screen readers; defaults to "More info". */
    ariaLabel?: string;
    /** Card content wrapped by this tooltip wrapper. */
    children: React.ReactNode;
}
declare function CardTooltip({ text, placement, ariaLabel, children, }: CardTooltipProps): React.ReactElement;
declare namespace CardTooltip {
    var displayName: string;
}

/**
 * SpendPanel — the shared, revenue-only per-app billing panel
 * (PER-APP-BILLING-PANELS CR-2). Every spoke mounts this thin component,
 * feeding it `billing.getUsageSummary(relloTenantId)`.
 *
 * Contract (ANSWERS.md):
 * - DL1 revenue-only: renders `revenueCents`/`totalRevenueCents` only — there
 *   is no cost/margin field on the data and none is shown.
 * - DL3 allotment bars: a usage bar per metric with a finite plan quota,
 *   flipping to an overage treatment when `used > included`.
 * - DL4 portal link: a "Manage billing" button shown only when
 *   `portalAvailable`, wired to `onManageBilling`.
 * - DL6 never hide: the panel always renders. When there's no usage at all it
 *   shows a friendly zero-state, not nothing.
 */
interface SpendPanelProps {
    /** The summary from `@rello-platform/billing-client` getUsageSummary. */
    data: BillingUsageSummary;
    /**
     * Portal link handler (DL4). The "Manage billing" button is only rendered
     * when `data.portalAvailable` is true AND this handler is provided.
     */
    onManageBilling?: () => void;
    className?: string;
}
declare function SpendPanel({ data, onManageBilling, className }: SpendPanelProps): react_jsx_runtime.JSX.Element;

interface UnderlineTab {
    /** Lowercase-hyphenated slug; typically written to ?tab= URL state by the
     *  caller. */
    id: string;
    label: string;
    /** Optional leading icon (e.g. iconoir-react component). */
    icon?: React.ReactNode;
    /** Optional badge count, e.g. Milo Review (N). Rendered only when > 0. */
    count?: number;
    /** Conditional gate — preferred over caller-side filtering. */
    hidden?: boolean;
    /** Optional disabled state (e.g. flag-off path). */
    disabled?: boolean;
    /** When provided, the tab renders as `<Link href={href} scroll={false}>`
     *  so right-click / middle-click / cmd-click open in a new tab. When absent,
     *  the tab renders as `<button>` and invokes `onChange(id)` on click. */
    href?: string;
    /** Pairs with `href`. When true, the rendered Link uses `replace` semantics
     *  (router.replace) — preserves the browser-history-skip pattern for tab
     *  surfaces that don't want each tab visit to push a history entry. */
    replace?: boolean;
    /** Locked (HI-05): the tab still shows and stays reachable by Tab and Enter,
     *  but it is never a link and never becomes the active tab. It renders
     *  `LockedBadge` with `lockedLabel`, and a click (or Enter / Space) fires
     *  `onLockedClick` instead of `onChange`. Arrow keys skip it. Default false. */
    locked?: boolean;
    /** Text of the badge on a locked tab, also read by assistive tech, e.g.
     *  "Part of full <brand>" (the spoke passes its own copy). Default "Locked". */
    lockedLabel?: string;
    /** Fires when a locked tab is clicked or activated from the keyboard. */
    onLockedClick?: () => void;
    /** The setup guide's mark (Home Insight setup guide U0; pattern `data-guide="tab:<tab>"`). Rendered as
     *  `data-guide="<guideKey>"` on the tab itself (the `role="tab"` element a click lands on), whether it is a link, a
     *  button, locked or disabled. Absent or empty: no attribute is rendered and the markup is unchanged. */
    guideKey?: string;
}
interface UnderlineTabBarProps {
    tabs: UnderlineTab[];
    activeTab: string;
    /** Caller wires URL state (router.replace) when tabs are button-mode, OR
     *  fires analytics side-effects on click in either mode. Optional because
     *  pure Link-mode consumers (e.g. nested-route hub tab bars) delegate
     *  navigation to next/link and omit this prop. */
    onChange?: (id: string) => void;
    /** Required for tablist a11y per WAI-ARIA tabs pattern. */
    ariaLabel: string;
    className?: string;
}
declare function UnderlineTabBar({ tabs, activeTab, onChange, ariaLabel, className, }: UnderlineTabBarProps): react_jsx_runtime.JSX.Element;

/**
 * Upsell telemetry vocabulary. Pure data, server-safe (root entry).
 *
 * ANSWERS Q-CS-5: five events per seam. The component reports `engaged`
 * (`onEngaged`), `dismissed` (`onDismiss`) and `clicked` (`onClick`); the
 * spoke's wrapper reports `shown` when it mounts the nudge; Rello's
 * trial-start / upgrade handler emits `converted`. Signal types are
 * `<spoke>.upsell.<seam>.<event>`, typed with `UpsellEvent` so the event half
 * cannot be misspelled.
 */
declare const UPSELL_EVENTS: readonly ["shown", "engaged", "dismissed", "clicked", "converted"];
type UpsellEvent = (typeof UPSELL_EVENTS)[number];

/**
 * The locked-feature call to action, shared by LockedFeatureBanner and LockedFeatureDialog (v2.43.0).
 * Exactly one target: a link (`href`, optional `onClick` alongside it) or a handler (`onClick`). The spoke owns what it
 * does (start a trial, open a page); these components never start anything themselves.
 */
type LockedPrimaryAction = {
    label: string;
    href: string;
    onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
} | {
    label: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
    href?: undefined;
};
/** "Learn more": always a link that opens in a new tab (`rel="noopener noreferrer"`). */
interface LockedLearnMore {
    label: string;
    href: string;
    /**
     * Screen-reader-only words after the label, telling the reader it opens a new tab. Defaults to
     * "(opens in a new tab)"; pass "" to omit.
     */
    newTabHint?: string;
}
/** Telemetry callback: one of the shared UPSELL_EVENTS plus the seam the spoke gave. */
type LockedOnEvent = (event: UpsellEvent, seam: string) => void;

type LockedFeatureBannerVariant = "page" | "section" | "card";
interface LockedFeatureBannerProps {
    /** Bold lead, e.g. "<Feature> is part of <plan>". Every word is the spoke's. */
    title: string;
    /** One value sentence after the title. */
    body: React.ReactNode;
    /** "page": over a whole locked page; "section": over one section; "card": inside a narrow card (buttons stack). */
    variant: LockedFeatureBannerVariant;
    /** The call to action (a link or a handler). */
    primary: LockedPrimaryAction;
    /** Optional "Learn more" link; opens in a new tab. */
    learnMore?: LockedLearnMore;
    /** Stable seam id the spoke binds to its telemetry namespace. */
    seam: string;
    /**
     * UPSELL_EVENTS: `shown` once per mount, the first time the banner is in view (on mount where
     * IntersectionObserver is unavailable); `clicked` on the primary button or "Learn more".
     */
    onEvent?: LockedOnEvent;
    className?: string;
}
/**
 * Cream banner over a locked page, section or card (PFP GATEWAY D58–D60). Says the feature is part of a bigger plan,
 * with a primary action and an optional "Learn more". Carries no product words, prices or routes of its own.
 */
declare function LockedFeatureBanner({ title, body, variant, primary, learnMore, seam, onEvent, className }: LockedFeatureBannerProps): react_jsx_runtime.JSX.Element;

type LockedBadgeSize = "sm" | "md";
interface LockedBadgeProps {
    /** Visible text and the accessible name, e.g. the plan or add-on that unlocks the item. */
    label: string;
    size: LockedBadgeSize;
    className?: string;
}
/**
 * Small lock + label marking a locked menu item, card or section (PFP GATEWAY D58–D60). Display only: not a control.
 * The lock is decorative (aria-hidden); the label is what assistive tech reads.
 */
declare function LockedBadge({ label, size, className }: LockedBadgeProps): react_jsx_runtime.JSX.Element;

interface LockedFeatureDialogProps {
    /** Controlled open state. */
    open: boolean;
    /** Escape, the close button and a backdrop click all call this; the spoke sets `open` false. */
    onClose: () => void;
    /** Small line above the title. */
    eyebrow?: string;
    /** Dialog title; also its accessible name (aria-labelledby). */
    title: string;
    body: React.ReactNode;
    primary: LockedPrimaryAction;
    learnMore?: LockedLearnMore;
    /** Stable seam id the spoke binds to its telemetry namespace. */
    seam: string;
    /**
     * UPSELL_EVENTS: `shown` each time it opens, `clicked` on the primary button or "Learn more",
     * `dismissed` when closed by Escape, the close button or the backdrop.
     */
    onEvent?: LockedOnEvent;
    /** Accessible name of the close button. Defaults to "Close". */
    closeLabel?: string;
    className?: string;
}
/**
 * The locked-action modal (PFP GATEWAY D58–D60): opened from a locked menu item or quick action. role=dialog,
 * aria-modal, aria-labelledby the title; Escape, × and backdrop close; focus is trapped inside and returned to the
 * element that opened it. Carries no product words, prices or routes of its own.
 */
declare function LockedFeatureDialog({ open, onClose, eyebrow, title, body, primary, learnMore, seam, onEvent, closeLabel, className, }: LockedFeatureDialogProps): react_jsx_runtime.JSX.Element;

type PreviewFrameMode = "sample" | "greyed";
interface PreviewFrameProps {
    children: React.ReactNode;
    /**
     * "sample" (default): a sample-data preview of a locked page. It stays explorable (tabs, expanders and links work),
     * but its form controls are read-only, and trying to change one shows `blockedHint`.
     * "greyed": a dimmed, non-interactive picture (no names or numbers). Its content is hidden from assistive tech
     * and cannot take focus; the banner above it is the accessible text.
     */
    mode?: PreviewFrameMode;
    /** "sample" only: a small label over the preview (e.g. that the data is a sample). The frame is described by it. */
    sampleLabel?: string;
    /** "sample" only: the line shown when a viewer tries to change a value. */
    blockedHint?: string;
    /** "sample" only: called whenever a change is blocked, with the control the viewer tried to change. */
    onBlockedInteract?: (target: HTMLElement) => void;
    className?: string;
}
/** How long the blocked hint stays up. */
declare const PREVIEW_BLOCKED_HINT_MS = 2600;
/**
 * Wraps a preview under a locked-feature banner (PFP GATEWAY D60 / K-747; Rello Home Insight uses "greyed").
 * Carries no words of its own: every string is a prop.
 */
declare function PreviewFrame({ children, mode, sampleLabel, blockedHint, onBlockedInteract, className }: PreviewFrameProps): react_jsx_runtime.JSX.Element;

interface SetupProgressStep {
    /** Stable id (the React key). */
    id: string;
    /** What to set up. */
    label: string;
    /** Where in the app the data is saved. */
    where: string;
    /** What makes it count as done, in plain words. */
    rule: string;
    /** Read from saved data by the spoke. Only `true` counts. Never set by a click here. */
    done: boolean;
    /** Link to where the data is saved. */
    href: string;
}
interface SetupProgressCardProps {
    title: string;
    steps: SetupProgressStep[];
    /** A smaller card (e.g. on a home page): the step list without the where/rule lines. */
    compact?: boolean;
    /** Render nothing once every step is done. Default true. */
    hideWhenComplete?: boolean;
    /** The progress line. Defaults to "N of M done". */
    progressText?: (done: number, total: number) => string;
    /** Accessible name of a done step's mark. Defaults to "done". */
    doneLabel?: string;
    /** Accessible name of a not-done step's mark. Defaults to "not done". */
    notDoneLabel?: string;
    className?: string;
}
/**
 * "Get set up N of M" (PFP GATEWAY D58–D60). There is deliberately NO toggle or onCheck prop (Kelly, K-750): a step
 * is done only when the spoke reads its data saved in its place. Each step is a link to that place; its mark is a
 * status (role="img"), never a control.
 */
declare function SetupProgressCard({ title, steps, compact, hideWhenComplete, progressText, doneLabel, notDoneLabel, className, }: SetupProgressCardProps): react_jsx_runtime.JSX.Element | null;

/**
 * DropdownMenu (v2.44.0) — a menu of actions behind a button, on Radix DropdownMenu.
 *
 * Keyboard is Radix's: Enter / Space / ArrowDown open with focus on the first item; arrows move
 * (looping), Home / End jump, typing a letter jumps to the matching item, Escape closes and
 * focus returns to the trigger. The content uses Select's content surface (see
 * `lib/floating-surface.ts`) so the two look alike.
 *
 * Locked items: pass `disabledReason` (or `disabled`). The item is `aria-disabled`, its reason
 * is shown as text under the label and is the item's accessible description, and selecting it
 * does nothing. Following the WAI-ARIA menu pattern, a locked item stays focusable so a
 * keyboard or screen-reader user can reach it and hear why it is locked; that is why the lock
 * is enforced here rather than by Radix's own `disabled`, which removes the item from the
 * focus order.
 */
declare const DropdownMenu: React.FC<DropdownMenuPrimitive.DropdownMenuProps>;
declare const DropdownMenuGroup: React.ForwardRefExoticComponent<DropdownMenuPrimitive.DropdownMenuGroupProps & React.RefAttributes<HTMLDivElement>>;
declare const DropdownMenuPortal: React.FC<DropdownMenuPrimitive.DropdownMenuPortalProps>;
type DropdownMenuTriggerProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>;
declare const DropdownMenuTrigger: React.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuTriggerProps & React.RefAttributes<HTMLButtonElement>, "ref"> & React.RefAttributes<HTMLButtonElement>>;
type DropdownMenuContentProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>;
declare const DropdownMenuContent: React.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuContentProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
type DropdownMenuItemProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    /**
     * Why this action is unavailable, shown under the label. Setting it locks the item:
     * `aria-disabled`, the reason as its accessible description, and selecting it does nothing.
     * An empty or whitespace-only string is treated as no reason.
     */
    disabledReason?: string;
};
declare const DropdownMenuItem: React.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuItemProps & React.RefAttributes<HTMLDivElement>, "ref"> & {
    /**
     * Why this action is unavailable, shown under the label. Setting it locks the item:
     * `aria-disabled`, the reason as its accessible description, and selecting it does nothing.
     * An empty or whitespace-only string is treated as no reason.
     */
    disabledReason?: string;
} & React.RefAttributes<HTMLDivElement>>;
type DropdownMenuLabelProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>;
declare const DropdownMenuLabel: React.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuLabelProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
type DropdownMenuSeparatorProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>;
declare const DropdownMenuSeparator: React.ForwardRefExoticComponent<Omit<DropdownMenuPrimitive.DropdownMenuSeparatorProps & React.RefAttributes<HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;

/**
 * Popover (v2.44.0) — a small non-modal panel anchored to a trigger, on Radix Popover.
 * For editors that hold controls (a Checkbox list, a Select, an Input), e.g. a filter chip.
 *
 * Behaviour is Radix's: Escape and a click outside close it; on open focus moves to the first
 * focusable control inside; on close focus returns to the trigger. A Select or menu opened
 * from inside does not count as "outside".
 *
 * Name it: pass `aria-label` (or `aria-labelledby`) to PopoverContent, since it is announced as
 * a dialog. It keeps a 16px gutter from the viewport edge (`collisionPadding`) and caps its own
 * width and height to the room Radix measures inside that gutter, so it never runs off a 390px
 * screen.
 */
declare const Popover: React.FC<PopoverPrimitive.PopoverProps>;
declare const PopoverAnchor: React.ForwardRefExoticComponent<PopoverPrimitive.PopoverAnchorProps & React.RefAttributes<HTMLDivElement>>;
declare const PopoverClose: React.ForwardRefExoticComponent<PopoverPrimitive.PopoverCloseProps & React.RefAttributes<HTMLButtonElement>>;
type PopoverTriggerProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>;
declare const PopoverTrigger: React.ForwardRefExoticComponent<Omit<PopoverPrimitive.PopoverTriggerProps & React.RefAttributes<HTMLButtonElement>, "ref"> & React.RefAttributes<HTMLButtonElement>>;
type PopoverContentProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    /** Show an × close button in the top-right corner. Default true. */
    showCloseButton?: boolean;
    /** Accessible name of the close button. Default "Close". */
    closeLabel?: string;
};
declare const PopoverContent: React.ForwardRefExoticComponent<Omit<PopoverPrimitive.PopoverContentProps & React.RefAttributes<HTMLDivElement>, "ref"> & {
    /** Show an × close button in the top-right corner. Default true. */
    showCloseButton?: boolean;
    /** Accessible name of the close button. Default "Close". */
    closeLabel?: string;
} & React.RefAttributes<HTMLDivElement>>;

interface PhoneInputProps extends Omit<InputProps, "value" | "defaultValue" | "type"> {
    /** E.164 (`+18015550123`) or any US digits; `null` = empty. Omit for an uncontrolled field. */
    value?: string | null;
    defaultValue?: string | null;
    /** Fires on every change: E.164 for a complete US number, `null` otherwise. */
    onValueChange?: (e164: string | null) => void;
}
/**
 * US phone number, formatted as you type: `(801) 555-0123`. Letters and symbols
 * are dropped (typed or pasted); a leading country code 1 is accepted. Emits
 * E.164. Label via `label` or `aria-label`; 44 px tall; numeric phone keypad.
 */
declare const PhoneInput: React.ForwardRefExoticComponent<PhoneInputProps & React.RefAttributes<HTMLInputElement>>;

interface DateInputProps extends Omit<InputProps, "value" | "defaultValue" | "type"> {
    /** ISO date (`2026-12-31`); `null` = empty. Omit for an uncontrolled field. */
    value?: string | null;
    defaultValue?: string | null;
    /** Fires on every change: the ISO date for a real calendar date, `null` otherwise. */
    onValueChange?: (isoDate: string | null) => void;
    /** Shown when the date is complete but impossible, or left incomplete. Default "Enter a real date as MM/DD/YYYY". */
    invalidMessage?: string;
}
/**
 * Date typed as `MM/DD/YYYY` (slashes added as you type; letters dropped). Emits
 * an ISO date, or `null` for an impossible or partial date, which also shows
 * `invalidMessage` (at once when all 8 digits are in, otherwise on blur). A
 * consumer `error` always wins. Label via `label` or `aria-label`; 44 px tall.
 */
declare const DateInput: React.ForwardRefExoticComponent<DateInputProps & React.RefAttributes<HTMLInputElement>>;

interface EmailInputProps extends Omit<InputProps, "value" | "defaultValue" | "type"> {
    value?: string | null;
    defaultValue?: string | null;
    /** Fires on every change: the trimmed, lowercased address, `null` when empty. */
    onValueChange?: (email: string | null) => void;
}
/**
 * Email address, lowercased as you type; spaces are dropped (an address has
 * none). Emits the normalized address or `null`. It does not judge whether the
 * address exists; the spoke does. Label via `label` or `aria-label`; 44 px tall.
 */
declare const EmailInput: React.ForwardRefExoticComponent<EmailInputProps & React.RefAttributes<HTMLInputElement>>;

interface UrlInputProps extends Omit<InputProps, "value" | "defaultValue" | "type"> {
    value?: string | null;
    defaultValue?: string | null;
    /** Fires on every change: the URL with a scheme (`https://` added when none), `null` when empty. */
    onValueChange?: (url: string | null) => void;
}
/**
 * Web address. Spaces are dropped as you type; on blur `https://` is added when
 * no scheme was typed (an `http://` the person typed is kept). Emits the URL or
 * `null`. Label via `label` or `aria-label`; 44 px tall.
 */
declare const UrlInput: React.ForwardRefExoticComponent<UrlInputProps & React.RefAttributes<HTMLInputElement>>;

interface CurrencyInputProps extends Omit<InputProps, "value" | "defaultValue" | "type"> {
    /** Dollars; `null` = empty. Omit for an uncontrolled field. */
    value?: number | null;
    defaultValue?: number | null;
    /** Fires on every change: dollars (never negative, never NaN), `null` when empty. */
    onValueChange?: (dollars: number | null) => void;
    /** Allow cents (two decimals). Default true; false = whole dollars. */
    cents?: boolean;
}
/**
 * US dollar amount, grouped as you type: `$1,234.56`. Digits and one point only
 * (a minus sign is dropped: amounts here are never negative); at most two
 * decimals, or none with `cents={false}`. Emits a number or `null`. Label via
 * `label` or `aria-label`; 44 px tall; decimal keypad.
 */
declare const CurrencyInput: React.ForwardRefExoticComponent<CurrencyInputProps & React.RefAttributes<HTMLInputElement>>;

interface PercentInputProps extends Omit<InputProps, "value" | "defaultValue" | "type" | "min" | "max" | "rightIcon"> {
    /** Percent as a number (`7.25` for 7.25%); `null` = empty. Omit for an uncontrolled field. */
    value?: number | null;
    defaultValue?: number | null;
    /** Fires on every change: the number when it is within [min, max], `null` otherwise. */
    onValueChange?: (percent: number | null) => void;
    /** Default 0. */
    min?: number;
    /** Default 100. */
    max?: number;
    /** Decimal places allowed. Default 3 (e.g. 6.875). */
    decimals?: number;
    /** Shown when the number is outside [min, max]. Default "Enter a number from {min} to {max}". */
    rangeMessage?: string;
}
/**
 * Percentage typed as a plain number with a `%` sign beside it. Digits and one
 * point only; emits the number, or `null` when empty or outside [min, max]
 * (which also shows `rangeMessage`; a consumer `error` wins). Label via `label`
 * or `aria-label`; 44 px tall; decimal keypad.
 */
declare const PercentInput: React.ForwardRefExoticComponent<PercentInputProps & React.RefAttributes<HTMLInputElement>>;

/**
 * The Setup Guide's data contract (v2.48.0, PFP GATEWAY K-1622).
 *
 * Pure types and helpers. Server-safe: no React, no DOM, no env, so a spoke's API route can parse the saved
 * guide state and pick the next step with the same rules the `<SetupGuide>` component uses
 * (`@rello-platform/ui/client`).
 *
 * The pattern (all apps): PLATFORM-SETUP-GUIDE/PATTERN-SETUP-GUIDE-ALL-APPS-261130.md. The rules this file carries:
 *   R2  a step is done only when its data is saved where it lives. `done` comes from the app; nothing here sets it.
 *   R3  required steps cannot be put off: `nextSetupStep` always comes back to a required step that isn't done.
 *   unknown-is-not-absent: `done: "unknown"` (the app couldn't read it) is never counted as done.
 */
/** Read by the app from its own saved data. `"unknown"` = the app couldn't check (never treated as done or not done). */
type SetupDone = true | false | "unknown";
interface SetupGuideStep {
    /** Stable id. Also the value of `?setup-step=<id>` links. */
    id: string;
    title: string;
    /** Required steps have no "Do this later" (R3). */
    required: boolean;
    /** Where the setting lives. "Take me there" passes this to `onNavigate`. */
    href: string;
    /** `data-guide` keys of the way there, in click order, e.g. `["menu", "nav:settings", "tab:lenders"]`. */
    findPath: string[];
    /** `data-guide` key of the part of the page to fill in, e.g. `"section:lenders"`. */
    section: string;
    coach: {
        /** Where it lives, in plain words ("Lenders are in Settings, in your menu."). */
        find: string;
        /** Why it matters. Shown in the note above the section. */
        tip: string;
        /** The 1–3 things to do there. */
        todo: string[];
    };
    done: SetupDone;
    /**
     * What is still empty, when `done === false`: plain words ("your logo"), or K-1716 an item with the `data-guide` key
     * of its field. Each is a button in the card: it scrolls to the section and focuses that field (no key: the section's
     * first focusable, e.g. another site's editor frame, whose own fields this page can't reach).
     */
    missing?: Array<string | SetupGuideMissing>;
}
/** K-1716: one thing a not-done step still needs. */
interface SetupGuideMissing {
    /** Plain words, written to follow "Still needed:" ("your logo"). */
    label: string;
    /** `data-guide` key of the field to focus. Omitted: the section's first focusable element. */
    field?: string;
}
/** The guide's own per-user state. The app saves it (on the server, against the user) and passes it back in. */
interface SetupGuideState {
    version: 1;
    /** The person pressed "Get set up" (or opened a step). */
    started: boolean;
    /** The step on screen. `null` = not started, or finished. */
    currentStepId: string | null;
    minimized: boolean;
    /** Ids of optional steps put off with "Do this later". */
    later: string[];
    /**
     * S-32 (2703): the person closed the guide before every step was done ("Close the guide", `closeEarly`). Present only
     * as `true`; absent otherwise (never `false`), so a state saved before the field existed is unchanged. While it is set
     * the guide stays hidden (no card, no corner button) until the app's menu reopens it, which clears it.
     */
    closedEarly?: true;
}

/**
 * K-1731: how the guide gets someone to a step's page. "direct" (the default): "Take me there" navigates and nothing in
 * the menu pulses. "menu": the pattern's original Find phase, pulsing `findPath` hop by hop until the section appears.
 */
type SetupGuideWayThere = "direct" | "menu";
/** D-25: what ends a REOPENED guide that is not finished. "minimize" (the default) is today's button; "close" removes it. */
type SetupGuideReopenedExit = "minimize" | "close";
/** D-25: what `onClose` is told. `allDone` is true when every step was done (the X on a finished guide, Q317). */
interface SetupGuideCloseInfo {
    allDone: boolean;
}
/** S-32 (2701): what `closeEarly.onClosed` is told when the person closes a guide that isn't finished. */
interface SetupGuideCloseEarlyInfo {
    /** The ids of the steps that were not done at the close, in the guide's order. */
    unfinishedStepIds: string[];
}
/**
 * S-32 (2701): lets the person close the guide before every step is done. Pass it and, while any step is unfinished,
 * an X ("Close the setup guide") shows on the open card and on the corner button. The X opens a confirm panel that
 * lists `lines[stepId]` for each unfinished step, then `reopenHint`, then "Close the guide" / "Keep setting up".
 */
interface SetupGuideCloseEarly {
    /**
     * Per step id: one line saying what won't work until that step is done. Only unfinished steps are listed, in the
     * guide's order; a step with no line (or a blank one) is left out. Written by the app from each step's real effect.
     */
    lines: Readonly<Record<string, string>>;
    /**
     * The person pressed "Close the guide". Called exactly once per close, after the guide is gone (the card and the
     * corner button). The close itself is saved through `onStateChange` (`closedEarly: true`, 2703), so this is for
     * anything else the app does on it. `onClose({ allDone: false })` is also called once, as for every close. Never
     * throws into the guide: an error is logged.
     */
    onClosed: (info: SetupGuideCloseEarlyInfo) => void;
    /** Where to find the guide again. Default "You can get back to it any time at Menu > Setup guide."; empty → default. */
    reopenHint?: string;
}
interface SetupGuideProps {
    /** The steps this person sees (already filtered by plan and role), each with `done` read from saved data. */
    steps: SetupGuideStep[];
    /** The guide's saved state. Update it in `onStateChange` straight away; save it in the background. */
    state: SetupGuideState;
    onStateChange: (next: SetupGuideState) => void;
    /** "Take me there" (or `wayThereLabel`): go to this step's page. */
    onNavigate: (href: string) => void;
    /** Re-read step progress. Shown as "Retry" on a step the app couldn't check (`done: "unknown"`). */
    onRefresh?: () => void;
    /** Shown above the welcome, as written (e.g. "Rates package"). */
    planLabel?: string;
    /** "Welcome, <firstName>". */
    firstName?: string;
    /** K-1731: "direct" (default) goes straight to the page; "menu" also pulses the way there through the menu. */
    wayThere?: SetupGuideWayThere;
    /**
     * 2686: the words on the way-there button, also used in the card's and the announced "how" line ('"<label>" goes
     * straight to it.'), so a screen reader hears what the button shows. Default "Take me there"; empty or whitespace →
     * the default. Not derived from `wayThere`: PathfinderPro passes "Show me where" (Kelly 2026-12-01).
     */
    wayThereLabel?: string;
    /**
     * D-25: the guide was closed (not minimized): the X on a finished guide (Q317; it was "Close guide" before), the
     * early close's "Close the guide", or a reopened guide whose `reopenedExit` is "close". The guide is already gone when this is called. The app records it so a finished guide
     * stays away on later loads. Never throws into the guide: an error is logged.
     */
    onClose?: (info: SetupGuideCloseInfo) => void;
    /**
     * D-25: set true (from an account-menu item) to open the guide again, whatever its saved state (minimized, finished,
     * closed). Reopened, the card lists every step with its done mark and a link to the page where it lives, and focus
     * moves into it. Leave it out (or false) and the guide behaves exactly as before.
     */
    open?: boolean;
    /** D-25: called with `false` when the reopened guide is dismissed (its button or Escape). Clear `open` here. */
    onOpenChange?: (open: boolean) => void;
    /**
     * D-25: the element to give focus back to when the reopened guide is dismissed, usually the account menu's trigger
     * (the menu item itself is often gone by then). Omitted: the guide remembers what had focus when it was opened,
     * else the most recent focused element that is still on the page.
     */
    openerRef?: React.RefObject<HTMLElement | null>;
    /**
     * D-25: what the button (and Escape) does on a reopened guide that is NOT finished: "minimize" (default, today's
     * behaviour) or "close". A finished guide's button is "Minimize" like any other (Q317); its X closes it.
     */
    reopenedExit?: SetupGuideReopenedExit;
    /**
     * S-32 (2701): opt-in. While any step is unfinished, an X on the card and the corner button closes the guide after a
     * warning (see `SetupGuideCloseEarly`). Leave it out and an unfinished guide has no X: "Minimize", exactly as before.
     * Every step done → "Minimize" and an X that closes at once, no warning, with or without this prop (Q317).
     */
    closeEarly?: SetupGuideCloseEarly;
}
interface SetupGuideLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The `<SetupGuide>`. On a computer it docks in a column beside `children`; on a phone it is the bottom card. */
    guide: React.ReactNode;
    /** The app's page content. It narrows to make room for the column while the guide is open. */
    children?: React.ReactNode;
}
/**
 * Puts the app's content and the Setup guide side by side on a computer, so the guide never covers the page
 * (mockup v6, K-1623). The column is sticky to the top of the scrolling area (`--setup-guide-dock-top`, default
 * 16px) and about 340 px wide (`--setup-guide-dock-width`). It exists only while the guide is open on a computer:
 * minimized, or on a phone, the column goes away and the content takes the full width.
 *
 * Sticky needs no `overflow: hidden/auto` between this wrapper and the element that scrolls.
 */
declare const SetupGuideLayout: React.ForwardRefExoticComponent<SetupGuideLayoutProps & React.RefAttributes<HTMLDivElement>>;
declare function SetupGuide({ steps, state, onStateChange, onNavigate, onRefresh, planLabel, firstName, wayThere, wayThereLabel, onClose, open, onOpenChange, openerRef, reopenedExit, closeEarly, }: SetupGuideProps): react_jsx_runtime.JSX.Element | null;
declare namespace SetupGuide {
    var displayName: string;
}

/**
 * The picked file's type, size and transparency, read from its HEADER BYTES (magic bytes), never from the declared type
 * or the file name. Ported from PathfinderPro's signature image checks (`readImageFacts` in image-checks.ts), JPEG and
 * PNG only: those are the two types both callers accept, and the two whose header gives the size without decoding.
 *
 * Internal to <ImageCropUpload>: exported from neither package entry.
 */
type ImageCropType = "image/jpeg" | "image/png";
interface ImageCropFacts {
    type: ImageCropType;
    width: number;
    height: number;
    /** PNG: an alpha colour type (4 or 6) or a tRNS chunk before the image data. JPEG: always false. */
    hasAlpha: boolean;
}

/**
 * The crop arithmetic, ported from PathfinderPro's email-signature crop dialog (ImageUpload.tsx `cropGeometry`,
 * `clampOffset`, `choiceFrom`) and its normaliser (normalise-image.ts `cropRect`, `destRect`). PFP's two fixed kinds
 * (headshot 400 × 400 JPEG, logo 320 × 80 PNG) become the caller's output size; for those two sizes every number below
 * is PFP's (crop.test.ts carries PFP's own cases).
 *
 * Cropping changes the shape only: it never stretches (one scale for both axes) and adds no detail.
 *
 * Internal to <ImageCropUpload>: exported from neither package entry.
 */

/** The size and kind of image the caller stores. */
interface ImageCropOutput {
    /** Stored width in pixels (a whole number, 1–4096). */
    width: number;
    /** Stored height in pixels (a whole number, 1–4096). */
    height: number;
    /** The shape's word in the window's output line, e.g. "horizontal" → "Output: 320×80px (horizontal)". */
    shape: string;
    /**
     * The stored type. "image/png" (default) keeps transparency and places the crop left-aligned, centred vertically
     * (PFP's logo). "image/jpeg" draws on white at quality 0.9, centred (PFP's headshot).
     */
    type?: ImageCropType;
    /** Draw the crop window as a circle (a headshot shown round). The stored image is still the full rectangle. */
    round?: boolean;
}
interface CropChoice {
    /** Width ÷ height of the crop: the output's shape. */
    aspect: number;
    /**
     * 1 = the largest crop of that shape that fits; up to 3 = a third of that, closer in. Below 1 (only with the window's
     * `allowFitWhole`): the crop is larger than the image on one axis, down to the zoom at which the whole image fits
     * (`fitWholeZoom`); the part of the output the image doesn't cover is left empty.
     */
    zoom: number;
    /**
     * 2688: set (true) by `choiceFrom` only for the window's `allowFitWhole`. It makes the crop use the TRUE output shape
     * (the one the window, the floor and the geometry use), not the [1:4, 8:1] clamp, and allows zoom below 1. Absent →
     * every helper is exactly v2.54.0's.
     */
    fitWhole?: boolean;
    /** The crop's centre as a fraction of the image (0–1 each). */
    centerX: number;
    centerY: number;
}

/**
 * The browser half of the crop: draw the chosen crop into a canvas at the caller's output size and encode it. Ported
 * from PathfinderPro's `canvasNormalise` (email-signature/normalise-image.ts), with PFP's kinds as caller output:
 *
 *   JPEG output → drawn on white (a transparent PNG gets a white background), quality 0.9 (PFP's headshot).
 *   PNG output  → transparent, the crop fitted left-aligned and centred vertically (PFP's logo).
 *
 * Zoomed out below 1 (`allowFitWhole`), the part of the output the image doesn't cover stays empty: transparent in a
 * PNG (nothing is painted), white in a JPEG (the white is painted before the image).
 *
 * The caller's server should still re-check what it receives; this only prepares it.
 *
 * Internal to <ImageCropUpload>: exported from neither package entry.
 */

/**
 * `signal`: the Save's own AbortController, created before this runs. Aborted (the window closed or the field
 * unmounted) → the normaliser stops and rejects with an AbortError; no blob is made for nobody.
 */
type ImageCropNormalise = (src: string, facts: ImageCropFacts, choice: CropChoice, output: ImageCropOutput, signal?: AbortSignal) => Promise<Blob>;

/**
 * D-16a (PFP Gateway bucket 1, pattern rule L24): ONE image upload window for every app. Choose a file → it is checked
 * (type by its bytes, size) BEFORE anything opens → a window shows the image with a crop you can drag, a Zoom slider and
 * the line "Output: <W>×<H>px (<shape>)" → Save hands the cropped, normalised image to the caller; Cancel hands back
 * nothing. Kelly, PFP walk 2026-12-01, of the window this is ported from: "It brings up a window that allows me to see
 * and zoom and recognize if I have a bad logo".
 *
 * Ported from PathfinderPro's email-signature crop dialog (ImageUpload.tsx) and normaliser (normalise-image.ts). The
 * caller sets the output size and shape, the accepted types, the max size, the guidance words (pattern rule L13: the
 * caller's own words, from the caller's own numbers) and the labels.
 *
 * It uploads nothing and calls no network: `onConfirm` receives the File and its size, and the caller stores it.
 *
 * Object URLs: ONE URL exists at a time, for the picked original (the window's preview). It is revoked on Cancel, on
 * Save, on "Upload a different file", on a failed preparation and on unmount. A Save in progress is aborted on unmount
 * and returns nothing.
 */

/** What Save hands the caller: the prepared file, exactly the output size. */
interface ImageCropUploadResult {
    file: File;
    width: number;
    height: number;
    type: ImageCropType;
}
/** Every refusal and failure line. Each has a default; the caller's own words win. */
interface ImageCropUploadMessages {
    /** The file is over `maxBytes`. Default: "The image must be 1 MB or smaller." (from `maxBytes`). */
    tooLarge: string;
    /** The file has no bytes. */
    empty: string;
    /** Not one of the accepted types, by its bytes. Default names the accepted types. */
    wrongType: string;
    /** The declared type disagrees with the bytes (e.g. a JPEG named .png). */
    typeMismatch: string;
    /** An accepted type whose header can't be read. */
    unreadable: string;
    /** The crop couldn't be prepared and the normaliser gave no words of its own. */
    prepareFailed: string;
}
interface ImageCropUploadLabels {
    /** The button that opens the file picker. Default "Choose an image". */
    trigger: string;
    /** The window's accessible name. Default "Move and zoom your image". */
    dialog: string;
    /** Default "Save". */
    save: string;
    /** Shown on Save while the crop is prepared. Default "Preparing…". */
    saving: string;
    /** Default "Cancel". */
    cancel: string;
    /** The zoom slider's label. Default "Zoom". */
    zoom: string;
    /** The button beside the caller's advice. Default "Upload a different file". */
    replace: string;
    /** The crop area's accessible name. Default "Image position. Drag to move it, or use the arrow keys." */
    position: string;
    /**
     * 2686: with `allowFitWhole`, the polite line shown when the image's shape differs from the output's by more than
     * 1.25× either way. Advice only: it never disables Save. Default "This image is a different shape from the space.
     * Zooming out keeps all of it." Optional (2688, GD-4135), so a complete v2.54.0 labels object still compiles.
     */
    shapeAdvice?: string;
}
interface ImageCropUploadProps {
    /** The stored size and shape, e.g. { width: 320, height: 80, shape: "horizontal" }. */
    output: ImageCropOutput;
    /** The cropped, normalised image. Called once per Save, after the window has closed. */
    onConfirm: (result: ImageCropUploadResult) => void | Promise<void>;
    /** The window was closed without saving (Cancel, Escape, a click outside). */
    onCancel?: () => void;
    /** Accepted original types, checked by the file's bytes. Default JPEG and PNG. */
    accept?: readonly ImageCropType[];
    /** Largest accepted original in bytes. Default 1 MB (1,048,576). */
    maxBytes?: number;
    /** The caller's guidance words (L13: where it shows, the shape and size that work best, file rules), shown with the trigger. */
    guidance?: React.ReactNode;
    labels?: Partial<ImageCropUploadLabels>;
    messages?: Partial<ImageCropUploadMessages>;
    /**
     * The caller's honest note about an accepted original, shown in the window beside "Upload a different file", e.g.
     * what a crop can't fix (a JPEG has a solid background; a small photo stays soft). Return null for no note.
     */
    advise?: (facts: ImageCropFacts) => string | null;
    /**
     * 2686 (A5-1243-1): let the zoom go below 1.00 ("cover") down to the zoom at which the WHOLE image fits inside the
     * window ("contain"), and start there, so a logo that isn't the output's shape is saved whole unless the person zooms
     * in. On an axis where the image is smaller than the window it can be moved anywhere that keeps it inside the window.
     * The output's empty area is transparent for a PNG and white for a JPEG, and the preview shows it that way. When the
     * image's shape differs from the output's by more than 1.25× either way, a polite line says so (`labels.shapeAdvice`).
     * Default false: the window is exactly as before (zoom 1.00–3.00, starting at 1.00, always covered).
     */
    allowFitWhole?: boolean;
    /** The returned file's name without extension. Default "image". */
    fileName?: string;
    /** The trigger can't be pressed (e.g. while the caller uploads). */
    disabled?: boolean;
    className?: string;
    /** Replaces the canvas normaliser (tests; a caller with its own encoder). */
    normalise?: ImageCropNormalise;
}
declare const ImageCropUpload: React.ForwardRefExoticComponent<ImageCropUploadProps & React.RefAttributes<HTMLButtonElement>>;

/**
 * S-33 (2701) — the bar between the two columns of a builder (settings | preview): drag it, or focus it and use the
 * arrow keys, to make one side larger. Rebuilt from PathfinderPro's signature `ColumnSeparator` (b67f802d, D55), with
 * the same behaviour and look:
 *
 *   - A WAI-ARIA window splitter: `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow` = the start column's
 *     width in % of the row, `aria-valuemin` / `aria-valuemax`, and the app's `aria-label`.
 *   - Drag with a mouse, pen or finger (pointer events; the pointer is captured so a fast drag doesn't drop it, and the
 *     drag's window listeners are removed when it ends or the handle unmounts). The position is measured against
 *     `rowRef`, the row both columns sit in.
 *   - ArrowLeft / ArrowRight move it by `step`; Home / End go to the limits. Double-click puts it back to `defaultValue`.
 *   - Each side keeps a minimum: `min` (the start column) and `max` (100 minus the end column's minimum). Defaults 35 / 75,
 *     the signature's readable limits.
 *   - Hidden while the builder is stacked: below `stackBelow` px of window width (default 860, the signature's breakpoint,
 *     where its columns stack). A CSS rule hides it from the first paint; once mounted it also carries `hidden`. Pass
 *     `stackBelow={0}` when the app hides it itself.
 *   - A 44 px grab area that takes 24 px of the row (it reaches 10 px over each column's edge), and the signature's grip:
 *     a 6 × 56 px bar with three dots, grey until hovered, focused or dragged, then the brand colour.
 *
 * The app owns the value: it keeps it in state (and may remember it), and lays the columns out from it, e.g. the start
 * column at `flex-basis: <value>%` and the end column `flex: 1`. Every word is a prop.
 */
interface SplitHandleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "role" | "children" | "aria-label" | "defaultValue" | "tabIndex"> {
    /** The start column's width, % of the row. */
    value: number;
    /** A new width (already held between `min` and `max`). */
    onChange: (value: number) => void;
    /** The row both columns sit in; the pointer is measured against it. */
    rowRef: React.RefObject<HTMLElement | null>;
    /** What the handle is, for a screen reader (e.g. "Resize the settings and the preview"). */
    "aria-label": string;
    /** The start column's smallest width, %. Default 35. */
    min?: number;
    /** The start column's largest width, % (= 100 minus the end column's smallest). Default 75. */
    max?: number;
    /** How far one arrow key moves it, %. Default 2. */
    step?: number;
    /** Where a double-click puts it back to, %. Default 58 (held inside min–max). */
    defaultValue?: number;
    /** The id of the start column (`aria-controls`). */
    controls?: string;
    /** Hidden below this window width, px (the builder is stacked there). Default 860; 0 = never hidden by the handle. */
    stackBelow?: number;
    /** The grip's distance from the top, px, or "center". Default 220 (the signature's, level with its preview). */
    gripTop?: number | "center";
}
declare const SplitHandle: React.ForwardRefExoticComponent<SplitHandleProps & React.RefAttributes<HTMLDivElement>>;

/**
 * S-34 (2701) — the top card of a builder that edits one of several saved items (a signature, a Check Your Rate page,
 * a rate widget). Built to PathfinderPro's signature top card (b67f802d SignatureEditor.tsx, D55): across one row that
 * wraps on a phone,
 *
 *   "Load <things>"   a designed listbox (no native <select>) that switches to another saved item; its last entry is
 *                     "Duplicate <current name>".
 *   "<Thing> name"    a text box: rename by typing. Each keystroke is reported (`onNameChange`) and so is leaving the
 *                     box (`onNameBlur`); the app owns the save timing. The signature re-arms its ~800 ms autosave on
 *                     every keystroke and, on blur, trims the name (a blank name goes back to its default).
 *   "+ New <thing>"   a button.
 *   The save status   "✓ All changes saved", "Saving…", or an error line the app supplies with an optional action
 *                     button ("Go to …", "Retry"). Announced politely; each state has its own words (and an icon for
 *                     saved and error), so colour is never the only signal.
 *
 * Every word comes from props: `thing` / `things` build the defaults, `labels` overrides any of them. Not in this card:
 * the "‹ All <things>" back button and the list page (the apps build those).
 *
 * The listbox (WAI-ARIA select-only pattern kept to a button + listbox, as the signature's): Enter / Space / ArrowDown /
 * ArrowUp on the button open it at the current item; in the list ArrowDown / ArrowUp / Home / End move, Enter / Space
 * choose, Escape or Tab close, and focus returns to the button. A press outside closes it. 44 px rows.
 * With no saved items the button is disabled and reads `labels.empty` ("No <things> yet"); there is nothing to
 * duplicate, so no Duplicate entry.
 */
interface BuilderTopCardItem {
    id: string;
    label: string;
}
/** What the save status shows. The app decides; the card only draws it. */
type BuilderSaveStatus = {
    kind: "saved";
} | {
    kind: "saving";
} | {
    kind: "error";
    /** The line to show, as written (e.g. the server's refusal). */
    message: string;
    /** An optional button after the line, e.g. { label: "Go to Licensing", onClick } or { label: "Retry", onClick }. */
    action?: {
        label: string;
        onClick: () => void;
    };
};
interface BuilderTopCardLabels {
    /** The listbox's label. Default "Load <things>". */
    load: string;
    /** The listbox button when nothing is chosen. Default "Choose a <thing>". */
    placeholder: string;
    /** The (disabled) listbox button when there are no saved items. Default "No <things> yet". */
    empty: string;
    /** The listbox's last entry. Default `Duplicate ${currentName}`. */
    duplicate: (currentName: string) => string;
    /** The name box's label. Default "<Thing> name". */
    name: string;
    /** The new button's words, after its "+" icon. Default "New <thing>". */
    new: string;
    /** The new button's words while the app is creating one. Default "Creating…". */
    creating: string;
    /** Default "All changes saved" (after a ✓ icon). */
    saved: string;
    /** Default "Saving…". */
    saving: string;
    /** GD-4139: the error line when the app's error message is blank. Default "Changes not saved.". */
    error: string;
}
interface BuilderTopCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
    /** The item, singular and lower case as it reads mid-sentence: "signature", "page", "rate widget". */
    thing: string;
    /** Plural: "signatures", "pages", "rate widgets". */
    things: string;
    /** The saved items, in the order to list them. */
    items: readonly BuilderTopCardItem[];
    /** The item being edited (null: none of `items`). */
    selectedId: string | null;
    /** Another item was chosen in the listbox (never called for the current one). */
    onSelect: (id: string) => void;
    /** "Duplicate <current name>" was chosen. Leave it out and the entry isn't shown. */
    onDuplicate?: () => void;
    /** The name on screen (the app's state). */
    name: string;
    /** Every change to the name box, as typed. */
    onNameChange: (name: string) => void;
    /** The name box lost focus, with its value trimmed at both ends (GD-4138; a whitespace-only name is ""). */
    onNameBlur?: (name: string) => void;
    /** Default 120. */
    nameMaxLength?: number;
    /** A message about the name (e.g. the server refused it), shown under the box and announced. */
    nameError?: string | null;
    /** "+ New <thing>" was pressed. */
    onNew: () => void;
    /** The app is creating one: the button is disabled and reads `labels.creating`. */
    creating?: boolean;
    status: BuilderSaveStatus;
    labels?: Partial<BuilderTopCardLabels>;
}
declare const BuilderTopCard: React.ForwardRefExoticComponent<BuilderTopCardProps & React.RefAttributes<HTMLDivElement>>;

/** What the bubble collects about where the person is. Each field is left out when it can't be read. */
interface HelpBubbleContext {
    /** `location.pathname` only: never the query string or hash. */
    pagePath?: string;
    /** `<width>x<height>` in CSS px. */
    viewport?: string;
    userAgent?: string;
}
/** One message, as the bubble hands it to the app's `send`. */
interface HelpBubbleDraft {
    /**
     * The message's id. The same words (and choices) carry the same id until the app answers, so a double tap, a retry
     * or a re-send after a closed tab is one message: send it as the hub's replay key (`externalMessageId`).
     */
    clientRequestId: string;
    /** Trimmed, 1–10,000 characters. */
    description: string;
    /** Only when the app passed `categories`. */
    category?: string;
    /** Only when the app passed `uploadScreenshot` and a screenshot was attached: the key that function returned. */
    screenshotKey?: string;
    context: HelpBubbleContext;
}
/**
 * The app's answer. `ok: true` once the ticket exists. `ok: false`: `error` is a sentence the person can act on
 * (shown as is), otherwise `code` picks one of the bubble's own sentences (`HELP_BUBBLE_CODES`).
 */
type HelpBubbleSendResult = {
    ok: true;
    ticketNumber: string;
} | {
    ok: false;
    error?: string | null;
    code?: string | null;
};
interface HelpBubbleSendOptions {
    /** Aborted when the bubble stops waiting (the timeout, or the bubble unmounting). */
    signal: AbortSignal;
}
type HelpBubbleScreenshotResult = {
    ok: true;
    key: string;
} | {
    ok: false;
    error?: string | null;
};
interface HelpBubbleCategory {
    value: string;
    label: string;
}
/** For `copy.sent`: each is `null` when it isn't known, and its part of the sentence is left out. */
interface HelpBubbleSentWords {
    /** The ticket as the app shows it (its `formatTicketNumber`, or the app's string). */
    ticket: string | null;
    email: string | null;
}
/** Every word the bubble shows. Defaults below; an app overrides any of them with `copy`. */
interface HelpBubbleCopy {
    launcherLabel: string;
    launcherLabelUnread: (count: number) => string;
    title: string;
    intro: string;
    closeLabel: string;
    tabsLabel: string;
    /** The composer's tab, shown only when the app adds tabs. */
    composerTab: string;
    messageLabel: string;
    /** v2.60.0: the screen-reader label on the person's own sent message in the conversation. */
    youLabel: string;
    categoryLabel: string;
    placeholder: string;
    send: string;
    sending: string;
    sendingStatus: string;
    sent: (words: HelpBubbleSentWords) => string;
    empty: string;
    retry: string;
    /** No answer, or an answer that can't be read: the retry is a replay, never a second message. */
    unconfirmed: string;
    /** The message itself was refused (too long, not allowed). */
    refused: string;
    /** Support didn't answer (down, rate-limited, a key problem). */
    unavailable: string;
    screenshotAdd: string;
    screenshotRemove: string;
    screenshotAlt: string;
    screenshotFileLabel: string;
    screenshotUploading: string;
    screenshotFailed: string;
    sendWithoutScreenshot: string;
    screenshotWrongType: string;
    screenshotEmpty: string;
    screenshotTooLarge: string;
}
/** Where the composer's tab sits among the app's tabs (v2.59.0 `composerTabPosition`). */
type HelpBubbleComposerTabPosition = "first" | "last";
/**
 * v2.59.0 `initialDraft`: a draft the app hands the bubble, used only when the bubble's own store holds nothing for this
 * app and person (e.g. an unsent message kept by the app's older composer, which it couldn't move into the bubble's
 * store). `clientRequestId` is that message's replay key: a send of the same words reuses it.
 */
interface HelpBubbleInitialDraft {
    text: string;
    category?: string;
    clientRequestId?: string;
    /** The screenshot signature the older composer kept with the id, if any (only the id's match rule uses it). */
    screenshot?: string;
}
/** What `onSent` gets (v2.59.0): the send the bubble just confirmed. */
interface HelpBubbleSent {
    /** The ticket number as the app's `send` answered it (before `formatTicketNumber`); `null` when it gave none. */
    ticketNumber: string | null;
    /** The confirmed message's replay key (`draft.clientRequestId`): an app can match it to its own record. */
    clientRequestId: string;
}

/**
 * <HelpBubble> — the shared help bubble (v2.58.0, PFP GATEWAY 1688 · bucket 2 N-10 unit 2).
 *
 * A round button in the bottom-right corner that opens a dialog where a signed-in person writes to support. The app
 * passes how to send (`send`), who the person is (`userId`, `userEmail`) and its app slug; the bubble knows nothing
 * about any app's server. Phase 1: the ticket number shows here and support answers by email (KA ruling, 1688).
 *
 * Moved, not rewritten, from Rello's Help Beacon (src/components/help-beacon @ Rello 57075496):
 *   - the launcher            ← HelpBeaconBubble.tsx  (no softphone / lead-panel context: `bottomOffset` instead;
 *                                                        no Ably count: `unreadCount` instead)
 *   - the dialog shell        ← HelpBeaconPanel.tsx   (focus trap, Esc, focus return; the accessible name now comes
 *                                                        from the visible title: Rello's aria-label="Help Beacon"
 *                                                        overrode it, HelpBeaconPanel.tsx:111)
 *   - the composer            ← ticket/TicketComposer.tsx + ticket/ScreenshotField.tsx (no Prisma category enum,
 *                                                        no app route: `categories` and `send` instead)
 *   - the send-intent store   ← lib/send-intent.ts    (./send-intent.ts, keyed by app as well as user)
 *   - the POST failure words  ← lib/send.ts           (./send.ts + lib/help-bubble.ts `helpBubbleFailure`)
 *   - the screenshot          ← ticket/useScreenshot.ts (./use-screenshot.ts; the upload is the app's function)
 * Not moved: Ably, the softphone, Sentry context, the ticket list/thread, Home/Help/News tabs. An app adds its own
 * tabs with `tabs` (Rallyroo's Messages/News, or a later in-bubble thread).
 *
 * v2.60.0 (PFP GATEWAY 1765, Kelly's yes 2026-12-04): after a confirmed send the panel reads like a conversation —
 * each send leaves its words (labelled "You") and its note under the intro, oldest first, with the composer last.
 * In memory only, never stored; replies inside the bubble are a later unit (bucket 2 N-16).
 *
 * v2.64.0 (HELP PAGES P-5): an optional controlled tab, `activeTab` + `onActiveTabChange`, so a page can open the bubble
 * on a tab with no tab `api` in hand (the Help Center's "Still stuck? Message us"). Omitted: the bubble keeps its own
 * tab, as before.
 *
 * The corner is shared with the Setup Guide (same package): the bubble sits above its pill or floating card, beside a
 * card too tall to clear, never under it (lib/corner-stack + `helpBubbleCornerPlacement`).
 */

/** What an extra tab's `render` (and `onSent`) gets. */
interface HelpBubbleTabApi {
    close: () => void;
    /** Switch to the composer, putting `prefill` in it when it is empty. */
    openComposer: (prefill?: string) => void;
    /**
     * v2.59.0: show the tab with this id (an app tab's, or `HELP_BUBBLE_COMPOSER_TAB_ID` for the composer's). With the
     * panel open, focus moves to that tab's button, as when it is clicked or reached with the arrows. An id no tab has:
     * nothing changes, and a console.warn names it.
     */
    selectTab: (id: string) => void;
}
interface HelpBubbleTab {
    /** Stable, unique; not `"message"` (the composer's own tab). */
    id: string;
    label: string;
    render: (api: HelpBubbleTabApi) => React.ReactNode;
}
interface HelpBubbleProps {
    /** The app's slug (`APP_SLUGS` from `@rello-platform/slugs`): namespaces the unsent draft in localStorage. */
    appSlug: string;
    /** The signed-in user. `null` (not known yet): the draft is held in memory only, never stored. */
    userId: string | null;
    /** Shown in the sent line ("…will answer you at {email}."); left out when absent. */
    userEmail?: string | null;
    /** Sends one message. Use `draft.clientRequestId` as the replay key. Answer with `HELP_BUBBLE_CODES` on failure. */
    send: (draft: HelpBubbleDraft, options: HelpBubbleSendOptions) => Promise<HelpBubbleSendResult>;
    /** Turns the app's ticket number into what follows "#" (e.g. support-types `ticketSequence`). Omitted: shown as is. */
    formatTicketNumber?: (ticketNumber: string) => string | null;
    /** Extra tabs after the composer's. None: no tab bar. */
    tabs?: ReadonlyArray<HelpBubbleTab>;
    /** A badge on the launcher. Not a positive whole number: no badge. */
    unreadCount?: number;
    /** Any of the bubble's words. */
    copy?: Partial<HelpBubbleCopy>;
    /** Supplied: the composer offers a screenshot, uploaded with this before the send. Omitted: no screenshot field. */
    uploadScreenshot?: (file: File, options: HelpBubbleSendOptions) => Promise<HelpBubbleScreenshotResult>;
    /** Supplied: a category select (first one chosen by default), sent as `draft.category`. */
    categories?: ReadonlyArray<HelpBubbleCategory>;
    /** The app's own lift for the resting launcher, in px (a softphone, a bottom tab bar). */
    bottomOffset?: number;
    /** Controlled open state. Omitted: the bubble keeps its own. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    /**
     * v2.59.0: the tab shown the first time the panel opens for this person (an app tab's id, or
     * `HELP_BUBBLE_COMPOSER_TAB_ID`). After that the panel keeps the last tab shown, as before. Omitted, or an id no tab
     * has: the composer's tab.
     */
    initialTab?: string;
    /**
     * v2.64.0: controlled tab (an app tab's id, or `HELP_BUBBLE_COMPOSER_TAB_ID`). Given (a string): the bubble shows this
     * tab and `initialTab` is not used. A tab click, an arrow press, the tab API's `selectTab` and `openComposer` each call
     * `onActiveTabChange(id)` and switch nothing on their own (`openComposer` still fills an empty composer). An id no tab
     * has (an empty one included) shows the composer's tab, and a console.warn names it once per mounted bubble (v2.65.0:
     * an id coming back after a known one, or StrictMode's replay, doesn't warn again). Omitted (or not a string):
     * the bubble keeps its own tab, as before.
     */
    activeTab?: string;
    /**
     * v2.64.0: called with the id of the tab asked for (a click, an arrow, `selectTab`, `openComposer`), whether or not
     * `activeTab` is given, as `onOpenChange` is. A throw inside it is caught and logged.
     */
    onActiveTabChange?: (id: string) => void;
    /** v2.59.0: `"last"` puts the composer's tab after the app's tabs. Omitted (or anything else): first, as before. */
    composerTabPosition?: HelpBubbleComposerTabPosition;
    /**
     * v2.59.0: called once for each send the bubble confirms, just after the confirmation shows, with the app's ticket
     * number and the message's clientRequestId, and the tab API (e.g. to open the new ticket in an app tab). Never on a
     * failure, never twice for one id on a page (a retry the app answers `ok: true` after an unconfirmed try is that
     * message's first confirmation, so it is called then), and not when the bubble is gone before the answer (nothing
     * was shown). A throw inside it is caught and logged; the confirmation stays.
     */
    onSent?: (sent: HelpBubbleSent, api: HelpBubbleTabApi) => void;
    /**
     * v2.59.0: a draft to show, with its replay key, used only when the bubble's own store holds nothing for this app
     * and person (read once, when the bubble first renders for them). It is held in this page's memory even when
     * localStorage refuses writes, so the same words send with the same `clientRequestId`. Omitted, or without words:
     * nothing changes.
     */
    initialDraft?: HelpBubbleInitialDraft;
}
declare function HelpBubble(props: HelpBubbleProps): React.ReactElement | null;
declare namespace HelpBubble {
    var displayName: string;
}

interface QuickAnswerProps {
    article: Pick<HelpArticle$1, "quickAnswer" | "path">;
    copy?: Partial<QuickAnswerCopy>;
    /** The heading's level: 2 on the article page (default), 5 inside the bubble's panel. */
    headingLevel?: number;
    className?: string;
}
declare function QuickAnswer({ article, copy: copyIn, headingLevel, className }: QuickAnswerProps): react_jsx_runtime.JSX.Element | null;

interface PlanBadgeProps {
    /** The article's plans. */
    plans: HelpPlan[];
    /** The reader's plan keys, decided by the app; null when it doesn't know. */
    userPlanKeys: string[] | null;
    /** The app's plans page ("See plans"). */
    seePlansHref: string;
    /** Every plan (the bundle's `plans`), to name the reader's plan. Default: `plans`. */
    allPlans?: HelpPlan[];
    copy?: Partial<PlanBadgeCopy>;
    className?: string;
}
declare function PlanBadge({ plans, userPlanKeys, seePlansHref, allPlans, copy: copyIn, className }: PlanBadgeProps): react_jsx_runtime.JSX.Element | null;

interface StepScreenshotProps {
    image: HelpImage | null | undefined;
    stepNumber: number;
    /** Told when the picture opens full screen. */
    onOpen?: () => void;
    /** The step's title, shown under the full-screen picture. */
    title?: string;
    /** The shot id, named in the log when `image` is missing. */
    imageId?: string;
    copy?: Partial<StepScreenshotCopy>;
    className?: string;
}
declare function StepScreenshot({ image, stepNumber, onOpen, title, imageId, copy: copyIn, className }: StepScreenshotProps): react_jsx_runtime.JSX.Element | null;

interface ScreenshotLightboxProps {
    image: HelpImage;
    open: boolean;
    onClose: () => void;
    /** Shown under the picture (the step's title). */
    caption?: string;
    /** Where focus goes back to on close (the picture's button). Default: whatever had focus when it opened. */
    returnFocusRef?: React.RefObject<HTMLElement | null>;
    copy?: Partial<StepScreenshotCopy>;
}
declare function ScreenshotLightbox({ image, open, onClose, caption, returnFocusRef, copy: copyIn }: ScreenshotLightboxProps): React.ReactPortal | null;

interface VideoSlotProps {
    video: HelpSlotVideo | null;
    /** The article's title: the video's screen-reader name. */
    title: string;
    copy?: Partial<VideoSlotCopy>;
    className?: string;
}
declare function VideoSlot({ video, title, copy: copyIn, className }: VideoSlotProps): react_jsx_runtime.JSX.Element | null;

interface GlossaryTermProps {
    term: HelpGlossaryTerm;
    children?: React.ReactNode;
    copy?: Partial<GlossaryTermCopy>;
    className?: string;
}
declare function GlossaryTerm({ term, children, copy: copyIn, className }: GlossaryTermProps): react_jsx_runtime.JSX.Element;

interface HelpArticleProps {
    article: HelpArticle$1;
    images: HelpBundle["images"];
    glossary: HelpGlossaryTerm[];
    /** Every plan (the bundle's `plans`): names the article's plans and the reader's. */
    plans: HelpPlan[];
    /** The reader's plan keys, decided by the app; null when it doesn't know (no plan line, never a guess). */
    userPlanKeys: string[] | null;
    seePlansHref: string;
    /** The app's link for an article (the full page). Also the target of the panel's two new-tab links. */
    articleHref: (slug: string) => string;
    /** v2.66.0 (R-34): the second argument carries the answer's `clientEventId`, minted here. */
    onFeedback: (helpful: boolean, meta: HelpEventMeta) => void;
    /** After "No": send "What were you looking for?". Omitted: "No" just thanks the person. v2.66.0: `meta` as above. */
    onNote?: (note: string, meta: HelpEventMeta) => Promise<HelpNoteResult>;
    onMessageUs: () => void;
    variant: "page" | "panel";
    /**
     * R-19: "Take me there" on a step with `goTo`. Omitted: no such button anywhere. v2.66.0: the second argument is the
     * step (`{ title, stepNumber }`). After navigating, the app hands `goTo.guide` and the step's title to `<WayThere>`,
     * which outlines `[data-guide="<key>"]` as the Setup Guide does.
     */
    onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
    /** Panel: "‹ Back" (to the list). Omitted: no Back button. */
    onBack?: () => void;
    /** Page: titles for `article.related` (slug → title). A related article with no title is left out. */
    articleTitle?: (slug: string) => string | null | undefined;
    /** Page: the breadcrumb above the title (M2: "Help Center › Rates"). */
    crumbs?: {
        label: string;
        href?: string;
    }[];
    /** Page: what "Copy link" copies. Default: the article's own link, made absolute against this page. */
    shareUrl?: string;
    copy?: Partial<HelpArticleCopy>;
    quickAnswerCopy?: Partial<QuickAnswerCopy>;
    planBadgeCopy?: Partial<PlanBadgeCopy>;
    stepCopy?: Partial<StepScreenshotCopy>;
    videoCopy?: Partial<VideoSlotCopy>;
    glossaryCopy?: Partial<GlossaryTermCopy>;
    noteCopy?: Partial<WasThisHelpfulNoteCopy>;
    className?: string;
}
declare function HelpArticle(props: HelpArticleProps): react_jsx_runtime.JSX.Element | null;

interface HelpUnavailableProps {
    onRetry: () => void | Promise<unknown>;
    onMessageUs?: () => void;
    /** Shown in place of "Message us" when there is no `onMessageUs` (the app's support address, from PLATFORM_BRAND). */
    supportEmail?: string;
    copy?: Partial<HelpUnavailableCopy>;
    className?: string;
}
declare function HelpUnavailable({ onRetry, onMessageUs, supportEmail, copy: copyIn, className }: HelpUnavailableProps): react_jsx_runtime.JSX.Element;

interface HelpSearchProps {
    /** help-content's `createHelpSearch(bundle)`. Its result carries why it is empty (`reason`). */
    search: (query: string) => HelpSearchHit[];
    /** The person chose a result. */
    onPick: (slug: string) => void;
    /** The topic's name under each result. Unknown → no topic line. */
    topicTitle: (key: string) => string | null | undefined;
    /** A search that found nothing (see above). */
    onZeroResults?: (query: string, meta: HelpEventMeta) => void;
    /** "Try:" chips under the box (M1). */
    suggestions?: string[];
    /** "popup" (default, M1) or "inline" (M3). */
    layout?: "popup" | "inline";
    /** Called as the words in the box change (HelpTab hides its list while a search shows). */
    onQueryChange?: (query: string) => void;
    /** Where the results heading/listbox are labelled (inline layout). */
    copy?: Partial<HelpSearchCopy>;
    className?: string;
    /** The search box, for an app (or HelpTab) that moves focus to it. */
    inputRef?: React.Ref<HTMLInputElement>;
}
declare function HelpSearch({ search, onPick, topicTitle, onZeroResults, suggestions, layout, onQueryChange, copy: copyIn, className, inputRef, }: HelpSearchProps): react_jsx_runtime.JSX.Element;
declare namespace HelpSearch {
    var displayName: string;
}

interface HelpCenterHomeProps {
    bundle: Pick<HelpBundle, "names" | "topics" | "articles" | "glossary">;
    /** help-content's `createHelpSearch(bundle)`. */
    search: (query: string) => HelpSearchHit[];
    /** The app's Setup Guide steps for the reader's plan (R-14 D-10). Absent: no "Start here". */
    startHere?: HelpStartHere;
    /** Slugs from the help Worker's stats (R-13), most viewed first. null/absent (or unreadable): no "Popular this week". */
    popular?: string[] | null;
    articleHref: (slug: string) => string;
    /** "Message us" under "Still stuck?": the app opens its bubble's composer. */
    onMessageUs: () => void;
    footer: HelpFooterInfo;
    /** A search result was chosen. Omitted: the browser goes to `articleHref(slug)`. */
    onOpenArticle?: (slug: string) => void;
    /** The zero-result event (HelpSearch). */
    onZeroResults?: (query: string, meta: HelpEventMeta) => void;
    /** "Try:" chips under the search (M1: "website rates", "signature", "change my plan"). */
    suggestions?: string[];
    /** A topic's own page, for "All articles". Omitted: "All articles" opens the full list in the card. */
    topicHref?: (topicKey: string) => string;
    /** For the footer's age; default `Date.now`. */
    now?: () => number;
    copy?: Partial<HelpCenterHomeCopy>;
    searchCopy?: Partial<HelpSearchCopy>;
    className?: string;
}
declare function HelpCenterHome(props: HelpCenterHomeProps): react_jsx_runtime.JSX.Element;
declare namespace HelpCenterHome {
    var displayName: string;
}

interface HelpTabProps {
    api: HelpBubbleTabApi;
    /** "Help for this page": `articlesForPath(bundle, pathname)`. */
    articles: HelpArticle$1[];
    /** Every article (search results and `openSlug` open from here). */
    allArticles: HelpArticle$1[];
    images: HelpBundle["images"];
    glossary: HelpGlossaryTerm[];
    plans: HelpPlan[];
    userPlanKeys: string[] | null;
    /** HelpArticle's plan line link. */
    seePlansHref: string;
    search: (query: string) => HelpSearchHit[];
    /** The full article page (the panel's two ↗ links). */
    fullPageHref: (slug: string) => string;
    /** "Browse the Help Center ↗". */
    centerHref: string;
    /** Topic names under the list items and results. */
    topics?: HelpTopic[];
    /** The person opened an article here (a list item or a search result). */
    onArticleOpen?: (slug: string) => void;
    /** "Still need help? Message us" on an open article: called before the composer opens (R-6). */
    onHandoff: (article: HelpArticleRef) => void;
    /** Controlled open article (R-14 D-6). Omitted: uncontrolled. */
    openSlug?: string | null;
    onOpenSlugChange?: (slug: string | null) => void;
    /** R-19: "Take me there" on a step with `goTo`. */
    onGoTo?: (goTo: HelpGoTo, step: HelpGoToStep) => void;
    /** The zero-result event (HelpSearch, surface "bubble"). */
    onZeroResults?: (query: string, meta: HelpEventMeta) => void;
    copy?: Partial<HelpTabCopy>;
    searchCopy?: Partial<HelpSearchCopy>;
    articleCopy?: Partial<HelpArticleCopy>;
    quickAnswerCopy?: Partial<QuickAnswerCopy>;
    planBadgeCopy?: Partial<PlanBadgeCopy>;
    stepCopy?: Partial<StepScreenshotCopy>;
    videoCopy?: Partial<VideoSlotCopy>;
    glossaryCopy?: Partial<GlossaryTermCopy>;
    className?: string;
}
declare function HelpTab(props: HelpTabProps): react_jsx_runtime.JSX.Element;
declare namespace HelpTab {
    var displayName: string;
}

interface WayThereProps {
    /** The app's `data-guide` key to point at (HelpGoTo.guide). null or empty: nothing is shown. */
    guide: string | null;
    /** The note's first line, e.g. the step's title (HelpArticle `onGoTo`'s second argument). */
    title: string;
    /** More words under the title. */
    tip?: string;
    /** The reader pressed Escape or the note's close button. The app clears `guide`. Without it there is no button. */
    onDismiss?: () => void;
    /** The key wasn't on the page within `findForMs`. Called once per key. */
    onMissing?: (guide: string) => void;
    /** Default 4000. */
    findForMs?: number;
    copy?: Partial<WayThereCopy>;
}
declare function WayThere({ guide, title, tip, onDismiss, onMissing, findForMs, copy: copyIn }: WayThereProps): React.ReactPortal | null;
declare namespace WayThere {
    var displayName: string;
}

export { APP_ICONS, APP_ILLUSTRATIONS, AccountabilityTrackerIcon, ActionsIcon, AddressAutocomplete, type AddressAutocompleteProps, type AgentRole, AppCard, AppCardIllustration, type AppCardIllustrationProps, type AppCardProps, AppGridIcon, AppHeader, AppHeaderAction, type AppHeaderActionProps, AppHeaderDivider, type AppHeaderProps, type AppIllustrationDef, AppShell, type AppShellProps, AtlasIcon, AudioPlayerCard, type AudioPlayerCardProps, Avatar, AvatarFallback, AvatarImage, Badge, type BadgeProps, type BadgeVariant, BehavioralTag, type BehavioralTagProps, BrainIcon, BrandColorPicker, type BrandColorPickerProps, type BrandColors, BroadcastIcon, BudgetIcon, type BuilderSaveStatus, BuilderTopCard, type BuilderTopCardItem, type BuilderTopCardLabels, type BuilderTopCardProps, Button, type ButtonProps, ButtonSpinner, Card, CardContent, CardDescription, CardFooter, CardHeader, CardIllustration, type CardIllustrationProps, CardLoader, type CardProps, CardTitle, CardTooltip, CardTooltipIcon, type CardTooltipIconProps, type CardTooltipProps, type CategoryApp, CategorySection, type CategorySectionProps, CelebrationIcon, Checkbox, ClosingIcon, type Column, CompassIcon, ConcentricCircles, ConversionScore, type ConversionScoreProps, CreditScoreIcon, CrossHatch, CurrencyInput, type CurrencyInputProps, DASHBOARD_ICONS, DASHBOARD_ILLUSTRATIONS, DailyExerciseIcon, DashboardCardIllustration, type DashboardCardIllustrationProps, type DashboardIllustrationDef, type DashboardNavGroup, type DashboardNavItem, DashboardShell, type DashboardShellProps, DateInput, type DateInputProps, DawnIcon, DecisionExplanationCard, type DecisionExplanationCardProps, type DecisionFactor, DialButton, type DialButtonProps, type DialPath, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, DiamondGrid, DocsIcon, DotGrid, DownPaymentIcon, DragHint, type DragHintProps, DreamHomeIcon, DropdownMenu, DropdownMenuContent, type DropdownMenuContentProps, DropdownMenuGroup, DropdownMenuItem, type DropdownMenuItemProps, DropdownMenuLabel, type DropdownMenuLabelProps, DropdownMenuPortal, DropdownMenuSeparator, type DropdownMenuSeparatorProps, DropdownMenuTrigger, type DropdownMenuTriggerProps, DrumbeatIcon, DtiIcon, EmailInput, type EmailInputProps, EmptyState, type EmptyStateAction, type EmptyStateLinkProps, type EmptyStateProps, ErrorBanner, type ErrorBannerProps, type FactorVariant, type FeatureIllustrationKey, FinishLineIcon, FlowIcon, FollowupIcon, FunnelIcon, GlossaryTerm, type GlossaryTermProps, HRAssessmentsIcon, HSProgressIcon, HarvestHomeIcon, HarvestIcon, HearthIcon, HelpArticle, type HelpArticleProps, HelpBubble, type HelpBubbleInitialDraft, type HelpBubbleProps, type HelpBubbleSent, type HelpBubbleTab, type HelpBubbleTabApi, HelpCenterHome, type HelpCenterHomeProps, HelpSearch, type HelpSearchProps, HelpTab, type HelpTabProps, HelpUnavailable, type HelpUnavailableProps, HeroActionCard, type HeroActionCardProps, type HeroActionTask, HomeReadyIcon, HomeScoutIcon, HomeStretchIcon, type IllustrationKey, type ImageCropFacts, type ImageCropNormalise, type ImageCropOutput, type ImageCropType, ImageCropUpload, type ImageCropUploadLabels, type ImageCropUploadMessages, type ImageCropUploadProps, type ImageCropUploadResult, InlineLoading, Input, type InputProps, InsightCard, type InsightCardProps, Label, LeadCaptureFormsIcon, LeadPoolIcon, LoadingOverlay, LoanVolumeIcon, LockedBadge, type LockedBadgeProps, type LockedBadgeSize, LockedFeatureBanner, type LockedFeatureBannerProps, type LockedFeatureBannerVariant, LockedFeatureDialog, type LockedFeatureDialogProps, type LockedLearnMore, type LockedOnEvent, type LockedPrimaryAction, MailboxIcon, MarketIntelIcon, MiniKanban, type MiniKanbanColumn, type MiniKanbanItem, type MiniKanbanProps, MortgageTermsIcon, type MultiFeedbackOption, type MultiFeedbackVariant, MultiFeedbackWidget, type MultiFeedbackWidgetProps, MyPipelineIcon, NeighborhoodIcon, type NewsItem, NewsRow, type NewsRowProps, type NewsTagType, NewsletterStudioIcon, OpenHouseHubIcon, OpenHouseIcon, OrbitalRings, OvenIcon, PATTERNS, PREVIEW_BLOCKED_HINT_MS, PageContainer, type PageContainerProps, PageLoader, Pagination, type PaginationProps, PathfinderIcon, PercentInput, type PercentInputProps, PhoneInput, type PhoneInputProps, type PipelineData, PipelineThermometer, type PipelineThermometerProps, PlanBadge, type PlanBadgeProps, type PlatformIllustrationKey, Popover, PopoverAnchor, PopoverClose, PopoverContent, type PopoverContentProps, PopoverTrigger, type PopoverTriggerProps, PreApprovalIcon, PreQualIcon, PreviewFrame, type PreviewFrameMode, type PreviewFrameProps, Progress, type ProgressProps, type ProgressSegment, PulseIcon, QuickAnswer, type QuickAnswerProps, type QuickStat, RadialBurst, RateAlertIcon, RelloUpsellNudge, type RelloUpsellNudgeProps, RoutingIcon, SavingsIcon, type ScheduleItem, ScreenshotLightbox, type ScreenshotLightboxProps, SegmentedProgress, type SegmentedProgressProps, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue, SelfPacedIcon, SessionRetryBanner, type SessionRetryBannerProps, SetupGuide, type SetupGuideCloseEarly, type SetupGuideCloseEarlyInfo, type SetupGuideCloseInfo, SetupGuideLayout, type SetupGuideLayoutProps, type SetupGuideProps, type SetupGuideReopenedExit, type SetupGuideWayThere, SetupProgressCard, type SetupProgressCardProps, type SetupProgressStep, SignalIcon, Skeleton, SkeletonCircle, type SkeletonCircleProps, type SkeletonProps, SkeletonStyles, SkeletonText, type SkeletonTextProps, SlidePanel, SlidePanelBody, SlidePanelClose, SlidePanelFooter, SlidePanelHeader, type SlidePanelProps, type SocialLinks, SocialLinksInput, type SocialLinksInputProps, SpendPanel, type SpendPanelProps, Spinner, type SpinnerProps, SplitHandle, type SplitHandleProps, StatCard, type StatCardProps, StepScreenshot, type StepScreenshotProps, StreakIcon, type StructuredAddress, type SurveyInputType, type SurveyQuestion, SurveyStepCard, type SurveyStepCardProps, Switch, TRACK_ICONS, TRACK_ILLUSTRATIONS, Table, type TableProps, type TagItem, TagSelector, type TagSelectorProps, type TaskActionType, type TaskTemperature, TeamActivityIcon, type TeamCopy, type TeamCopyOverride, TeamDawnIcon, type TeamMember, TeamMemberCard, type TeamMemberCardProps, TeamPipelineIcon, type TeamRole, TeamRoster, type TeamRosterProps, type TeamRosterVariant, TendingIcon, Textarea, type TextareaProps, TimelineIcon, Toast, type ToastData, type ToastPosition, type ToastProps, ToastProvider, type ToastVariant, type ToasterProps, TodaySchedule, type TodayScheduleProps, TrackCardIllustration, type TrackCardIllustrationProps, type TrackIconProps, type TrackIllustrationDef, TrialCountdownBanner, type TrialCountdownBannerProps, type TrialStartAlreadyUsed, type TrialStartEndsAt, type TrialStartError, TrialStartModal, type TrialStartModalProps, type TrialStartResult, type TrialStartStarted, type TrialStartUnknown, TrophyIcon, type UnderlineTab, UnderlineTabBar, type UnderlineTabBarProps, UpgradeMenuItem, type UpgradeMenuItemProps, UrlInput, type UrlInputProps, VideoSlot, type VideoSlotProps, VoiceCorpusInput, type VoiceCorpusInputProps, type VoiceCorpusSample, WasThisHelpful, type WasThisHelpfulProps, WayThere, type WayThereProps, WeeklyChallengeIcon, WelcomeMatIcon, type WizardAutosaveStatus, WizardShell, type WizardShellProps, type WizardStep, countWords, useToast };
