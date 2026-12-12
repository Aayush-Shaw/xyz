export function BackgroundTexture() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="bg-corner-glow bg-corner-glow-left size-80 rounded-full md:size-160" />
      </div>
      <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2">
        <div className="bg-corner-glow bg-corner-glow-right size-80 rounded-full md:size-160" />
      </div>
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
          <feComponentTransfer>
            <feFuncR type="linear" slope="2.4" intercept="-0.7" />
            <feFuncG type="linear" slope="2.4" intercept="-0.7" />
            <feFuncB type="linear" slope="2.4" intercept="-0.7" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter="url(#xyz-bg-grain)" />
      </svg>
    </div>
  );
}
