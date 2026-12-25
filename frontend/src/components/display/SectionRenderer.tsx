import { useLayoutEffect, useRef } from "react";
import type { Section } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import RichTextBlock from "./RichTextBlock";
import ImageGallery from "./ImageGallery";
import DataTable from "./DataTable";
import ExternalLinks from "./ExternalLinks";
import VideoPlayer from "./VideoPlayer";
import MetricCards from "./MetricCards";
import Timeline from "./Timeline";
import ProfileHero from "./ProfileHero";
import CtaBand from "./CtaBand";
import JudgmentDemo from "./JudgmentDemo";
import FeaturedWork from "./FeaturedWork";
import ConvergingPaths from "./ConvergingPaths";
import PhraseText from "../common/PhraseText";
import StarTrails from "../common/StarTrails";
import { contentLang } from "../../lib/displayContent";

interface Props {
  section: Section;
  slug?: string;
  /** Follows a section of the same type: tighter rhythm. */
  compact?: boolean;
  pageTitles?: string[];
}

/** Layout per content type: reading matter gets a title rail, evidence gets full width. */
type Treatment = "rail" | "wide" | "band" | "closing";

const TREATMENT_MAP: Record<Exclude<Section["type"], "profile_hero">, Treatment> = {
  metric_cards: "band",
  rich_text: "rail",
  timeline: "rail",
  external_links: "rail",
  data_table: "wide",
  image_gallery: "wide",
  video: "wide",
  cta_band: "closing",
  judgment_demo: "wide",
  featured_work: "band",
  converging_paths: "wide",
};

function renderContent(section: Section, slug?: string, pageTitles: string[] = []) {
  switch (section.type) {
    case "rich_text":
      return <RichTextBlock content={section.content} headingTitles={[section.title_zh, section.title_en, ...pageTitles]} />;
    case "image_gallery":
      return <ImageGallery content={section.content} />;
    case "data_table":
      return <DataTable content={section.content} />;
    case "external_links":
      return <ExternalLinks content={section.content} />;
    case "video":
      return <VideoPlayer content={section.content} />;
    case "metric_cards":
      return <MetricCards content={section.content} />;
    case "timeline":
      return <Timeline content={section.content} isHome={slug === "home"} />;
    case "profile_hero":
      return <ProfileHero content={section.content} headingLevel={slug === "home" ? "h1" : "h2"} />;
    case "cta_band":
      return <CtaBand content={section.content} />;
    case "judgment_demo":
      return <JudgmentDemo content={section.content} />;
    case "featured_work":
      return <FeaturedWork content={section.content} />;
    case "converging_paths":
      return <ConvergingPaths content={section.content} />;
    default:
      return null;
  }
}

/** Detect missing paired translations, not the language/script of their values. */
function hasEnglishContentFallback(section: Section): boolean {
  const missing = (zh: string, en: string) => Boolean(zh?.trim()) && !en?.trim();
  switch (section.type) {
    case "profile_hero": {
      const content = section.content;
      return missing(content.name_zh, content.name_en)
        || missing(content.tagline_zh, content.tagline_en)
        || missing(content.mission_zh, content.mission_en)
        || (content.cta_buttons ?? []).some(button => missing(button.label_zh, button.label_en));
    }
    case "metric_cards":
      return (section.content.cards ?? []).some(card =>
        missing(card.label_zh, card.label_en) || missing(card.detail_zh, card.detail_en));
    case "timeline":
      return (section.content.items ?? []).some(item =>
        missing(item.title_zh, item.title_en)
        || missing(item.subtitle_zh, item.subtitle_en)
        || missing(item.description_zh, item.description_en));
    case "cta_band":
      return missing(section.content.description_zh, section.content.description_en)
        || (section.content.buttons ?? []).some(button => missing(button.label_zh, button.label_en));
    default:
      return false;
  }
}

export default function SectionRenderer({ section, slug, compact = false, pageTitles = [] }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const { localized, locale, t } = useLocale();
  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("visible");
      return;
    }
    el.classList.add("reveal");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("visible");
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const originalContent = ["rich_text", "image_gallery", "data_table", "external_links", "video"].includes(section.type);
  const originalNotice = locale === "en" && (originalContent || hasEnglishContentFallback(section))
    ? <p className="original-notice mb-5 text-sm">{t.publicPage.originalContent}</p>
    : null;

  // The hero owns the full first screen, including the sky beneath the header.
  if (section.type === "profile_hero") {
    return (
      <section ref={sectionRef} id={`section-${section.id}`}>
        {renderContent(section, slug, pageTitles)}
        {originalNotice && <div className="gutter pt-8">{originalNotice}</div>}
      </section>
    );
  }

  const treatment = TREATMENT_MAP[section.type];
  const title = localized(section.title_zh, section.title_en);
  const titleId = `section-${section.id}-title`;
  const repeatsPageTitle = pageTitles.includes(title);

  return (
    <section ref={sectionRef} id={`section-${section.id}`} aria-labelledby={titleId}
      className={`section section-${treatment} gutter${compact ? " is-compact" : ""}${repeatsPageTitle ? " is-untitled" : ""}`}>
      {treatment === "closing" && <div aria-hidden="true" className="sky"><StarTrails poleX={0.82} poleY={1.1} /></div>}
      <h2 id={titleId} lang={contentLang(title)} className={repeatsPageTitle ? "sr-only" : "section-title font-display"}><PhraseText text={title} /></h2>
      <div className="section-body">
        {originalNotice}
        {renderContent(section, slug, pageTitles)}
      </div>
    </section>
  );
}
