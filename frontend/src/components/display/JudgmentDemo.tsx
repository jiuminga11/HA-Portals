import { useEffect, useRef, useState } from "react";
import type { JudgmentDemoContent } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import PhraseText from "../common/PhraseText";

/**
 * A fictional case and an AI verdict. The visitor reacts, walks the CSPA stages, then
 * sees their own path beside the AI's. Nothing is scored, stored or sent.
 */
export default function JudgmentDemo({ content }: { content: JudgmentDemoContent }) {
  const { localized, locale, t } = useLocale();
  const { steps = [] } = content;
  const [reaction, setReaction] = useState<"agree" | "disagree" | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<number[][]>([]);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const finished = reaction !== null && stepIndex >= steps.length;
  const step = steps[stepIndex];
  const chosen = answers[stepIndex] ?? [];

  // Each answer replaces the question, so keyboard and screen-reader users follow it.
  useEffect(() => {
    if (started.current) questionRef.current?.focus({ preventScroll: true });
  }, [reaction, stepIndex]);

  const react = (value: "agree" | "disagree") => { started.current = true; setReaction(value); };
  const toggle = (option: number) => {
    const next = !step.multiple ? [option] : chosen.includes(option) ? chosen.filter(item => item !== option) : [...chosen, option].sort((a, b) => a - b);
    setAnswers(previous => { const copy = [...previous]; copy[stepIndex] = next; return copy; });
  };
  const restart = () => { setReaction(null); setStepIndex(0); setAnswers([]); };
  const answerText = (index: number) => (answers[index] ?? [])
    .map(option => localized(steps[index].options[option].label_zh, steps[index].options[option].label_en)).join(t.judgment.separator);

  return (
    <div className="judgment">
      <div className="judgment-case">
        <p>{localized(content.case_zh, content.case_en)}</p>
        <p className="judgment-note">{localized(content.disclaimer_zh, content.disclaimer_en)}</p>
      </div>

      <div className="judgment-panel">
        {!finished && <blockquote className="judgment-claim">
          <span>{t.judgment.aiSays}</span>
          {localized(content.claim_zh, content.claim_en)}
        </blockquote>}

        {reaction === null && <>
          <h3 ref={questionRef} tabIndex={-1} className="judgment-question"><PhraseText text={t.judgment.firstReaction} /></h3>
          <div className="judgment-options">
            <button type="button" className="judgment-option" onClick={() => react("agree")}>{t.judgment.agree}</button>
            <button type="button" className="judgment-option" onClick={() => react("disagree")}>{t.judgment.disagree}</button>
          </div>
        </>}

        {reaction !== null && step && <>
          <ol className="judgment-progress" aria-hidden="true">
            {steps.map((item, index) => <li key={item.stage} data-state={index < stepIndex ? "done" : index === stepIndex ? "current" : undefined}>{item.stage}</li>)}
          </ol>
          <h3 ref={questionRef} tabIndex={-1} className="judgment-question">
            <span className="sr-only">{step.stage}: </span><PhraseText text={localized(step.question_zh, step.question_en)} />
          </h3>
          {step.multiple && <p className="judgment-hint">{t.judgment.multiple}</p>}
          <div className="judgment-options">
            {step.options.map((option, index) => (
              <button key={index} type="button" className="judgment-option" aria-pressed={chosen.includes(index)} onClick={() => toggle(index)}>
                {localized(option.label_zh, option.label_en)}
              </button>
            ))}
          </div>
          <button type="button" className="button-lead judgment-next" disabled={!chosen.length} onClick={() => setStepIndex(index => index + 1)}>
            {stepIndex === steps.length - 1 ? t.judgment.reveal : t.judgment.next}
          </button>
        </>}

        {finished && <>
          <h3 ref={questionRef} tabIndex={-1} className="judgment-question"><PhraseText text={t.judgment.resultTitle} /></h3>
          <p className="judgment-hint">{t.judgment.shift.replace("{first}", t.judgment[reaction]).replace("{last}", answerText(steps.length - 1))}</p>
          {/* Explicit roles: the narrow layout sets display on rows, which drops table semantics. */}
          <table role="table" className="judgment-compare">
            <thead><tr role="row"><td role="cell" /><th role="columnheader" scope="col">{t.judgment.you}</th><th role="columnheader" scope="col">{t.judgment.ai}</th></tr></thead>
            <tbody>
              {steps.map((item, index) => <tr role="row" key={item.stage}>
                <th role="rowheader" scope="row">{item.stage}{locale === "zh" && <span>{item.stage_zh}</span>}</th>
                <td role="cell">{answerText(index)}</td>
                <td role="cell">{localized(item.ai_zh, item.ai_en)}</td>
              </tr>)}
            </tbody>
          </table>
          <p className="judgment-closing">{localized(content.closing_zh, content.closing_en)}</p>
          <button type="button" className="button-quiet" onClick={restart}>{t.judgment.restart}</button>
        </>}
      </div>
    </div>
  );
}
