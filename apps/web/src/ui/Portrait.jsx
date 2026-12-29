import React from "react";
// Small ink drawings for local profiles. Each variant keeps a consistent outline.
export default function Portrait({ index = 0, size = 40 }) {
  const [bg, accent] = [
    ["#ecdfca", "#96544a"],
    ["#ffe1b6", "#dc7748"],
    ["#d6e4d7", "#799279"],
    ["#f2d2cd", "#b65847"],
    ["#e5daf0", "#a682aa"],
    ["#d6e4eb", "#6486a0"],
  ][index];
  return (
    <svg
      aria-hidden="true"
      style={{ flexShrink: 0 }}
      viewBox="0 0 48 48"
      width={size}
      height={size}
    >
      <circle cx="24" cy="24" r="24" fill={bg} />
      <g
        stroke="#412d24"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="#fff9eb"
      >
        {index === 1 ? (
          <>
            <path d="m28 24 8-17m-5 18 10-15" fill="none" />
            <path d="M8 23c0-7 5-9 9-8 2-5 11-5 13 1 6 0 9 3 9 7" />
            <path fill="none" d="M14 20q3-5 8-2t9 1M22 16l3 1" />
            <path
              fill={accent}
              d="M6.5 23h35q-2 14-13 14v2h-9v-2Q9 36 6.5 23Z"
            />
          </>
        ) : index === 2 ? (
          <>
            <path d="M15 19c-1-6 2-9 7-8 2-4 9-5 11 2 7 0 8 9 2 12l-3 11q-7 6-17 0C8 32 10 23 15 19Z" />
            <path d="M19 13l2 5m9-4-2 5" fill="none" />
          </>
        ) : index === 3 ? (
          <>
            <rect x="8" y="17" width="32" height="18" rx="8" />
            <path fill={accent} d="M6 22c0-8 6-11 18-11s18 3 18 11Z" />
            <path d="m15 20 6-7m3 7 6-7" stroke="#fff3d9" />
          </>
        ) : index === 4 ? (
          <>
            <path
              fill={accent}
              d="M23 18C7 9 4 30 15 37q6 3 9 0 8 4 12-3c7-16-1-21-13-16Z"
            />
            <path fill="#84a264" d="M23 17q-1-9-10-8 0 8 10 8Z" />
            <path d="M24 17q0-7 5-9" />
          </>
        ) : index === 5 ? (
          <>
            <path d="M34 22q12-4 8 5-2 4-10 5M8 20h28Q35 37 22 37T8 20Z" />
            <path d="M16 16q-4-4 1-7m7 7q-4-4 1-7m6 7q-4-4 1-7" fill="none" />
          </>
        ) : (
          <>
            <path
              d="M10 24Q7 15 15 12q5-7 12-3c9-1 14 7 11 17"
              fill="#473731"
            />
            <path d="M12 23q-7-1-4 5l4 2c3 11 21 11 24 0 6-1 6-9 1-7l-3-6c-1 2-6 3-9 0l2-3q-4 6-13 5Z" />
            <path d="M14 24q4-3 8 0v4q-4 6-8 0Zm12 0q4-3 8 0v4q-4 6-8 0Zm-4 1h4" />
          </>
        )}
        <g transform={index === 1 ? "translate(0 3)" : ""}>
          <path
            d="M19 25v1.5m10-1.5v1.5M22 29q2 3 4 0"
            fill="none"
            strokeWidth="2"
          />
        </g>
      </g>
    </svg>
  );
}
