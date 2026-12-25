// ===== Page =====
export interface Page {
  revision?: string;
  id: number;
  slug: string;
  title_zh: string;
  title_en: string;
  meta_description_zh: string;
  meta_description_en: string;
  sort_order: number;
  visible: boolean;
  created_at: string | null;
  updated_at: string | null;
}

// ===== Section types =====
export type SectionType =
  | "rich_text" | "image_gallery" | "data_table" | "external_links" | "video"
  | "metric_cards" | "timeline" | "profile_hero" | "cta_band"
  | "judgment_demo" | "featured_work" | "converging_paths";

// ===== Content 类型 =====
export interface RichTextContent {
  body: string;
}

export interface ImageGalleryItem {
  url: string;
  caption?: string;
}
export interface ImageGalleryContent {
  columns: number;
  page_size: number;
  items: ImageGalleryItem[];
}

export interface DataTableColumn {
  key: string;
  title: string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
}
export interface DataTableContent {
  columns: DataTableColumn[];
  rows: Record<string, string>[];
}

export interface ExternalLinkItem {
  title: string;
  url: string;
  date?: string;
  source?: string;
}
export interface ExternalLinksContent {
  items: ExternalLinkItem[];
}

export interface VideoItem {
  title: string;
  url: string;
  poster?: string;
}
export interface VideoContent {
  items: VideoItem[];
}

// ===== New content types =====
export interface MetricCardItem {
  label_zh: string;
  label_en: string;
  value: string;
  detail_zh: string;
  detail_en: string;
}
export interface MetricCardsContent {
  cards: MetricCardItem[];
}

export interface TimelineItem {
  date_start: string;
  date_end?: string;
  title_zh: string;
  title_en: string;
  subtitle_zh: string;
  subtitle_en: string;
  description_zh: string;
  description_en: string;
  category: string;
  icon?: string;
}
export interface TimelineContent {
  items: TimelineItem[];
  layout: "vertical" | "horizontal";
}

export interface CTAButton {
  label_zh: string;
  label_en: string;
  url: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  label: string;
}
export interface ProfileHeroContent {
  avatar_url: string;
  /** CSS object-position for the circular avatar crop, e.g. "50% 20%". */
  avatar_position?: string;
  name_zh: string;
  name_en: string;
  tagline_zh: string;
  tagline_en: string;
  mission_zh: string;
  mission_en: string;
  tags: string[];
  social_links: SocialLink[];
  cta_buttons: CTAButton[];
}

export interface CtaBandContent {
  description_zh: string;
  description_en: string;
  buttons: CTAButton[];
}

export interface JudgmentDemoContent {
  case_zh: string;
  case_en: string;
  claim_zh: string;
  claim_en: string;
  steps: {
    stage: string;
    stage_zh: string;
    question_zh: string;
    question_en: string;
    multiple: boolean;
    options: { label_zh: string; label_en: string }[];
    ai_zh: string;
    ai_en: string;
  }[];
  closing_zh: string;
  closing_en: string;
  disclaimer_zh: string;
  disclaimer_en: string;
}

export interface FeaturedWorkContent {
  lead_zh: string;
  lead_en: string;
  /** Image, .mp4 or .webm; empty hides the figure. */
  media_url: string;
  media_caption_zh: string;
  media_caption_en: string;
  stages: { name: string; name_zh: string; text_zh: string; text_en: string }[];
  metrics: { value: string; label_zh: string; label_en: string }[];
  /** Who or what the evidence was measured on. */
  scope_zh: string;
  scope_en: string;
  buttons: CTAButton[];
}

export interface ConvergingPathsContent {
  paths: {
    title_zh: string;
    title_en: string;
    period: string;
    items: { date: string; title_zh: string; title_en: string; detail_zh: string; detail_en: string }[];
    insight_zh: string;
    insight_en: string;
  }[];
  destination_title_zh: string;
  destination_title_en: string;
  destination_text_zh: string;
  destination_text_en: string;
  buttons: CTAButton[];
}

// ===== Discriminated union (12 types) =====
export type Section = { revision?: string } & (
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "rich_text";       sort_order: number; visible: boolean; content: RichTextContent;       created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "image_gallery";   sort_order: number; visible: boolean; content: ImageGalleryContent;   created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "data_table";      sort_order: number; visible: boolean; content: DataTableContent;      created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "external_links";  sort_order: number; visible: boolean; content: ExternalLinksContent;  created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "video";           sort_order: number; visible: boolean; content: VideoContent;          created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "metric_cards";    sort_order: number; visible: boolean; content: MetricCardsContent;    created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "timeline";        sort_order: number; visible: boolean; content: TimelineContent;       created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "profile_hero";    sort_order: number; visible: boolean; content: ProfileHeroContent;    created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "cta_band";       sort_order: number; visible: boolean; content: CtaBandContent;       created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "judgment_demo"; sort_order: number; visible: boolean; content: JudgmentDemoContent; created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "featured_work"; sort_order: number; visible: boolean; content: FeaturedWorkContent; created_at: string | null; updated_at: string | null; }
  | { id: number; page_id: number; title_zh: string; title_en: string; type: "converging_paths"; sort_order: number; visible: boolean; content: ConvergingPathsContent; created_at: string | null; updated_at: string | null; });

// ===== SiteConfig =====
export interface SiteConfig {
  revision?: string;
  site_title: string;
  project_title: string;
  logo_url: string | null;
  banner_url: string | null;
  footer_text: string;
  primary_color: string;
  gradient_color: string;
  accent_color: string;
  theme_preset: string;
  font_size: string;
  default_theme: string;
  default_locale: string;
  seo_default_title_zh: string;
  seo_default_title_en: string;
  seo_default_description_zh: string;
  seo_default_description_en: string;
  seo_og_image: string | null;
  updated_at: string | null;
}

// ===== File =====
export interface FileResponse {
  id: number;
  filename: string;
  file_url: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

export interface UploadResponse {
  id: number;
  file_url: string;
  filename: string;
}

// ===== Auth =====
export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}
