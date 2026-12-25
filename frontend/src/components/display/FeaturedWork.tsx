import type { FeaturedWorkContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { resolveMediaUrl } from "../../lib/basePath";
import { safeContentUrl } from "../../lib/safeUrl";
import ContentButtons from "./ContentButtons";

export default function FeaturedWork({ content }: { content: FeaturedWorkContent }) {
  const { localized, locale } = useLocale();
  const media = safeContentUrl(content.media_url, true);
  const caption = localized(content.media_caption_zh, content.media_caption_en);
  const isVideo = /\.(?:mp4|webm)(?:[?#]|$)/i.test(media);
  return (
    <div className="featured">
      <p className="featured-lead">{localized(content.lead_zh, content.lead_en)}</p>
      {media && <figure className="featured-media">
        {isVideo
          ? <video src={resolveMediaUrl(media)} controls preload="metadata" aria-label={caption} />
          : <img src={resolveMediaUrl(media)} alt={caption} loading="lazy" decoding="async" />}
        {caption && <figcaption>{caption}</figcaption>}
      </figure>}
      <ol className="featured-stages">
        {content.stages.map(stage => <li key={stage.name}>
          <strong>{stage.name}{locale === "zh" && <span>{stage.name_zh}</span>}</strong>
          <p>{localized(stage.text_zh, stage.text_en)}</p>
        </li>)}
      </ol>
      {content.metrics.length > 0 && <div className="featured-evidence">
        <dl>
          {content.metrics.map((metric, index) => <div key={index}>
            <dt>{localized(metric.label_zh, metric.label_en)}</dt>
            <dd className="tabular-nums">{metric.value}</dd>
          </div>)}
        </dl>
        {/* The scope of the evidence sits with the numbers, never on another page. */}
        <p className="featured-scope">{localized(content.scope_zh, content.scope_en)}</p>
      </div>}
      <ContentButtons buttons={content.buttons} />
    </div>
  );
}
