/** A field only the client can fill in. Nothing is invented in its place. */
export function ClientField({ label }: { label: string }) {
  return (
    <p className="client-field">
      <span>{label}</span>
      <span className="ash">To be completed by the client</span>
    </p>
  );
}
