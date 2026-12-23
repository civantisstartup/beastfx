import { useState } from "react";

import { type Account, widgetUrl } from "@/content/facts";

/** The official MQL5 widget. It loads only after this click: no third party sees the visitor without their choice. */
export function LiveWidget({ account }: { account: Account }) {
  const [loaded, setLoaded] = useState(false);
  if (loaded) {
    return <iframe className="widget" src={widgetUrl(account.widget)} width={220} height={140} title={`Live data from MQL5, ${account.name}`} />;
  }
  return (
    <button type="button" className="pill pill-line" onClick={() => setLoaded(true)}>
      Load live data from MQL5
    </button>
  );
}
