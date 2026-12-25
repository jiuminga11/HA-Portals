import type { ConvergingPathsContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import ContentButtons from "./ContentButtons";

/** Three careers drawn as three star trails that meet at one piece of work. */
export default function ConvergingPaths({ content }: { content: ConvergingPathsContent }) {
  const { localized } = useLocale();
  const { paths = [] } = content;
  const count = paths.length;
  const target = (100 / count) * Math.floor(count / 2);
  return (
    <div className="paths">
      <ol className="paths-strands">
        {paths.map((path, index) => <li key={index} className="paths-strand">
          <h3>{localized(path.title_zh, path.title_en)}<span className="tabular-nums">{path.period}</span></h3>
          <ul>
            {path.items.map((item, position) => <li key={position}>
              <span className="paths-date tabular-nums">{item.date}</span>
              <span className="paths-item">{localized(item.title_zh, item.title_en)}</span>
              {item.detail_zh && <span className="paths-detail">{localized(item.detail_zh, item.detail_en)}</span>}
            </li>)}
          </ul>
          <p className="paths-insight">{localized(path.insight_zh, path.insight_en)}</p>
        </li>)}
      </ol>
      <svg className="paths-join" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {paths.map((_, index) => {
          const x = (100 / count) * index;
          return <path key={index} d={`M${x} 0 C${x} 55 ${target} 45 ${target} 100`} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <div className="paths-destination" style={{ marginInlineStart: `var(--paths-offset, ${target}%)` }}>
        <h3>{localized(content.destination_title_zh, content.destination_title_en)}</h3>
        <p>{localized(content.destination_text_zh, content.destination_text_en)}</p>
        <ContentButtons buttons={content.buttons} />
      </div>
    </div>
  );
}
