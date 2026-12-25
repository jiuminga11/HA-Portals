/** Light-mode brand colors per preset. Full palettes, including dark, live in styles/themes.css. */
export interface ThemePreset {
  id: string;
  colors: { primary: string; gradient: string; accent: string };
}

export const DEFAULT_PRESET = "star-trail";

export const THEME_PRESETS: ThemePreset[] = [
  { id: "star-trail", colors: { primary: "#22387A", gradient: "#B5561F", accent: "#B5561F" } }, // 星轨：取自肖像的藏青与银灰，地平线上一点暖光
  { id: "teal-amber", colors: { primary: "#0D9488", gradient: "#D97706", accent: "#D97706" } }, // 青蓝琥珀：心理学 × 医学，沉稳温暖
  { id: "deep-indigo", colors: { primary: "#312E81", gradient: "#059669", accent: "#059669" } }, // 靛蓝鼠尾：认知科学，深邃典雅
  { id: "forest-terracotta", colors: { primary: "#065F46", gradient: "#C2410C", accent: "#C2410C" } }, // 森绿赤陶：跨界创新，自然温暖
  { id: "cyber-purple", colors: { primary: "#8B5CF6", gradient: "#06B6D4", accent: "#06B6D4" } }, // 赛博紫：赛博朋克，紫青霓虹
  { id: "ink-blue-gold", colors: { primary: "#2F5FBF", gradient: "#D97706", accent: "#D97706" } }, // 墨蓝金：学术正式，藏青配金
];

interface BrandColors { theme_preset: string; primary_color: string; gradient_color: string; accent_color: string }

/**
 * Apply CMS color overrides to an element. A value equal to the preset's own color is
 * not an override: pinning it inline would force the light shade onto dark mode too.
 */
export function applyBrandColors(style: CSSStyleDeclaration, config: BrandColors) {
  const preset = THEME_PRESETS.find(item => item.id === (config.theme_preset || DEFAULT_PRESET))?.colors;
  const entries = [
    ["--color-primary", config.primary_color, preset?.primary],
    ["--color-gradient", config.gradient_color, preset?.gradient],
    ["--color-accent", config.accent_color, preset?.accent],
  ] as const;
  for (const [property, value, inherited] of entries) {
    if (value && value.toLowerCase() !== inherited?.toLowerCase()) style.setProperty(property, value);
    else style.removeProperty(property);
  }
}
