export function Headline({
  children,
  size = "4xl",
  underlined = false,
  className = "",
}) {
  const sizeClasses = {
    "2xl": "text-2xl",
    "3xl": "text-3xl",
    "4xl": "text-4xl",
    "5xl": "text-5xl",
    "6xl": "text-6xl",
    "7xl": "text-7xl",
  };

  return (
    <div className={`group relative inline-block ${className}`}>
      {/* Bottom sheen on hover/focus, same recipe as the Hero's bottom glow. Kept as wide as the underline, with each ellipse fading out exactly at the box edge so no hard edges show. */}
      <div
        aria-hidden="true"
        data-id="headline-bottom-glow"
        className="pointer-events-none absolute inset-x-0 -bottom-1 h-[170%] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100"
        style={{
          background: [
            "radial-gradient(ellipse 50% 100% at 50% 100%, color-mix(in srgb, var(--section-accent) 22%, transparent), transparent 100%)",
            "radial-gradient(ellipse 50% 45% at 50% 100%, color-mix(in srgb, var(--section-accent) 11%, transparent), transparent 100%)",
          ].join(", "),
        }}
      />
      <h2
        tabIndex={0}
        className={`relative font-bold text-section-heading ${sizeClasses[size]} ${underlined ? "pb-2" : ""}`}
      >
        {children}
      </h2>
      {underlined && (
        <div className="absolute -bottom-1 left-1/4 right-1/4 h-0.5 max-w-200 rounded-full bg-section-accent transition-[left,right,box-shadow] duration-500 group-hover:left-0 group-hover:right-0 group-hover:shadow-[0_0_24px_4px_color-mix(in_srgb,var(--section-accent)_50%,transparent)] group-focus-within:left-0 group-focus-within:right-0 group-focus-within:shadow-[0_0_24px_4px_color-mix(in_srgb,var(--section-accent)_50%,transparent)]" />
      )}
    </div>
  );
}
