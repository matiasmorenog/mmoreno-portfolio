import Image from "next/image";
import { resolveTechItems } from "@/content/tech";

type TechTagsProps = {
  labels: readonly string[];
};

export function TechTags({ labels }: TechTagsProps) {
  const items = resolveTechItems(labels);

  return (
    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Stack">
      {items.map((item) => {
        const hasIcon = "icon" in item && Boolean(item.icon);

        if (!hasIcon) {
          return (
            <li
              key={item.label}
              className="inline-flex min-h-[34px] items-center rounded-[9px] border border-[var(--border)] bg-[var(--bg)]/60 px-2.5 py-1.5 text-[12px] text-[var(--text-3)]"
            >
              {item.label}
            </li>
          );
        }

        return (
          <li key={item.label}>
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--bg)]/60"
              title={item.label}
              aria-label={item.label}
            >
              <Image
                src={item.icon}
                alt=""
                width={18}
                height={18}
                className="h-[18px] w-[18px] object-contain"
                aria-hidden
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
