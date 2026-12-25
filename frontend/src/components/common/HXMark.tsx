import { useId } from "react";

/** HX-Wave Mark: H + X joined by a waveform crossbar. Geometry is the approved identity. */
export default function HXMark({ className }: { className?: string }) {
  // Gradient id is per-instance; colons are stripped for SVG url() safety.
  const gradientId = `hx-grad-${useId().replace(/:/g, "")}`;
  const stroke = `url(#${gradientId})`;
  return (
    <svg className={className} viewBox="0 0 70 64" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--color-primary)" />
          <stop offset="100%" stopColor="var(--color-gradient)" />
        </linearGradient>
      </defs>
      <path d="M10 8 v48 M34 8 v48 M10 32 h12" stroke={stroke} strokeWidth={8} strokeLinecap="square" />
      <path d="M44 8 L60 56 M60 8 L44 56" stroke={stroke} strokeWidth={8} strokeLinecap="square" />
      <path d="M22 32 h4 l3.5 -13 l5 26 l3.5 -13 h22" stroke={stroke} strokeWidth={5} />
    </svg>
  );
}
