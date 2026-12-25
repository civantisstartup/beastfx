import { copyDate, useCopy } from "@/lib/localized";

/** Vitalii's exact words, with their date. */
export function Quote({ text, date }: { text: string; date: string }) {
  const { t, f, lang } = useCopy();
  return (
    <figure className="quote gutter">
      <blockquote className="t-subtitle">{f.quote(t(text))}</blockquote>
      <figcaption className="t-small ash">Vitalii Kosov, {copyDate(date, f)}</figcaption>
    </figure>
  );
}
