/** Vitalii's exact words, with their date. */
export function Quote({ text, date }: { text: string; date: string }) {
  return (
    <figure className="quote gutter">
      <blockquote className="t-subtitle">“{text}”</blockquote>
      <figcaption className="t-small ash">Vitalii Kosov, {date}</figcaption>
    </figure>
  );
}
