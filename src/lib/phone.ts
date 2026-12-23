import { useEffect, useState } from "react";

/** True under 768px. The client's modules choose their layout when they are created, so scenes rebuild them when this changes. */
export function usePhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const size = () => setPhone(mq.matches);
    size();
    mq.addEventListener("change", size);
    return () => mq.removeEventListener("change", size);
  }, []);
  return phone;
}
