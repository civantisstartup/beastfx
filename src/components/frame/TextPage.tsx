import type { ReactNode } from "react";

import { Footer } from "./Footer";
import { HeaderOver } from "./HeaderOver";

export type TextSection = { title: string; body: ReactNode };

/** A page of plain text: risk, terms, privacy. */
export function TextPage({ title, lead, sections }: { title: string; lead?: string; sections: TextSection[] }) {
  return (
    <>
      <HeaderOver />
      <main className="text-page gutter">
        <h1 className="t-title">{title}</h1>
        {lead ? <p className="t-lead ash">{lead}</p> : null}
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="t-subtitle">{s.title}</h2>
            <div className="t-body text-body">{s.body}</div>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
