import { Translated } from "@/components/frame/Translated";
import { type ErrorComponentProps, Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { reportLovableError } from "@/lib/lovable-error-reporting";

/** A page that failed to load: plain words, a way to retry, a way home. */
export function PageError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="lost" data-world="gold">
      <div className="lost-copy gutter">
        <h1 className="t-title">
          <Translated>This page didn’t load.</Translated>
        </h1>
        <div className="offer-actions">
          <button
            type="button"
            className="pill pill-gold"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            <Translated>Try again</Translated>
          </button>
          <Link to="/" className="pill pill-line">
            <Translated>Back to the light</Translated>
          </Link>
        </div>
      </div>
    </main>
  );
}
