import { Link } from "react-router-dom";
import { useLocale } from "../../hooks/useLocale";
import HXMark from "../common/HXMark";
import type { SiteConfig } from "../../types";

export default function Footer({ siteConfig }: { siteConfig: SiteConfig | null }) {
  const { t } = useLocale();
  return (
    <footer className="site-footer gutter">
      <HXMark className="footer-mark" />
      {siteConfig?.footer_text && <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{siteConfig.footer_text}</span>}
      {import.meta.env.DEV && <Link to="/admin/login" className="hover:underline">{t.nav.admin}</Link>}
    </footer>
  );
}
