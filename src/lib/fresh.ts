import { useEffect, useState } from "react";

import { figuresFresh } from "./accounts";

/** False once the reading is older than 14 days: every performance figure hides, links and widget buttons stay. */
export function useFresh(): boolean {
  const [fresh, setFresh] = useState(figuresFresh);
  useEffect(() => setFresh(figuresFresh()), []);
  return fresh;
}
