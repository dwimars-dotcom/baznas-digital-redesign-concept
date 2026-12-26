/**
 * Subtle 8-point Islamic geometric star lattice overlay (opacity 5-7%).
 */
export function ArabesquePatternOverlay({
  className = '',
  opacity = 0.065,
  idSuffix = 'card',
}: {
  className?: string;
  opacity?: number;
  idSuffix?: string;
}) {
  const patternId = `noor-arabesque-${idSuffix}`;
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity }}
    >
      <defs>
        <pattern id={patternId} width="48" height="48" patternUnits="userSpaceOnUse">
          <path
            d="M24 2 L30 14 L42 14 L33 24 L42 34 L30 34 L24 46 L18 34 L6 34 L15 24 L6 14 L18 14 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <circle cx="24" cy="24" r="4.5" fill="none" stroke="currentColor" strokeWidth="0.7" />
          <path
            d="M0 0 L12 12 M48 0 L36 12 M0 48 L12 36 M48 48 L36 36"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.7"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Corner ornamental Islamic geometric medallion watermark for Fintech Zakat & BSZ cards.
 */
export function FintechCardWatermark({
  className = '',
  color = 'currentColor',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      className={`pointer-events-none ${className}`}
    >
      <g stroke={color} strokeWidth="1.1">
        <circle cx="110" cy="110" r="64" opacity="0.5" />
        <circle cx="110" cy="110" r="48" opacity="0.7" />
        <circle cx="110" cy="110" r="24" opacity="0.8" />
        <rect x="76" y="76" width="68" height="68" opacity="0.75" />
        <rect
          x="76"
          y="76"
          width="68"
          height="68"
          transform="rotate(45 110 110)"
          opacity="0.75"
        />
        <rect x="90" y="90" width="40" height="40" opacity="0.65" />
        <rect
          x="90"
          y="90"
          width="40"
          height="40"
          transform="rotate(45 110 110)"
          opacity="0.65"
        />
      </g>
    </svg>
  );
}
