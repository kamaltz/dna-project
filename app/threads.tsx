// The bright strokes share the exact curves of the background, including
// when the section is resized or transformed by its scroll timeline.
function contour(index: number) {
  const i = index * 2;
  return `M -120 ${142 + i * 11} C 335 ${-212 + i * 18}, 460 ${880 - i * 13}, 805 ${365 - i * 3} S 1260 ${-220 + i * 24},1590 ${260 + i * 6}`;
}

function ribbon(index: number) {
  if (index > 10) {
    const step = index - 11;
    return `M -65 ${334 - 46 * step} C 101 ${21 + 42 * step}, 279 ${206 - 29 * step}, 536 66 S 1016 60, 1550 185`;
  }
  const t = index / 10;
  return `M -130 ${592 + 228 * t} C 215 ${982 - 314 * t}, 594 ${914 + 42 * t}, ${674 + 48 * t} ${440 - 144 * t} S ${935 + 214 * t} ${-164 + 350 * t}, 1570 ${176 - 134 * t}`;
}

export default function Threads({
  pattern = "static",
}: {
  pattern?: "static" | "waves" | "ribbon";
}) {
  const light = pattern === "ribbon";
  const paths = Array.from({ length: light ? 14 : 20 }, (_, index) =>
    light ? ribbon(index) : contour(index),
  );
  return (
    <svg
      aria-hidden="true"
      className={light ? "ribbon" : "threads"}
      data-flow={pattern === "static" ? undefined : pattern}
      viewBox={light ? "0 0 1440 840" : "0 0 1440 620"}
      preserveAspectRatio="none"
      fill="none"
    >
      <g className="strands" stroke="currentColor">
        {paths.map((d, index) => (
          <path key={index} d={d} strokeWidth={index % 7 === 0 ? 1.6 : 1} />
        ))}
      </g>
      {pattern !== "static" &&
        (light ? [0, 5, 10, 12] : [2, 9, 17]).map((i) => (
          <g className="thread-pulse" key={i} strokeLinecap="round">
            <path
              d={paths[i]}
              pathLength="1000"
              strokeDasharray="72 428"
              strokeWidth="3"
              opacity=".28"
            />
            <path
              d={paths[i]}
              pathLength="1000"
              strokeDasharray="28 472"
              strokeWidth="2.5"
            />
            <path
              d={paths[i]}
              pathLength="1000"
              strokeDasharray=".1 499.9"
              strokeWidth="8"
            />
          </g>
        ))}
    </svg>
  );
}
