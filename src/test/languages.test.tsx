import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { createMemoryHistory } from "@tanstack/react-router";
import {
  LANGS,
  formats,
  languageRewrite,
  translator,
  LanguageProvider,
  withLang,
  splitLang,
} from "@/lib/beast/languages";
import { Translated } from "@/components/frame/Translated";
import {
  accountName,
  accountWon,
  accountFigures,
  localizedOffer,
  copyDate,
  localizedEnd,
} from "@/lib/localized";
import { accounts, robots, strategies } from "@/content/facts";
import words from "@/lib/beast/languages.json";
import { getRouter } from "@/router";

describe("the eleven languages", () => {
  it("keeps English at its original address and rewrites each other language without sharing request state", () => {
    expect(LANGS).toHaveLength(11);
    for (const { code } of LANGS) {
      const box = languageRewrite(),
        second = languageRewrite();
      const url = box.rewrite.input({
        url: new URL("https://beastfx.lovable.app" + withLang(code, "/live")),
      });
      expect(url.pathname).toBe("/live");
      expect(box.get()).toBe(code);
      expect(second.get()).toBe("en");
      expect(box.rewrite.output({ url }).pathname).toBe(withLang(code, "/live"));
      expect(splitLang(withLang(code, "/risk"))).toEqual({ lang: code, path: "/risk" });
    }
  });
  it("matches all eight original pages through the language rewrite", () => {
    const router = getRouter();
    router.update({
      ...router.options,
      history: createMemoryHistory({ initialEntries: ["/fr/live"] }),
    });
    for (const path of [
      "/",
      "/my-ai-gold",
      "/the-invincible",
      "/unstoppable-portfolio",
      "/live",
      "/risk",
      "/terms",
      "/privacy",
    ]) {
      expect(router.matchRoutes(path).at(-1)?.routeId).toBe(path);
    }
  });
  it("uses the supplied formats without changing account values or translating product and broker names", () => {
    const f = formats("fr"),
      t = translator("fr", words.fr);
    expect(f.percent(173.93, 2, true)).toBe("+173,93\u00a0%");
    expect(copyDate("2026-12-22", f)).toBe("22\u00a0décembre 2026");
    expect(accountName(accounts[4], t)).toBe("Risque élevé, Weltrade");
    expect(accountWon(accounts[4], t, f)).toBe("103 sur 124");
    expect(accountFigures(accounts[4], t, f)[0]?.value).toBe("+72,09\u00a0%");
    expect(localizedOffer(robots[0], t, f)).toContain("899,95\u00a0$");
    expect(localizedEnd(strategies[4], t, f)).toContain("30\u00a0$");
    const html = renderToString(
      <LanguageProvider lang="fr" words={words.fr} choose={() => {}}>
        <Translated>My AI Gold</Translated>
        <Translated>It doesn’t blink.</Translated>
      </LanguageProvider>,
    );
    expect(html).toContain("My AI Gold");
    expect(html).toContain("Il ne cille pas.");
  });
  it("keeps the English offer and reading date exactly as before", () => {
    const f = formats("en"),
      t = translator("en", null);
    expect(copyDate("2026-12-22", f)).toBe("22 December 2026");
    expect(localizedOffer(robots[0], t, f)).toBe(
      "$899.95, or $499.95 for one year. Rated 4.47 out of 5 from 37 reviews, 14,441 demos downloaded. MQL5, 22 December 2026.",
    );
  });
});
