/** A twisted bundle of contour lines. Its scroll timeline belongs to the section. */
export default function Threads() {
  return (
    <svg
      aria-hidden="true"
      className="threads"
      viewBox="0 0 1440 620"
      preserveAspectRatio="none"
      fill="none"
    >
      {Array.from({ length: 20 }, (_, index) => {
        const i = index * 2;
        return (
          <path
            key={i}
            d={`M -120 ${142 + i * 11} C 335 ${-212 + i * 18}, 460 ${880 - i * 13}, 805 ${365 - i * 3} S 1260 ${-220 + i * 24},1590 ${260 + i * 6}`}
            stroke="currentColor"
            strokeWidth={i % 7 === 0 ? 1.6 : 1}
          />
        );
      })}
    </svg>
  );
}
