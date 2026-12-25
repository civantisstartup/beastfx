import { translator, languageLinks, type Dictionary, type Lang } from "./beast/languages";
import { SITE_ORIGIN } from "./share";
export function headText(
  matches: readonly { loaderData?: unknown; pathname?: string }[],
  title: string,
  description: string,
) {
  const d = matches[0]?.loaderData as { lang: Lang; words: Dictionary | null } | undefined;
  const lang = d?.lang ?? "en",
    t = translator(lang, d?.words ?? null);
  return {
    meta: [
      { title: t(title) },
      { name: "description", content: t(description) },
      { property: "og:title", content: t(title) },
      { property: "og:description", content: t(description) },
      { name: "twitter:title", content: t(title) },
      { name: "twitter:description", content: t(description) },
    ],
    links: languageLinks(SITE_ORIGIN, matches.at(-1)?.pathname ?? "/", lang),
  };
}
