import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/data/schema";

/**
 * FAQ built on native <details>/<summary>: every answer opens without JavaScript, stays findable with the
 * browser's Find, and needs no hydration, so pages render it as static HTML.
 */
export function FaqAccordionIsland({
  title,
  subtitle,
  items,
}: {
  readonly title: string;
  readonly subtitle: string;
  readonly items: readonly FaqItem[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="clarify-glass rounded-3xl p-6 sm:p-10">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold tracking-widest text-[#0071E3] uppercase">
          FAQ
        </div>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#1d1d1f] sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[#515154] sm:text-base">{subtitle}</p>
      </div>

      <div className="mt-8 divide-y divide-black/[0.08]">
        {items.map((item) => (
          <details
            key={item.question}
            data-faq-item="true"
            className="group py-4 first:pt-0 last:pb-0"
          >
            <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#1d1d1f] transition hover:text-[#0071E3] sm:text-base [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[#6e6e73] transition-transform duration-200 group-open:rotate-180 group-open:text-[#0071E3]"
                aria-hidden="true"
              />
            </summary>
            <div className="clarify-faq-panel mt-3 pr-8 text-sm leading-relaxed text-[#515154]">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
