type Props = {
  /** Width in pixels. */
  size: number;
  /** Keep the coin rolling, for loading screens only. */
  loop?: boolean;
};

/**
 * The Arthsetu logo. "Arth" means money and "setu" means bridge, so a gold coin rolls over
 * a bridge. It is one small SVG and CSS (see "Logo" in globals.css): it plays once when the
 * page opens and again on hover. People who ask for less motion see it standing still.
 */
export function Logo({ size, loop = false }: Props) {
  return (
    <svg aria-hidden="true" className={`logo ${loop ? "logo-loop" : ""}`} width={size} height={(size * 30) / 48} viewBox="0 0 48 30" fill="none" strokeWidth="3.6">
      <path className="logo-arch" pathLength="1" d="M5 27a19 19 0 0 1 38 0" stroke="var(--color-blue)" />
      <path className="logo-arch" pathLength="1" d="M11.8 27a12.2 12.2 0 0 1 24.4 0" stroke="var(--color-orange)" />
      <path d="M0 27.6h48" stroke="currentColor" />
      <circle className="logo-coin" cx="24" cy="20.8" r="4.2" fill="var(--color-gold)" />
      <circle className="logo-roller" cx="24" cy="2.6" r="3.6" fill="var(--color-gold)" />
    </svg>
  );
}
