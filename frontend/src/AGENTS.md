# FRONTEND SRC

React 19 + TypeScript + Vite + TailwindCSS. Star-trail (星轨) visual theme: art-directed sky above a hard horizon, calm content below.

## STRUCTURE

```
src/
├── api/                 # Axios client + per-resource API functions
├── components/
│   ├── display/         # 5 public renderers + SectionRenderer dispatcher
│   ├── editor/          # 5 admin editors (one per content type)
│   ├── layout/          # Header, TopNav, Footer, AdminSidebar
│   └── common/          # FileUpload, ImageUpload, ConfirmDialog
├── hooks/               # useLocale (i18n), useTheme (亮/暗)
├── pages/
│   ├── Home.tsx         # Public single-scroll display page
│   └── admin/           # Login, Layout, Dashboard, SectionEditor, SiteSettings, FileManager
├── styles/theme.css     # CSS variables + utility classes (THE theme source)
├── types/index.ts       # All TypeScript types (discriminated union for Section)
└── index.css            # Tailwind directives + global dark styles
```

## WHERE TO LOOK

| Task | File(s) | Notes |
|------|---------|-------|
| Add section renderer | `components/display/` + `SectionRenderer.tsx` | Add component + case in switch |
| Add section editor | `components/editor/` + `pages/admin/SectionEditor.tsx` | Add component + case in switch |
| Change theme colors | `styles/theme.css` | CSS vars; admin can override at runtime via API |
| Change theme/locale | `hooks/useTheme.tsx`, `hooks/useLocale.tsx` | Context + localStorage |
| Change API base URL | `api/client.ts` | Axios interceptors here too |
| Change routing | `App.tsx` | ProtectedRoute wraps admin routes |

## CONVENTIONS

- Theme colors via CSS variables (`--color-primary` etc.), NOT Tailwind color classes
- Public layout and components are styled by semantic classes in `theme.css` (`.section-*`, `.hero-*`, `.sky`, `.button-lead`)
- Scroll-reveal: SectionRenderer adds `.reveal` class, IntersectionObserver toggles `.visible`
- System fonts only — never import Google Fonts or any external font
- CSS transitions plus one canvas (`common/StarTrails.tsx`) — no framer-motion, GSAP, etc.
- Hero hierarchy: the mission statement leads, the portrait stays a small byline avatar. Owner decision: no large portrait (reads as a motivational-speaker poster)
- API types match backend Pydantic schemas — keep in sync manually
- Empty config fallback in `Home.tsx` via `getDisplayConfig()`

## ANTI-PATTERNS

- Never use `as any` or `@ts-ignore`
- Never hardcode text content (titles, footer) — all from SiteConfig API
- Never use Tailwind custom palette for theme colors — use CSS variables
- Never add external font CDN links (Google Fonts blocked in China)
