import { Fragment } from "react";

const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh", { granularity: "word" }) : null;

/**
 * Display-size Chinese that only wraps between words: browsers otherwise break
 * anywhere, splitting 保持 or 心理学 across lines. Text content is unchanged.
 */
export default function PhraseText({ text }: { text: string }) {
  if (!segmenter || !/[\u3400-\u9fff]/u.test(text)) return <>{text}</>;
  const segments = [...segmenter.segment(text)];
  return (
    <span className="phrase-text">
      {segments.map(({ segment, isWordLike, index }, position) => (
        // Punctuation keeps the browser's own line-start and line-end rules.
        <Fragment key={index}>{position > 0 && isWordLike && segments[position - 1].isWordLike && <wbr />}{segment}</Fragment>
      ))}
    </span>
  );
}
