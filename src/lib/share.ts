import shareAsset from "@/assets/beast-fx-share.jpg.asset.json";

/** The current public address, independent of preview hosts and incoming request headers. */
export const SITE_ORIGIN = "https://beastfx.lovable.app";

/** The share image, 1200 by 630: the open gold eye with the headline. */
export function shareMeta() {
  const url = `${SITE_ORIGIN}${shareAsset.url}`;
  return [
    { property: "og:image", content: url },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:image", content: url },
  ];
}
