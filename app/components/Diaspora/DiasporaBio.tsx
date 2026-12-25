import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import type { ReactNode } from "react";
import SkeletonImage from "@/app/components/CommonCom/SkeletonImage";
import { urlFor } from "@/sanity/lib/image";

type SanityImageValue = {
  asset?: { _ref?: string };
  alt?: string;
};

const portableTextComponents: PortableTextComponents = {
  types: {
    image: ({ value }: { value: SanityImageValue }) => {
      if (!value?.asset?._ref) return null;
      return (
        <figure className="my-10 overflow-hidden rounded-sm border border-white/10 group">
          <div className="relative aspect-video w-full">
            <SkeletonImage
              src={urlFor(value).width(1200).url()}
              alt={value.alt || "ALEF profile image"}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              unoptimized
            />
          </div>
          {value.alt ? (
            <figcaption className="mt-4 px-6 pb-6 text-center font-oswald text-sm text-foreground/50 tracking-wide uppercase italic">
              {value.alt}
            </figcaption>
          ) : null}
        </figure>
      );
    },
  },
  block: {
    h1: ({ children }: { children?: ReactNode }) => (
      <h2 className="text-4xl md:text-5xl font-bebas text-foreground mt-16 mb-8 uppercase tracking-wider">{children}</h2>
    ),
    h2: ({ children }: { children?: ReactNode }) => (
      <h2 className="text-3xl md:text-4xl font-bebas text-foreground mt-12 mb-6 uppercase tracking-wider">{children}</h2>
    ),
    h3: ({ children }: { children?: ReactNode }) => (
      <h3 className="text-2xl md:text-3xl font-bebas text-foreground mt-10 mb-5 uppercase tracking-wider">{children}</h3>
    ),
    normal: ({ children }: { children?: ReactNode }) => (
      <p className="font-oswald text-lg md:text-xl text-foreground/80 leading-relaxed mb-8">{children}</p>
    ),
    blockquote: ({ children }: { children?: ReactNode }) => (
      <blockquote className="border-l-4 border-red bg-foreground/5 p-8 my-10">
        <p className="font-oswald text-xl md:text-2xl text-foreground italic leading-relaxed">&ldquo;{children}&rdquo;</p>
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: { children?: ReactNode }) => (
      <ul className="list-disc list-outside pl-6 rtl:pl-0 rtl:pr-6 mb-8 space-y-4 font-oswald text-lg md:text-xl text-foreground/80 leading-relaxed">
        {children}
      </ul>
    ),
  },
  listItem: {
    bullet: ({ children }: { children?: ReactNode }) => (
      <li className="font-oswald text-lg md:text-xl text-foreground/80 leading-relaxed pl-2 rtl:pl-0 rtl:pr-2">{children}</li>
    ),
  },
  marks: {
    link: ({ children, value }: { children?: ReactNode; value?: { href?: string } }) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="text-red hover:underline decoration-2 underline-offset-4">
        {children}
      </a>
    ),
    strong: ({ children }: { children?: ReactNode }) => <strong className="text-foreground font-bold">{children}</strong>,
    em: ({ children }: { children?: ReactNode }) => <em>{children}</em>,
  },
};

export default function DiasporaBio({ value }: { value: PortableTextBlock[] }) {
  if (!value || value.length === 0) return null;
  return <PortableText value={value} components={portableTextComponents} />;
}
