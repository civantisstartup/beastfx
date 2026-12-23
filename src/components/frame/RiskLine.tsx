/** The risk line. This exact text, in Small, ash. Never bigger, never missing, never reworded. */
export function RiskLine({ className = "" }: { className?: string }) {
  return (
    <p className={`t-small ash ${className}`}>
      Trading gold, forex and CFDs is risky and you can lose all of your capital. Past results do not predict future
      results.
    </p>
  );
}
