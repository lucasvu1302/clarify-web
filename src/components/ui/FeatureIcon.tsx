import type { ReactNode } from "react";

type ResolvedGlyphName =
  | "sparkles"
  | "trash-2"
  | "shield-check"
  | "gauge"
  | "orbit"
  | "layout-grid"
  | "layers"
  | "cloud"
  | "activity"
  | "compass";

function resolveGlyph(name: string): {
  readonly glyphName: ResolvedGlyphName;
  readonly paths: ReactNode;
} {
  switch (name) {
    case "sparkles":
      return {
        glyphName: "sparkles",
        paths: (
          <>
            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1.5" />
            <path
              d="M12 5.2L13.6 10.4L18.8 12L13.6 13.6L12 18.8L10.4 13.6L5.2 12L10.4 10.4L12 5.2Z"
              fill="currentColor"
            />
            <circle cx="17.8" cy="6.2" r="1.4" fill="currentColor" />
          </>
        ),
      };
    case "trash-2":
      return {
        glyphName: "trash-2",
        paths: (
          <>
            <ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" fill="currentColor" />
            <path
              d="M5.5 9.6C5.5 11 8.4 12.1 12 12.1C15.6 12.1 18.5 11 18.5 9.6V12.6C18.5 14 15.6 15.1 12 15.1C8.4 15.1 5.5 14 5.5 12.6V9.6Z"
              fill="currentColor"
              fillOpacity="0.82"
            />
            <path
              d="M5.5 15.2C5.5 16.6 8.4 17.7 12 17.7C15.6 17.7 18.5 16.6 18.5 15.2V17.6C18.5 19 15.6 20.1 12 20.1C8.4 20.1 5.5 19 5.5 17.6V15.2Z"
              fill="currentColor"
              fillOpacity="0.58"
            />
          </>
        ),
      };
    case "shield-check":
      return {
        glyphName: "shield-check",
        paths: (
          <>
            <path
              d="M12 3.2L18.8 5.8V11.5C18.8 15.9 15.9 19.4 12 20.9C8.1 19.4 5.2 15.9 5.2 11.5V5.8L12 3.2Z"
              stroke="currentColor"
              strokeWidth="1.9"
              fill="currentColor"
              fillOpacity="0.2"
            />
            <path
              d="M9.1 12.1L11.1 14.1L15.2 9.8"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ),
      };
    case "gauge":
      return {
        glyphName: "gauge",
        paths: (
          <>
            <path
              d="M5.4 16.8A8.2 8.2 0 1 1 18.6 16.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 13L16.2 8.6"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="12" cy="13.2" r="1.9" fill="currentColor" />
            <circle cx="7.5" cy="9.2" r="0.9" fill="currentColor" fillOpacity="0.65" />
            <circle cx="12" cy="7.2" r="0.9" fill="currentColor" fillOpacity="0.65" />
          </>
        ),
      };
    case "orbit":
      return {
        glyphName: "orbit",
        paths: (
          <>
            <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" />
            <path
              d="M12 2.8V5.2M12 18.8V21.2M2.8 12H5.2M18.8 12H21.2"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="17.3" cy="6.7" r="1.5" fill="currentColor" />
          </>
        ),
      };
    case "layout-grid":
      return {
        glyphName: "layout-grid",
        paths: (
          <>
            <path
              d="M12 4.2L19.4 8.2L12 12.2L4.6 8.2L12 4.2Z"
              fill="currentColor"
            />
            <path
              d="M4.8 11.8L12 15.7L19.2 11.8"
              stroke="currentColor"
              strokeOpacity="0.82"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4.8 15.4L12 19.3L19.2 15.4"
              stroke="currentColor"
              strokeOpacity="0.55"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ),
      };
    case "layers":
      return {
        glyphName: "layers",
        paths: (
          <>
            <rect
              x="7.8"
              y="4"
              width="10.4"
              height="12.6"
              rx="2.3"
              fill="currentColor"
              fillOpacity="0.34"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <rect
              x="5.6"
              y="7.4"
              width="10.4"
              height="12.6"
              rx="2.3"
              fill="currentColor"
            />
          </>
        ),
      };
    case "cloud":
      return {
        glyphName: "cloud",
        paths: (
          <>
            <path
              d="M7.6 16.5H16.6A3.6 3.6 0 0 0 17.1 9.4A5.1 5.1 0 0 0 7.3 8.5A3.9 3.9 0 0 0 7.6 16.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              fill="currentColor"
              fillOpacity="0.22"
            />
            <path
              d="M12 11.2V19.4M9.4 16.9L12 19.6L14.6 16.9"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ),
      };
    case "activity":
      return {
        glyphName: "activity",
        paths: (
          <>
            <rect
              x="3.6"
              y="5.2"
              width="16.8"
              height="13.6"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="M6.4 12.4H8.9L10.6 9.1L13.1 15.1L14.8 11.6H17.6"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ),
      };
    case "compass":
    default:
      return {
        glyphName: "compass",
        paths: (
          <>
            <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
            <path
              d="M12 3.8A8.2 8.2 0 1 1 5.1 16.4"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M12 6.8A5.2 5.2 0 1 1 7.6 14.8"
              stroke="currentColor"
              strokeOpacity="0.82"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="1.9" fill="currentColor" />
          </>
        ),
      };
  }
}

export function FeatureIcon({
  name,
  size = "md",
  className,
  gemColor,
}: {
  readonly name: string;
  readonly size?: "sm" | "md" | "lg";
  readonly className?: string;
  readonly gemColor?: string;
}) {
  const wrapperSize =
    size === "sm"
      ? "h-7 w-7 rounded-[8px]"
      : size === "lg"
        ? "h-12 w-12 rounded-[14px]"
        : "h-9 w-9 rounded-[11px]";
  const glyphSize =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-[18px] w-[18px]";
  const dotSize = size === "lg" ? "h-2.5 w-2.5 -top-0.5 -right-0.5" : "h-2 w-2 -top-0.5 -right-0.5";
  const { glyphName, paths } = resolveGlyph(name);

  return (
    <span
      data-icon-badge="macos-squircle"
      data-monochrome-badge="apple-ink"
      className={`relative inline-flex shrink-0 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:scale-105 ${wrapperSize}`}
      style={{
        background: "linear-gradient(180deg, #1E2433 0%, #141821 100%)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow:
          "inset 0 1px 0.5px rgba(255, 255, 255, 0.3), 0 6px 14px -4px rgba(15, 23, 42, 0.22)",
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        data-optical-glyph={glyphName}
        className={[glyphSize, "text-white", className].filter(Boolean).join(" ")}
        aria-hidden="true"
      >
        {paths}
      </svg>
      {gemColor ? (
        <span
          data-optical-gem-dot="true"
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full ring-2 ring-white ${dotSize}`}
          style={{
            backgroundColor: gemColor,
            boxShadow: `0 0 8px ${gemColor}`,
          }}
        />
      ) : null}
    </span>
  );
}
