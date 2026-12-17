import type { StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

export interface PhotoFiles {
  /** The same photo in several widths, smallest first. */
  wide: StaticImageData[];
  /** A tall crop for phones, for photos that fill a tall section. */
  phone?: StaticImageData;
  /** A tiny blurred copy (about 200 bytes) written into the page, so it shows along with the text. */
  preview: string;
}

/**
 * A photo that fills its parent, served from sizes made in advance. `next/image` makes them when
 * a visitor first asks, which for a big photo takes several seconds.
 */
export function Photo({
  files: { wide, phone, preview },
  alt = "",
  sizes,
  eager = false,
  className,
}: {
  files: PhotoFiles;
  alt?: string;
  sizes: string;
  /** For a photo at the top of the page: download it first, instead of on scroll. */
  eager?: boolean;
  className?: string;
}) {
  return (
    <picture>
      {phone && <source media="(max-width: 639px)" srcSet={phone.src} />}
      <img
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        sizes={sizes}
        srcSet={wide.map(file => `${file.src} ${file.width}w`).join(", ")}
        src={wide[wide.length - 1].src}
        className={cn("absolute inset-0 h-full w-full bg-cover bg-center object-cover", className)}
        style={{ backgroundImage: `url(${preview})` }}
      />
    </picture>
  );
}
