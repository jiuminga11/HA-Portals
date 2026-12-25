import { useEffect, useRef, useState } from "react";
import type { DataTableContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { contentLang } from "../../lib/displayContent";
import { safeContentUrl } from "../../lib/safeUrl";

interface Props { content: DataTableContent }

/** Years and ranges such as "2025.12" or "2023–2026" must not break mid-date. */
const DATE_LIKE = /^\d{4}[\d./\-–—~\s]*(?:至今)?$/;
const URL_PATTERN = /(https?:\/\/[^\s，。；、）)]+)/;

function CellText({ value }: { value: string }) {
  if (!value) return <>—</>;
  return <>{value.split(URL_PATTERN).map((part, index) => {
    // split() with one capture group puts the URLs at odd positions.
    const href = index % 2 ? safeContentUrl(part) : "";
    return href ? <a key={index} href={href} target="_blank" rel="noopener noreferrer" className="cell-link">{part}</a> : part;
  })}</>;
}

export default function DataTable({ content }: Props) {
  const { columns = [], rows = [] } = content;
  const { t } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  // The scroll hint is only useful when columns really are cut off.
  useEffect(() => {
    const region = scrollRef.current;
    if (!region) return;
    const observer = new ResizeObserver(() => setOverflows(region.scrollWidth > region.clientWidth + 1));
    observer.observe(region);
    return () => observer.disconnect();
  }, [columns.length, rows.length]);

  if (!columns.length || !rows.length) {
    return <p className="section-empty">{t.section.noData}</p>;
  }
  return (
    <div className="min-w-0">
      <ol className="data-records md:hidden">
        {rows.map((row, index) => (
          <li key={index} className="data-record">
            <p className="sr-only">{t.dataTable.index} {index + 1}</p>
            <dl>
              {columns.map((column, columnIndex) => (
                <div key={column.key} className="data-field [overflow-wrap:anywhere]">
                  <dt lang={contentLang(column.title)} className="reading-muted text-sm">{column.title}</dt>
                  <dd lang={contentLang(row[column.key] || "")} className={columnIndex === 0 || column.bold ? "is-key whitespace-pre-wrap" : "whitespace-pre-wrap"}>
                    <CellText value={row[column.key] || ""} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>
      <div className="hidden md:block">
        {overflows && <p className="reading-muted text-sm mb-3">{t.dataTable.scrollHint}</p>}
        <div ref={scrollRef} className="data-table-scroll overflow-x-auto" role="region" aria-label={t.dataTable.scrollLabel} tabIndex={0}>
          <table className="w-full">
            <thead><tr>
              <th scope="col" className="text-left">{t.dataTable.index}</th>
              {columns.map((column) => <th scope="col" key={column.key} lang={contentLang(column.title)} className="[overflow-wrap:anywhere]" style={{ width: column.width, textAlign: column.align ?? "left" }}>{column.title}</th>)}
            </tr></thead>
            <tbody>
              {rows.map((row, index) => <tr key={index}>
                <td className="tabular-nums reading-muted">{index + 1}</td>
                {columns.map((column) => <td key={column.key} lang={contentLang(row[column.key] || "")} className={`${DATE_LIKE.test(row[column.key] || "") ? "whitespace-nowrap tabular-nums" : "whitespace-pre-wrap [overflow-wrap:anywhere]"} ${column.bold ? "is-key" : ""}`} style={{ textAlign: column.align ?? "left", minWidth: column.width }}>
                  <CellText value={row[column.key] || ""} />
                </td>)}
              </tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
