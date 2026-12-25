import type { CtaBandContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { contentLang } from "../../lib/displayContent";
import ContentButtons from "./ContentButtons";

export default function CtaBand({ content }: { content: CtaBandContent }) {
  const { localized, t } = useLocale();
  const description = localized(content.description_zh, content.description_en);
  const buttons = content.buttons ?? [];
  if (!description && buttons.length === 0) return <p className="section-empty">{t.section.noContent}</p>;
  return <>
    {description && <p lang={contentLang(description)} className="closing-statement">{description}</p>}
    <ContentButtons buttons={buttons} />
  </>;
}
