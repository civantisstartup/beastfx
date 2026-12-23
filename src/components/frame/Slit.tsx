/** One upright lens: closed, a thin outline; chosen, an open eye in the world colour with a slit pupil. */
export function Slit() {
  return (
    <svg className="slit" viewBox="-20 -40 40 80" aria-hidden="true">
      <g className="slit-lens">
        <path className="slit-iris" d="M0 -38 Q 17 0 0 38 Q -17 0 0 -38 Z" />
        <path className="slit-collar" d="M0 -30 Q 9 0 0 30 Q -9 0 0 -30 Z" />
      </g>
      <path className="slit-pupil" d="M0 -27 Q 3.4 0 0 27 Q -3.4 0 0 -27 Z" />
    </svg>
  );
}
