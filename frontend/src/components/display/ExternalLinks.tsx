import type { ExternalLinksContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { contentLang } from "../../lib/displayContent";
import { resolveContentLink } from "../../lib/localePath";

export default function ExternalLinks({ content }: { content: ExternalLinksContent }) {
  const { t, locale } = useLocale();
  const { items = [] } = content;
  if (items.length === 0) return <p className="section-empty">{t.section.noContent}</p>;
  return (
    <ul className="link-list">
      {items.map((item, index) => (
        <li key={index}>
          <a href={resolveContentLink(item.url, locale)} target="_blank" rel="noopener noreferrer">
            <span lang={contentLang(item.title)} className="link-title">{item.title}</span>
            {(item.source || item.date) && (
              <span lang={contentLang(item.source || "")} className="link-meta">
                {item.source && <span>{item.source}</span>}
                {item.date && <span className="tabular-nums">{item.date}</span>}
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
