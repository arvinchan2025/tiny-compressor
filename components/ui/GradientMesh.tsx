/**
 * DESIGN.md signature gradient mesh.
 *
 * An organic, blurred SVG wash (cream → lavender → indigo → ruby) used behind
 * marketing heroes. It is decorative only and never captures pointer events.
 */
export default function GradientMesh({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden ${className}`}
    >
      <svg
        className="h-full w-full opacity-90 [mask-image:linear-gradient(to_bottom,black_55%,transparent)] dark:opacity-25"
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <filter id="gradient-mesh-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="72" />
          </filter>
        </defs>
        <g filter="url(#gradient-mesh-blur)">
          <ellipse cx="120" cy="120" rx="420" ry="220" fill="#f5e9d4" />
          <ellipse cx="460" cy="60" rx="380" ry="200" fill="#e8c9a8" opacity="0.9" />
          <ellipse cx="780" cy="130" rx="460" ry="230" fill="#b9b9f9" opacity="0.9" />
          <ellipse cx="1090" cy="80" rx="380" ry="210" fill="#533afd" opacity="0.5" />
          <ellipse cx="1330" cy="210" rx="300" ry="190" fill="#f96bee" opacity="0.4" />
          <ellipse cx="1020" cy="330" rx="280" ry="170" fill="#ea2261" opacity="0.26" />
        </g>
      </svg>
    </div>
  );
}
