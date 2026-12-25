import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { TimelineContent, TimelineItem } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { contentLang } from "../../lib/displayContent";

interface Props {
  content: TimelineContent;
  /** On the home page we preview only the most recent items. */
  isHome?: boolean;
}

const HOME_LIMIT = 8;

function categoryColor(category: string): string {
  const c = category.toLowerCase();
  if (c.includes("edu")) return "var(--cat-education)";
  if (c.includes("career") || c.includes("work")) return "var(--cat-career)";
  if (c.includes("research")) return "var(--cat-research)";
  if (c.includes("award") || c.includes("honor")) return "var(--cat-award)";
  if (c.includes("publication")) return "var(--cat-publication)";
  return "var(--cat-milestone)";
}

function TimelineRow({ item, transitionDelay }: { item: TimelineItem; transitionDelay: string }) {
  const { localized } = useLocale();
  const title = localized(item.title_zh, item.title_en);
  const subtitle = localized(item.subtitle_zh, item.subtitle_en);
  const description = localized(item.description_zh, item.description_en);

  return (
    <div className="reveal-x timeline-row" style={{ transitionDelay, "--star": categoryColor(item.category) } as CSSProperties}>
      <div className="timeline-date tabular-nums">
        {item.date_start}
        {item.date_end && item.date_end !== item.date_start && <>{" "}<span className="timeline-end">{item.date_end}</span></>}
      </div>
      <div className="timeline-body">
        <p lang={contentLang(title)} className="timeline-title">{title}</p>
        {subtitle && <p lang={contentLang(subtitle)} className="timeline-subtitle">{subtitle}</p>}
        {description && <p lang={contentLang(description)} className="timeline-description">{description}</p>}
      </div>
    </div>
  );
}

export default function Timeline({ content, isHome = false }: Props) {
  const { t } = useLocale();
  const { items = [] } = content;
  const listRef = useRef<HTMLDivElement>(null);
  const revealedRef = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  // §7.3 slide-in: one observer per Timeline (not per row), §7.1 contract.
  // Stagger comes from per-row inline transition-delay.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const showAll = () => {
      revealedRef.current = true;
      el.querySelectorAll(".reveal-x").forEach((row) => row.classList.add("visible"));
    };
    if (typeof IntersectionObserver === "undefined") {
      showAll();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          showAll();
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Rows mounted by expanding after the reveal must not stay transparent.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && revealedRef.current) {
      el.querySelectorAll(".reveal-x").forEach((row) => row.classList.add("visible"));
    }
  }, [expanded]);

  if (items.length === 0) {
    return <p className="section-empty">{t.section.noData}</p>;
  }

  // DB stores items oldest-first. On home, preview the LAST N (most recent)
  // in chronological order. The toggle exists only when more entries exist,
  // and reveals them in place instead of promising content on another page.
  const collapsible = isHome && items.length > HOME_LIMIT;
  const visibleItems = collapsible && !expanded ? items.slice(-HOME_LIMIT) : items;

  return (
    <div className="timeline" ref={listRef} id={listId}>
      {visibleItems.map((item, idx) => (
        <TimelineRow
          key={items.length - visibleItems.length + idx}
          item={item}
          transitionDelay={`${Math.min(idx * 80, 400)}ms`}
        />
      ))}
      {collapsible && (
        <button type="button" aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded((value) => !value)} className="button-quiet timeline-toggle">
          {expanded ? t.section.showRecentTimeline : t.section.showAllTimeline.replace("{count}", String(items.length))}
        </button>
      )}
    </div>
  );
}
