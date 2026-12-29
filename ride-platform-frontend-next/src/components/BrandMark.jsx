import Link from "next/link";

export default function BrandMark({ href = "/", size = "md" }) {
  const iconClass = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-lg";
  const textClass = size === "sm" ? "text-xl" : "text-2xl";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <img
        src="/ridersync-logo.png"
        alt="RiderSync"
        className={`${iconClass} object-cover border border-white/10 transition-transform duration-200 group-hover:scale-105`}
      />
      <span
        className={`font-display font-extrabold uppercase tracking-wide ${textClass} leading-none text-ink`}
      >
        Rider<span className="text-signal">Sync</span>
      </span>
    </Link>
  );
}
