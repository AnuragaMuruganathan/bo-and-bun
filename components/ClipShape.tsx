/** Defines a clip that GSAP can morph. Use it on an element with clip-path: url(#id). */
export function ClipShape({ id, d }: { id: string; d: string }) {
  return (
    <svg className="clips" aria-hidden="true" focusable="false">
      <clipPath id={id} clipPathUnits="objectBoundingBox">
        <path id={`${id}-path`} d={d} transform="scale(.01)" />
      </clipPath>
    </svg>
  );
}
