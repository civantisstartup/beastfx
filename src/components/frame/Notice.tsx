import { useEffect, useState } from "react";

import { notice } from "@/content/facts";
import { noticeShown } from "@/lib/accounts";

/** The holiday notice: one small line, which removes itself after its date. */
export function Notice() {
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(noticeShown(Date.now())), []);
  return shown ? <p className="t-small notice">{notice.text}</p> : null;
}
