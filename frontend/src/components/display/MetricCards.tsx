import type { CSSProperties } from "react";
import type { MetricCardsContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { contentLang, textUnits } from "../../lib/displayContent";

export default function MetricCards({ content }: { content: MetricCardsContent }) {
  const { localized, t } = useLocale();
  const { cards = [] } = content;
  if (cards.length === 0) return <p className="section-empty">{t.section.noData}</p>;
  // One size for the whole set, fitted to its widest value.
  const units = Math.max(...cards.map(card => textUnits(card.value)));
  return (
    <div className="metric-cards" style={{ "--units": units } as CSSProperties}>
      {cards.map((card, index) => {
        const detail = localized(card.detail_zh, card.detail_en);
        const label = localized(card.label_zh, card.label_en);
        return (
          <div key={index} className="metric">
            <div className="metric-value text-gradient tabular-nums">{card.value}</div>
            {label && <div lang={contentLang(label)} className="metric-label">{label}</div>}
            {detail && <div lang={contentLang(detail)} className="metric-detail mt-3">{detail}</div>}
          </div>
        );
      })}
    </div>
  );
}
