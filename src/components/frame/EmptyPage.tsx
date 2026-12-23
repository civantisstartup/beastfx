import { Footer } from "./Footer";
import { HeaderOver } from "./HeaderOver";

/** A route that exists and is not built yet: the frame and its heading, nothing invented. */
export function EmptyPage({ title, world }: { title: string; world?: "gold" | "ember" | "volt" }) {
  return (
    <>
      <HeaderOver />
      <main className="page-empty" data-world={world}>
        <h1 className="t-title">{title}</h1>
      </main>
      <Footer />
    </>
  );
}
