"use client";

export default function PrintResume({ label }: { label: string }) {
  return (
    <button onClick={() => window.print()}>
      {label}{" "}
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
      </svg>
    </button>
  );
}
