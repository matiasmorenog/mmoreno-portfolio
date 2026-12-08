import Image from "next/image";
import { resolveTechItems } from "@/content/tech";

type TechTagsProps = {
  labels: readonly string[];
};

export function TechTags({ labels }: TechTagsProps) {
  const items = resolveTechItems(labels);

  return (
    <ul className="mt-5 flex flex-wrap gap-2" aria-label="Stack">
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-[9px] border border-[var(--border)] bg-[var(--bg)]/60"
              title={item.label}
              aria-label={item.label}
            >
              <Image
                src={item.icon}
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 object-contain"
                aria-hidden
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
