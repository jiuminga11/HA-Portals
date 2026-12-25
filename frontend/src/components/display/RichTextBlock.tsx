import type { RichTextContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { prepareRichText } from "../../lib/displayContent";

interface Props {
  content: RichTextContent;
  headingTitles?: string[];
}

export default function RichTextBlock({ content, headingTitles = [] }: Props) {
  const { t, locale } = useLocale();

  if (!content.body) {
    return <p className="section-empty">{t.section.noContent}</p>;
  }

  const html = prepareRichText(content.body, headingTitles, locale);

  return (
    <div
      className="prose prose-dark tech-prose min-w-0 max-w-full [overflow-wrap:anywhere] [&_a]:whitespace-normal [&_a]:[overflow-wrap:anywhere]"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
