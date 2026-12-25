import { Translated } from "@/components/frame/Translated";
import type { ReactNode } from "react";

import { Footer } from "./Footer";
import { HeaderOver } from "./HeaderOver";

export type TextSection = { title: string; body: ReactNode };

/** A page of plain text: risk, terms, privacy. */
export function TextPage({
  title,
  lead,
  sections,
}: {
  title: string;
  lead?: string;
  sections: TextSection[];
}) {
  return (
    <>
      <HeaderOver />
      <main className="text-page gutter">
        <h1 className="t-title">
          <Translated>{title}</Translated>
        </h1>
        <Translated>
          {lead ? (
            <p className="t-lead ash">
              <Translated>{lead}</Translated>
            </p>
          ) : null}
        </Translated>
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="t-subtitle">
              <Translated>{s.title}</Translated>
            </h2>
            <div className="t-body text-body">
              <Translated>{s.body}</Translated>
            </div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
