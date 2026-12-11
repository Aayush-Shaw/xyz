export function BackgroundTexture() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="bg-corner-glow bg-corner-glow-left absolute -left-48 -top-48 size-[440px] rounded-full md:-left-56 md:-top-56 md:size-[640px]" />
      <div className="bg-corner-glow bg-corner-glow-right absolute -right-48 -top-48 size-[440px] rounded-full md:-right-56 md:-top-56 md:size-[640px]" />
      <svg
        className="h-full w-full opacity-(--theme-grain-opacity)"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="xyz-bg-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.38"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#xyz-bg-grain)" />
      </svg>
    </div>
  );
}
