import { Link } from "react-router-dom";
import type { CTAButton } from "../../types";
import { useLocale } from "../../hooks/useLocale";
import { stripBasePath } from "../../lib/basePath";
import { isDisplayPageLink } from "../../lib/displayContent";
import { localePath, resolveContentLink } from "../../lib/localePath";

/** CMS button row: the first button leads, the rest are quieter text links. */
export default function ContentButtons({ buttons }: { buttons: CTAButton[] }) {
  const { localized, locale } = useLocale();
  if (!buttons.length) return null;
  return (
    <div className="content-buttons">
      {buttons.map((button, index) => {
        const className = index === 0 ? "button-lead" : "button-quiet";
        const label = localized(button.label_zh, button.label_en);
        // Same-page anchors scroll; they must not open a new tab.
        if (button.url.startsWith("#")) return <a key={index} href={button.url} className={className}>{label}</a>;
        return isDisplayPageLink(button.url)
          ? <Link key={index} to={localePath(stripBasePath(button.url), locale)} className={className}>{label}</Link>
          : <a key={index} href={resolveContentLink(button.url, locale)} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>;
      })}
    </div>
  );
}
