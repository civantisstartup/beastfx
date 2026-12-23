import { versions } from "@/content/facts";

/** /my-ai-gold: the versions, as plain rows. */
export function Versions() {
  return (
    <section className="specs gutter" aria-label="Versions">
      <dl className="rows rows-one">
        {versions.map(([version, date, text]) => (
          <div key={version}>
            <dt className="t-small ash">
              {version}, {date}
            </dt>
            <dd className="t-body">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
