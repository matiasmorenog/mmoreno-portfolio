type PhotoPlaceholderProps = {
  label: string;
  className?: string;
  aspect?: string;
};

export function PhotoPlaceholder({
  label,
  className = "",
  aspect = "aspect-[4/5]",
}: PhotoPlaceholderProps) {
  return (
    <div
      className={`photo-placeholder rounded-[20px] ${aspect} w-full ${className}`}
      role="img"
      aria-label={label}
    >
      <div className="max-w-[18ch]">
        <p className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--text)]">
          {label}
        </p>
        <p className="mt-2 text-[12px] uppercase tracking-[0.14em] text-[var(--text-3)]">
          sketch block
        </p>
      </div>
    </div>
  );
}
