import SkeletonImage from "@/app/components/CommonCom/SkeletonImage";
import { Link } from "@/i18n/routing";

const ARABIC_TEXT = /[\u0600-\u06FF]/;

type DiasporaProfileCardProps = {
  name: string;
  location: string;
  shortBio: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
  isExample: boolean;
  exampleBadge?: string;
  sizes?: string;
};

function nameClass(name: string): string {
  if (ARABIC_TEXT.test(name)) return "font-oswald text-lg sm:text-xl";
  if (name.length >= 18) return "font-bebas text-xl sm:text-[22px] tracking-wide";
  if (name.length >= 14) return "font-bebas text-2xl sm:text-[26px] tracking-wide";
  return "font-bebas text-2xl sm:text-3xl tracking-wide";
}

export default function DiasporaProfileCard({
  name,
  location,
  shortBio,
  imageSrc,
  imageAlt,
  href,
  isExample,
  exampleBadge,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
}: DiasporaProfileCardProps) {
  const arabicBio = ARABIC_TEXT.test(shortBio);
  const placeholder = imageSrc.endsWith(".svg");

  return (
    <Link
      href={href}
      className="group relative block bg-white/5 border border-black/5 rounded-xl overflow-hidden hover:shadow-2xl transition-all duration-500"
    >
      <div className="aspect-4/5 relative overflow-hidden bg-gray-100">
        <SkeletonImage
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes={sizes}
          unoptimized={placeholder}
          className="object-cover transition-transform duration-700 lg:group-hover:scale-110"
        />
        <div className="absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-black/90 via-black/50 to-transparent opacity-90 transition-opacity duration-500" />
        <div className="absolute inset-0 bg-blue/90 opacity-0 lg:group-hover:opacity-90 transition-opacity duration-500 mix-blend-multiply hidden lg:block" />
        {isExample && exampleBadge ? (
          <span className="absolute top-4 start-4 z-20 bg-red text-white text-[10px] font-bold px-2 py-1 rounded font-oswald tracking-widest shadow-sm">
            {exampleBadge}
          </span>
        ) : null}
        <div className="absolute bottom-0 left-0 w-full p-4 sm:p-5 text-white z-10">
          <div className="transform transition-transform duration-500 lg:group-hover:-translate-y-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className={`${nameClass(name)} whitespace-nowrap drop-shadow-md leading-none`}>
                {name}
              </h3>
              {location ? (
                <span className="shrink-0 bg-red text-white text-[10px] font-bold px-2 py-0.5 rounded font-oswald shadow-sm border border-red/50 tracking-widest">
                  {location}
                </span>
              ) : null}
            </div>
          </div>
          {shortBio ? (
            <div className="grid transition-all duration-500 ease-out grid-rows-[1fr] lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="pt-2 lg:pt-3 transition-opacity duration-500 delay-100 opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
                  <div className="w-12 h-0.5 bg-red mb-2 lg:mb-3" />
                  <p className={`text-white/90 font-oswald text-sm font-light leading-relaxed ${arabicBio ? "" : "uppercase tracking-wide"}`}>
                    {shortBio}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
