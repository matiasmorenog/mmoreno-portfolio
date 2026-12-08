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
        return (
          <li
            key={item.label}
            className="inline-flex min-h-[34px] items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--bg)]/60 px-2.5 py-1.5 text-[12px] text-[var(--text-3)]"
          >
            {hasIcon ? (
              <Image
                src={item.icon}
                alt=""
                width={18}
                height={18}
                className="h-[18px] w-[18px] object-contain"
                aria-hidden
              />
            ) : null}
            <span>{item.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
