import { createServerFn } from "@tanstack/react-start";
import { isLang, type Dictionary } from "./beast/languages";

/** Only the requested public dictionary is serialized; the ten-language file never reaches a browser bundle. */
export const getDictionary = createServerFn({ method: "GET" })
  .inputValidator((code: string) => (isLang(code) ? code : "en"))
  .handler(async ({ data }): Promise<Dictionary | null> => {
    if (data === "en") return null;
    const all = (await import("./beast/languages.json")).default as Record<string, Dictionary>;
    return all[data] ?? null;
  });
