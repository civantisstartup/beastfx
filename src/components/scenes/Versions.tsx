import { useCopy } from "@/lib/localized";
import { Translated } from "@/components/frame/Translated";
import { versions } from "@/content/facts";

/** /my-ai-gold: the versions, as plain rows. */
export function Versions() {
  const { t } = useCopy();
  return (
    <section className="specs gutter" aria-label={t("Versions")}>
      <dl className="rows rows-one">
        <Translated>
          {versions.map(([version, date, text]) => (
            <div key={version}>
              <dt className="t-small ash">
                {version}, {date}
              </dt>
              <dd className="t-body">
                <Translated>{text}</Translated>
              </dd>
            </div>
          ))}
        </Translated>
      </dl>
    </section>
  );
}
