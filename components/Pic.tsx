type Props = {
  name: string; widths: number[]; w: number; h: number; alt: string; sizes: string;
  priority?: boolean; className?: string; pos?: string;
};

/** Pre-sized local WebP with a srcset. Width and height reserve space so nothing shifts. */
export function Pic({ name, widths, w, h, alt, sizes, priority, className, pos }: Props) {
  const url = (x: number) => `/img/${name}-${x}.webp`;
  return (
    <img
      className={className}
      src={url(widths[widths.length - 1])}
      srcSet={widths.map((x) => `${url(x)} ${x}w`).join(", ")}
      sizes={sizes} width={w} height={h} alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={pos ? { objectPosition: pos } : undefined}
    />
  );
}
