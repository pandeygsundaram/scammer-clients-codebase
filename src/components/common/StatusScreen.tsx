import { StatusActions } from "./StatusActions";

/**
 * Full-page status screen used for "Coming soon" and the 404 page. A large
 * faded word sits behind an illustration, with a heading, blurb, and an
 * auth-aware action row (see StatusActions).
 */
export interface StatusScreenProps {
  /** Large faded background word, e.g. "SOON" or "404". */
  watermark: string;
  /** Public image path, e.g. "/coming_soon.png". */
  image: string;
  imageAlt: string;
  title: string;
  subtitle: string;
}

export function StatusScreen({
  watermark,
  image,
  imageAlt,
  title,
  subtitle,
}: StatusScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F5F7FE] flex items-center justify-center px-4 py-16">
      {/* Faded watermark word behind the content */}
      <span
        aria-hidden
        className="pointer-events-none select-none absolute inset-x-0 top-[4%] text-center font-black leading-none text-[#E4ECFF]"
        style={{ fontSize: "clamp(140px, 28vw, 400px)" }}
      >
        {watermark}
      </span>

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={imageAlt}
          className="w-full max-w-[640px] rounded-2xl shadow-[0_24px_70px_rgba(6,26,66,0.18)]"
        />

        <h1 className="mt-10 text-3xl md:text-5xl font-extrabold tracking-tight text-[#0B1B3F]">
          {title}
        </h1>
        <p className="mt-4 text-sm md:text-base text-zinc-500 max-w-md leading-relaxed">
          {subtitle}
        </p>

        <StatusActions />
      </div>
    </div>
  );
}
