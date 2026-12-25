import { Translated } from "@/components/frame/Translated";
/** A field only the client can fill in. Nothing is invented in its place. */
export function ClientField({ label }: { label: string }) {
  return (
    <p className="client-field">
      <span>
        <Translated>{label}</Translated>
      </span>
      <span className="ash">
        <Translated>To be completed by the client</Translated>
      </span>
    </p>
  );
}
